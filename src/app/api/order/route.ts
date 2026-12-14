import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import {
  calculateDeposit,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentPlan,
} from "@/lib/deposit";
import { getAdminSettings } from "@/lib/admin/store";
import { currentTermsStamp } from "@/lib/terms";
import { clientKey, rateLimit } from "@/lib/ratelimit";

// Needs the Node runtime for the filesystem writes below.
export const runtime = "nodejs";

const ORDERS_DIR = path.join(process.cwd(), ".orders");
const MAX_FILES = 6;
const MAX_FILE_BYTES = 12 * 1024 * 1024; // 12 MB each
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "application/pdf",
]);

/** Strip anything that could escape the order folder. */
function safeFileName(name: string) {
  const base = path.basename(name).replace(/[^\w.\- ]+/g, "_").slice(0, 120);
  return base || "upload";
}

function orderReference() {
  // LP- plus four digits. Random is fine at this volume; the folder write
  // below would collide loudly rather than silently overwrite.
  const n = crypto.randomInt(1000, 9999);
  return `LP-${n}`;
}

async function emailOrder(reference: string, summary: string, files: { name: string; buffer: Buffer }[]) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.ORDER_NOTIFY_EMAIL;
  if (!key || !to) {
    return { sent: false, reason: "RESEND_API_KEY or ORDER_NOTIFY_EMAIL not set" };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.ORDER_FROM_EMAIL || "orders@lastingpaws.example",
      to: [to],
      subject: `New order ${reference}`,
      text: summary,
      attachments: files.map((f) => ({
        filename: f.name,
        content: f.buffer.toString("base64"),
      })),
    }),
  });
  if (!res.ok) {
    return { sent: false, reason: `Resend responded ${res.status}` };
  }
  return { sent: true as const };
}

export async function POST(request: Request) {
  // Five orders an hour from one address. A real customer never hits this;
  // a script filling the disk with 12 MB uploads does.
  const limit = await rateLimit(`order:${clientKey(request)}`, 5, 60 * 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "That is a lot of orders at once. Please try again shortly, or email us." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Could not read the order." }, { status: 400 });
  }

  const payloadRaw = form.get("payload");
  if (typeof payloadRaw !== "string") {
    return NextResponse.json({ error: "Missing order details." }, { status: 400 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(payloadRaw);
  } catch {
    return NextResponse.json({ error: "Order details were malformed." }, { status: 400 });
  }

  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const name = typeof payload.customerName === "string" ? payload.customerName.trim() : "";
  if (!email || !name) {
    return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
  }

  // Collect uploads
  const uploads = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (uploads.length > MAX_FILES) {
    return NextResponse.json({ error: `Please attach ${MAX_FILES} files or fewer.` }, { status: 400 });
  }
  const files: { name: string; buffer: Buffer }[] = [];
  for (const file of uploads) {
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: `${file.name} is larger than 12 MB. Please send a smaller photo.` },
        { status: 400 },
      );
    }
    if (file.type && !ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: `${file.name} isn't a photo or PDF. Please attach a JPEG, PNG, HEIC or PDF.` },
        { status: 400 },
      );
    }
    files.push({
      name: safeFileName(file.name),
      buffer: Buffer.from(await file.arrayBuffer()),
    });
  }

  const adminSettings = await getAdminSettings();
  if (!adminSettings.acceptingOrders) {
    return NextResponse.json(
      {
        error:
          adminSettings.pauseMessage ||
          "Orders are temporarily paused while our workshop catches up. Please email us directly.",
      },
      { status: 503 },
    );
  }

  const reference = orderReference();
  const receivedAt = new Date().toISOString();
  const numericTotal = typeof payload.total === "number" && Number.isFinite(payload.total) ? payload.total : 0;
  const paymentPlan: PaymentPlan = payload.paymentPlan === "full" ? "full" : "deposit";
  const rawMethod = typeof payload.paymentMethod === "string" ? payload.paymentMethod : "card";
  const paymentMethod: PaymentMethod =
    rawMethod in PAYMENT_METHOD_LABELS ? (rawMethod as PaymentMethod) : "card";
  const effectiveRate = adminSettings.requireDeposit ? adminSettings.depositPercent / 100 : 0;
  const deposit = calculateDeposit(numericTotal, paymentPlan, effectiveRate);

  const record = {
    reference,
    receivedAt,
    ...payload,
    // Which version of the deposit/refund terms this customer accepted.
    termsVersion: currentTermsStamp(),
    paymentPlan,
    paymentMethod,
    depositPercent: deposit.depositPercent,
    depositAmount: deposit.amountDueToday,
    balanceDue: deposit.balanceDue,
    status: "deposit_paid",
    depositStatus: paymentPlan === "full" ? "paid_in_full" : "deposit_paid",
    trackingNumber: "",
    adminNotes: "",
    attachments: files.map((f) => f.name),
  };

  // Persist first, so an order is never lost because email failed.
  let stored = false;
  try {
    const dir = path.join(ORDERS_DIR, `${receivedAt.slice(0, 10)}_${reference}`);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "order.json"), JSON.stringify(record, null, 2), "utf8");
    for (const f of files) {
      await fs.writeFile(path.join(dir, f.name), f.buffer);
    }
    stored = true;
  } catch (err) {
    console.error("[order] could not write order to disk", err);
  }

  const summary = [
    `New order ${reference}`,
    `Received ${receivedAt}`,
    "",
    `Name:  ${name}`,
    `Email: ${email}`,
    `Phone: ${payload.phone || "—"}`,
    `Clinic: ${payload.clinic || "—"}`,
    `Fulfilment: ${payload.fulfillment || "—"} ${payload.shippingLabel || ""}`,
    `Address: ${payload.address || "—"}, ${payload.city || ""} ${payload.state || ""} ${payload.zip || ""}`,
    "",
    "Items:",
    ...(Array.isArray(payload.items)
      ? (payload.items as Record<string, unknown>[]).map((it) => {
          const p = (it.personalization || {}) as Record<string, string>;
          return [
            `  - ${it.quantity} x ${it.productName} (${it.variantLabel})`,
            p.petName ? `      Engraving: ${p.petName} ${p.dates || ""}` : "",
            p.engravingNote ? `      Note: ${p.engravingNote}` : "",
            p.pawMeasurement ? `      Paw print: ${p.pawMeasurement}` : "",
            p.layout ? `      CUSTOM LAYOUT: ${p.layout}` : "",
            p.symbolStyle === "raised"
              ? "      RAISED SYMBOL: cut from 1/8\" stock (green layer), do not engrave"
              : "",
            p.letteringStyle === "raised"
              ? "      RAISED LETTERS: cut name from 1/8\" stock (green layer), do not engrave"
              : "",
          ]
            .filter(Boolean)
            .join("\n");
        })
      : []),
    "",
    `Total: $${deposit.total}`,
    `Payment plan: ${paymentPlan === "full" ? "Pay in full" : `${deposit.depositPercent}% Deposit to lock in`}`,
    `Payment method: ${PAYMENT_METHOD_LABELS[paymentMethod]}`,
    `Deposit due today: $${deposit.amountDueToday}`,
    `Remaining balance (due after proof approval): $${deposit.balanceDue}`,
    files.length ? `\nAttachments: ${files.map((f) => f.name).join(", ")}` : "\nNo photo attached.",
  ].join("\n");

  console.log(`[order] ${reference} from ${email}${stored ? " (saved)" : " (NOT saved)"}`);

  let emailed: { sent: boolean; reason?: string } = { sent: false, reason: "not attempted" };
  try {
    emailed = await emailOrder(reference, summary, files);
  } catch (err) {
    console.error("[order] email failed", err);
    emailed = { sent: false, reason: "send threw" };
  }

  if (!stored && !emailed.sent) {
    // Nothing captured it. Don't tell the customer it worked.
    return NextResponse.json(
      { error: "We couldn't record your order. Please email us and we'll pick it up straight away." },
      { status: 500 },
    );
  }

  if (!emailed.sent) {
    console.warn(`[order] ${reference} stored but not emailed: ${emailed.reason}`);
  }

  return NextResponse.json({
    reference,
    receivedAt,
    emailed: emailed.sent,
    paymentPlan,
    depositAmount: deposit.amountDueToday,
    balanceDue: deposit.balanceDue,
  });
}
