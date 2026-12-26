import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { PAYMENT_METHOD_LABELS, type PaymentMethod, type PaymentPlan } from "@/lib/deposit";
import {
  createOrderFolder,
  getAdminSettings,
  newCustomerKey,
  readAdminOrder,
  ORDERS_DIR,
  type AdminOrderItem,
} from "@/lib/admin/store";
import { normalizeClinicCode } from "@/data/clinics";
import { stateCode } from "@/data/usStates";
import { isValidEmail, isValidZip } from "@/lib/contactChecks";
import { writeFileAtomic } from "@/lib/fileLock";
import { handSetCharacters, missingGlyphReport } from "@/lib/glyphCheck";
import { orderFormItem } from "@/lib/orderFormItem";
import { cleanOrderItems, cleanText } from "@/lib/orderItems";
import { withoutHiddenData } from "@/lib/photoPrivacy";
import { formatMoney, isProductAvailable, priceItem, quoteOrder, type ShippingTier } from "@/lib/pricing";
import { paymentPage } from "@/lib/payments";
import { publicOrigin } from "@/lib/publicOrigin";
import { toPublicSettings, type PublicSettings } from "@/lib/publicSettings";
import { IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";
import { storeFacts } from "@/lib/storeFacts";
import { currentTermsStamp } from "@/lib/terms";
import { clientKey, peekRateLimit, rateLimit } from "@/lib/ratelimit";
import { checkCustomerFile, uniqueFileName } from "@/lib/uploadedFiles";
import {
  MAX_FILE_BYTES,
  MAX_ORDER_BYTES,
  MAX_PLACED_PHOTOS,
  MAX_UPLOAD_FILES,
} from "@/lib/uploadValidation";
import { emailWorkshop } from "@/lib/workshopEmail";

// Needs the Node runtime for the filesystem writes below.
export const runtime = "nodejs";

const HOUR = 60 * 60 * 1000;
const ORDERS_PER_HOUR = 5;
const ATTEMPTS_PER_HOUR = 40;
/** Everyone together, for whoever finds a way round the per-address limits. */
const ORDERS_PER_HOUR_ALL = 100;
const MAX_FILES = MAX_UPLOAD_FILES + MAX_PLACED_PHOTOS;
/** The files and the order itself. */
const MAX_BODY_BYTES = MAX_ORDER_BYTES + 2 * 1024 * 1024;

type Upload = { name: string; buffer: Buffer };

function refuse(error: string, status = 400, extra?: Record<string, unknown>) {
  return NextResponse.json({ error, ...extra }, { status });
}

function tooMany(retryAfterSeconds: number) {
  return NextResponse.json(
    { error: "That is a lot of orders at once. Please try again shortly, or email us." },
    { status: 429, headers: { "Retry-After": String(retryAfterSeconds) } },
  );
}

/** The /order form describes one piece in its own words; this is that piece. */
function itemsFromOrderForm(payload: Record<string, unknown>): unknown[] {
  const chosen = orderFormItem(cleanText(payload.itemId, 80));
  const personalization = {
    petName: payload.petName,
    dates: payload.dates,
    engravingNote: payload.engravingNote,
    pawMeasurement: /clay disc: [\d.]+ ?mm/i.exec(cleanText(payload.notes, 1000))?.[0],
  };
  if (!chosen) {
    return [{ productName: "Not sure yet, please advise", unitPrice: 0, quantity: 1, personalization }];
  }
  return [
    {
      ...chosen,
      productName: cleanText(payload.item, 200) || chosen.productSlug,
      quantity: 1,
      addons: payload.addons,
      personalization,
      studioConfig: payload.studioConfig,
    },
  ];
}

/**
 * Prices every line from the catalogue.
 *
 * Names, options and prices all come from here rather than from the request.
 * What the request decides is which product, which options and what to engrave.
 */
function priceLines(
  items: AdminOrderItem[],
  settings: PublicSettings,
): { ok: true; items: AdminOrderItem[] } | { ok: false; error: string } {
  const priced: AdminOrderItem[] = [];
  for (const item of items) {
    if (!item.productSlug) {
      priced.push({ ...item, unitPrice: 0, addons: [] });
      continue;
    }
    const p = priceItem(item, settings);
    if (!p) return { ok: false, error: `We couldn't find "${item.productName}" in the shop any more. Please remove it from your bag.` };
    if (!isProductAvailable(p.product.slug, settings)) {
      return { ok: false, error: `${p.product.name} isn't available right now. Please remove it from your bag, or email us.` };
    }
    priced.push({
      ...item,
      productSlug: p.product.slug,
      productName: p.product.name,
      image: p.product.image,
      variantId: p.variant.id,
      variantLabel: p.variant.label,
      addons: p.addons,
      unitPrice: p.unitPrice,
    });
  }
  return { ok: true, items: priced };
}

export async function POST(request: Request) {
  const caller = clientKey(request);
  // A real customer orders once or twice. Only orders that go through count
  // towards this, so a mistyped postcode does not use one up.
  const early = await peekRateLimit(`order:${caller}`, ORDERS_PER_HOUR, HOUR);
  if (!early.allowed) return tooMany(early.retryAfterSeconds);
  const tries = await rateLimit(`order-try:${caller}`, ATTEMPTS_PER_HOUR, HOUR);
  if (!tries.allowed) return tooMany(tries.retryAfterSeconds);

  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return refuse("Those files are too big to send together. Please attach fewer, or email them to us.", 413);
  }

  const settings = toPublicSettings(await getAdminSettings());
  if (!settings.acceptingOrders) {
    return refuse(
      settings.pauseMessage ||
        "Orders are temporarily paused while our workshop catches up. Please email us directly.",
      503,
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return refuse("Could not read the order.");
  }

  const payloadRaw = form.get("payload");
  if (typeof payloadRaw !== "string") return refuse("Missing order details.");

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(payloadRaw);
  } catch {
    return refuse("Order details were malformed.");
  }
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return refuse("Order details were malformed.");
  }

  // --- Who it is for ---
  const fromOrderForm = payload.source === "order-form";
  const email = cleanText(payload.email, 254);
  const customerName = cleanText(payload.customerName, 200);
  if (!email || !customerName) return refuse("Name and email are required.");
  if (!isValidEmail(email)) {
    return refuse("That email address doesn't look right. Please check it, since your proof goes there.");
  }

  const pickup = payload.fulfillment === "pickup" && settings.localPickupEnabled;
  const address = cleanText(payload.address, 300);
  const city = cleanText(payload.city, 120);
  const zip = cleanText(payload.zip, 20);
  const state = stateCode(cleanText(payload.state, 60));
  if (!fromOrderForm && !pickup) {
    if (!address || !city) return refuse("Please complete your shipping address.");
    if (!state) return refuse("Please choose the state we're shipping to.");
    if (!isValidZip(zip)) return refuse("Please check the ZIP code. It should be five digits.");
  }

  // --- What they want ---
  const wanted = cleanOrderItems(fromOrderForm ? itemsFromOrderForm(payload) : payload.items);
  if (wanted.length === 0) return refuse("Your bag is empty.");
  const priced = priceLines(wanted, settings);
  if (!priced.ok) return refuse(priced.error, 409);

  for (const item of priced.items) {
    const problem = missingGlyphReport(item);
    if (problem) return refuse(problem);
  }

  const receivedAt = new Date().toISOString();
  const paymentPlan: PaymentPlan = payload.paymentPlan === "full" ? "full" : "deposit";
  const rawMethod = typeof payload.paymentMethod === "string" ? payload.paymentMethod : "card";
  const paymentMethod: PaymentMethod = Object.hasOwn(PAYMENT_METHOD_LABELS, rawMethod)
    ? (rawMethod as PaymentMethod)
    : "card";
  const shippingTier: ShippingTier = payload.shippingTier === "express" ? "express" : "standard";
  const clinic = cleanText(payload.clinic, 200);

  const quote = quoteOrder(
    {
      lines: priced.items,
      fulfillment: pickup || fromOrderForm ? "pickup" : "ship",
      shippingTier,
      state,
      clinicCode: clinic,
      paymentPlan,
      dateISO: receivedAt,
    },
    { ...settings, localPickupEnabled: settings.localPickupEnabled || fromOrderForm },
  );
  // The /order form doesn't ask for an address, so shipping and tax can't be
  // known yet. They are left out and named, not guessed.
  const goods = Math.round((quote.subtotal - quote.discountAmount) * 100) / 100;
  const money = fromOrderForm
    ? {
        shippingCost: 0,
        shippingLabel: "Not arranged yet: no address given. Shipping and tax still to add.",
        taxRate: 0,
        taxAmount: undefined,
        total: goods,
        depositPercent: quote.deposit.depositPercent,
        depositAmount: Math.min(goods, Math.round((goods * quote.deposit.depositPercent) / 100)),
      }
    : {
        shippingCost: quote.shippingCost,
        shippingLabel: quote.shippingLabel,
        taxRate: quote.taxRate,
        taxAmount: quote.taxAmount,
        total: quote.total,
        depositPercent: quote.deposit.depositPercent,
        depositAmount: quote.deposit.amountDueToday,
      };
  const balanceDue = Math.round((money.total - money.depositAmount) * 100) / 100;

  // The customer agreed to a number on a screen. If it is no longer the number
  // (a price or a shipping cost changed while the page was open), they see the
  // new one before anything is placed.
  const expected = typeof payload.expectedTotal === "number" ? payload.expectedTotal : undefined;
  if (expected !== undefined && Math.abs(expected - money.total) > 0.005) {
    return refuse(
      `Our prices were updated while you were here. Your total is now ${formatMoney(money.total)}. Please check it and place the order again.`,
      409,
      { settings },
    );
  }

  // --- What they attached ---
  const uploads = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (uploads.length > MAX_FILES) {
    return refuse(`Please attach ${MAX_FILES} files or fewer.`);
  }
  const files: Upload[] = [];
  const storedNames = new Map<string, string>();
  for (const file of uploads) {
    if (file.size > MAX_FILE_BYTES) {
      return refuse(`${file.name} is larger than 12 MB. Please send a smaller photo.`);
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const checked = checkCustomerFile(file.name, file.type, buffer);
    if (!checked.ok) return refuse(checked.error);
    const name = uniqueFileName(checked.name, files.map((f) => f.name));
    storedNames.set(file.name, name);
    files.push({ name, buffer: withoutHiddenData(buffer, checked.type) });
  }
  // A photo placed in a frame is named on its line, by the name it was sent
  // with. Point the line at the name it was saved under.
  const items = priced.items.map((it) => {
    const sent = it.personalization?.photoFileName;
    if (!sent) return it;
    return {
      ...it,
      personalization: { ...it.personalization, photoFileName: storedNames.get(sent) ?? undefined },
    };
  });

  const counted = await rateLimit(`order:${caller}`, ORDERS_PER_HOUR, HOUR);
  if (!counted.allowed) return tooMany(counted.retryAfterSeconds);
  const everyone = await rateLimit("order:*", ORDERS_PER_HOUR_ALL, HOUR);
  if (!everyone.allowed) return tooMany(everyone.retryAfterSeconds);

  const isGift = payload.isGift === true;
  const customerKey = newCustomerKey();
  // Every field is named. Spreading the request in here let it replace the
  // order number, the date or the status of its own order.
  const record = {
    receivedAt,
    source: fromOrderForm ? "order-form" : "checkout",
    customerKey,
    customerName,
    email,
    phone: cleanText(payload.phone, 60),
    clinic: clinic && normalizeClinicCode(clinic),
    fulfillment: pickup ? "pickup" : "ship",
    address: pickup ? "" : address,
    city: pickup ? "" : city,
    state: pickup ? "" : state,
    zip: pickup ? "" : zip,
    isGift,
    giftRecipient: isGift ? cleanText(payload.giftRecipient, 200) : "",
    giftNote: isGift ? cleanText(payload.giftNote, 600) : "",
    notes: cleanText(payload.notes, 1000),
    have: Array.isArray(payload.have)
      ? payload.have.slice(0, 12).map((h) => cleanText(h, 60)).filter(Boolean)
      : [],
    items,
    subtotal: quote.subtotal,
    discountPercent: quote.discountPercent,
    discountAmount: quote.discountAmount,
    discountLabel: quote.discountLabel,
    ...money,
    balanceDue,
    paymentPlan,
    paymentMethod,
    // Which version of the deposit/refund terms this customer accepted.
    termsVersion: currentTermsStamp(storeFacts(settings)),
    // Nothing has been paid yet. Stripe's message marks it, or the workshop
    // does when the money comes another way.
    status: "new",
    depositStatus: "deposit_pending",
    trackingNumber: "",
    adminNotes: "",
    attachments: files.map((f) => f.name),
  };

  // Persist first, so an order is never lost because email failed.
  let reference = "";
  let folder = "";
  let stored = false;
  try {
    const made = await createOrderFolder(receivedAt);
    reference = made.reference;
    folder = made.folder;
    // Photos before the record: an order that appears in the admin is whole.
    for (const f of files) await fs.writeFile(path.join(made.dir, f.name), f.buffer, { flag: "wx" });
    await writeFileAtomic(
      path.join(made.dir, "order.json"),
      JSON.stringify({ reference, ...record }, null, 2),
    );
    stored = true;
  } catch (err) {
    console.error("[order] could not write order to disk", err);
    reference ||= `LP-${Date.now().toString().slice(-7)}`;
  }

  const orderPath = stored ? `/account/orders/${reference}?key=${customerKey}` : undefined;
  const orderUrl = orderPath && (IS_PLACEHOLDER_DOMAIN ? publicOrigin(request) : SITE_URL) + orderPath;
  const summary = orderSummary(
    reference,
    record,
    files.map((f) => f.name),
    fromOrderForm,
    orderUrl,
    settings.cardPayments && !fromOrderForm,
  );
  console.log(`[order] ${reference}${stored ? " saved" : ` NOT saved in ${ORDERS_DIR}`}`);

  const emailed = await emailWorkshop(`New order ${reference}`, summary, files);

  if (!stored && !emailed.sent) {
    // Nothing captured it. Don't tell the customer it worked.
    return refuse("We couldn't record your order. Please email us and we'll pick it up straight away.", 500);
  }
  if (!emailed.sent) {
    console.warn(`[order] ${reference} stored but not emailed: ${emailed.reason}`);
  }

  // The order is safe by now. If Stripe can't be reached the customer still has
  // it, and can pay from their order page.
  let payUrl: string | undefined;
  if (settings.cardPayments && orderUrl && !fromOrderForm) {
    try {
      const saved = await readAdminOrder(folder);
      if (saved) payUrl = (await paymentPage(folder, saved, orderUrl)) ?? undefined;
    } catch (err) {
      console.error(`[order] ${reference} could not open a payment page`, err);
    }
  }

  return NextResponse.json({
    reference,
    payUrl,
    receivedAt,
    orderUrl: orderPath,
    items: items.map((i) => ({ unitPrice: i.unitPrice, quantity: i.quantity })),
    paymentPlan,
    subtotal: quote.subtotal,
    discountAmount: quote.discountAmount,
    discountLabel: quote.discountLabel,
    shippingCost: money.shippingCost,
    shippingLabel: money.shippingLabel,
    taxRate: money.taxRate,
    taxAmount: money.taxAmount ?? 0,
    total: money.total,
    depositPercent: money.depositPercent,
    depositAmount: money.depositAmount,
    balanceDue,
  });
}

/** The email to the workshop. Everything on the order, in reading order. */
function orderSummary(
  reference: string,
  o: {
    receivedAt: string; customerName: string; email: string; phone: string; clinic: string;
    fulfillment: string; shippingLabel: string; shippingCost: number; address: string; city: string;
    state: string; zip: string; isGift: boolean; giftRecipient: string; giftNote: string; notes: string;
    have: string[]; items: AdminOrderItem[]; subtotal: number; discountAmount: number;
    discountLabel: string; taxAmount?: number; taxRate: number; total: number; paymentPlan: PaymentPlan;
    paymentMethod: PaymentMethod; depositPercent: number; depositAmount: number; balanceDue: number;
  },
  fileNames: string[],
  partial: boolean,
  customerUrl: string | undefined,
  paysByCard: boolean,
): string {
  const lines = o.items.map((it) => {
    const p = it.personalization ?? {};
    return [
      `  - ${it.quantity} x ${it.productName}${it.variantLabel ? ` (${it.variantLabel})` : ""}  ${formatMoney(it.unitPrice)} each`,
      it.addons?.length ? `      Add-ons: ${it.addons.map((a) => `${a.label} (+${formatMoney(a.price)})`).join(", ")}` : "",
      p.petName ? `      Name: ${p.petName}` : "      Name: NONE GIVEN. Ask before you make the proof.",
      p.dates ? `      Dates: ${p.dates}` : "",
      p.engravingNote ? `      Line to engrave: ${p.engravingNote}` : "",
      p.buildSummary ? `      Build: ${p.buildSummary}` : "",
      it.studioConfig
        ? `      Design: font ${it.studioConfig.fontId}, symbol ${it.studioConfig.symbolId}${it.studioConfig.materialLabel ? `, ${it.studioConfig.materialLabel}` : ""}`
        : "",
      handSetCharacters(it).length > 0
        ? `      SET BY HAND: the cutting fonts don't have ${handSetCharacters(it).join(" ")}`
        : "",
      p.pawMeasurement ? `      Paw print: ${p.pawMeasurement}` : "",
      p.photoFileName ? `      Photo for this piece: ${p.photoFileName}` : "",
      p.wrapPaper ? `      Gift wrap: ${p.wrapPaper}` : "",
      p.layout ? `      CUSTOM LAYOUT: ${p.layout}` : "",
      p.symbolStyle === "raised" || it.frameConfig?.symbolStyle === "raised"
        ? "      RAISED SYMBOL: cut from 1/8\" stock (green layer), do not engrave"
        : "",
      p.letteringStyle === "raised" || (it.frameConfig ?? it.studioConfig)?.letteringStyle === "raised"
        ? "      RAISED LETTERS: cut name from 1/8\" stock (green layer), do not engrave"
        : "",
      p.subLetteringStyle === "raised" || it.frameConfig?.subLetteringStyle === "raised"
        ? "      RAISED DATES: cut the second line from 1/8\" stock (green layer), do not engrave"
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  });

  return [
    `New order ${reference}`,
    `Received ${o.receivedAt}`,
    "",
    `Name:  ${o.customerName}`,
    `Email: ${o.email}`,
    `Phone: ${o.phone || "—"}`,
    `Clinic: ${o.clinic || "—"}`,
    `Fulfilment: ${o.fulfillment} · ${o.shippingLabel}`,
    ...(o.address ? [`Address: ${o.address}, ${o.city}, ${o.state} ${o.zip}`] : []),
    ...(o.isGift
      ? [
          "",
          `GIFT for ${o.giftRecipient || "(no name given)"}. Send the proof to the buyer, not to them.`,
          ...(o.giftNote ? [`Gift note: ${o.giftNote}`] : []),
        ]
      : []),
    "",
    "Items:",
    ...lines,
    ...(o.have.length ? ["", `They have: ${o.have.join(", ")}`] : []),
    ...(o.notes ? ["", `Notes: ${o.notes}`] : []),
    "",
    `Subtotal: ${formatMoney(o.subtotal)}`,
    ...(o.discountAmount ? [`${o.discountLabel}: -${formatMoney(o.discountAmount)}`] : []),
    ...(partial
      ? ["Shipping and sales tax are not in this total: the form doesn't ask for an address."]
      : [
          `Shipping: ${formatMoney(o.shippingCost)}`,
          `Illinois sales tax: ${o.taxAmount ? `${formatMoney(o.taxAmount)} (${o.taxRate}%)` : "none"}`,
        ]),
    `Total: ${formatMoney(o.total)}`,
    `Payment plan: ${o.paymentPlan === "full" ? "Pay in full" : `${o.depositPercent}% deposit to lock in`}`,
    `They would like to pay by: ${PAYMENT_METHOD_LABELS[o.paymentMethod]}`,
    "",
    "NOTHING HAS BEEN PAID YET.",
    paysByCard
      ? `Paying by card: ${formatMoney(o.depositAmount)}. You get another email when it arrives. Don't start until then.`
      : `Send a payment link for: ${formatMoney(o.depositAmount)}`,
    `Remaining after that: ${formatMoney(o.balanceDue)}`,
    ...(customerUrl
      ? ["", "The customer's private page, to send with the proof. Whoever has this link can approve it:", customerUrl]
      : []),
    fileNames.length ? `\nAttachments: ${fileNames.join(", ")}` : "\nNo photo attached.",
  ].join("\n");
}
