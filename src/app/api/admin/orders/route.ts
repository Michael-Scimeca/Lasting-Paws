import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import {
  getAdminSettings,
  listAdminOrders,
  ORDERS_DIR,
  readAdminOrder,
} from "@/lib/admin/store";
import { calculateDeposit } from "@/lib/deposit";
import { assertAdminApi } from "@/lib/admin/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const orders = await listAdminOrders();
  const activeOrders = orders.filter((o) => o.status !== "cancelled");
  const allFiles = orders.flatMap((o) => o.files);

  const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
  const totalDeposits = activeOrders.reduce((s, o) => s + o.depositAmount, 0);
  const totalBalances = activeOrders.reduce(
    (s, o) => s + (o.depositStatus === "paid_in_full" ? 0 : o.balanceDue),
    0,
  );
  const totalFileBytes = allFiles.reduce((s, f) => s + f.sizeBytes, 0);
  const openQueueCount = activeOrders.filter(
    (o) => o.status !== "completed" && o.status !== "shipped",
  ).length;

  return NextResponse.json({
    orders,
    files: allFiles,
    stats: {
      totalOrders: orders.length,
      openQueueCount,
      totalRevenue,
      totalDeposits,
      totalBalances,
      totalFiles: allFiles.length,
      totalFileBytes,
    },
  });
}

/** Creates a realistic sample order (with an actual attached photo file) for testing Admin & File Vault. */
export async function POST() {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const settings = await getAdminSettings();
  const ref = `LP-${crypto.randomInt(1000, 9999)}`;
  const receivedAt = new Date().toISOString();
  const folder = `${receivedAt.slice(0, 10)}_${ref}`;
  const dir = path.join(ORDERS_DIR, folder);

  await fs.mkdir(dir, { recursive: true });

  const sampleAttachmentNames: string[] = [];
  const sampleCandidates = [
    { src: "public/images/keepsake-case.webp", dest: "biscuit-clay-print-reference.webp" },
    { src: "public/images/hero-plaque.webp", dest: "biscuit-portrait-photo.webp" },
  ];

  for (const item of sampleCandidates) {
    try {
      const buf = await fs.readFile(path.join(process.cwd(), item.src));
      await fs.writeFile(path.join(dir, item.dest), buf);
      sampleAttachmentNames.push(item.dest);
    } catch {}
  }

  const total = 103;
  const depositRate = settings.requireDeposit ? settings.depositPercent / 100 : 0;
  const dep = calculateDeposit(total, "deposit", depositRate);

  const record = {
    reference: ref,
    receivedAt,
    customerName: "Jordan Miller",
    email: "jordan.miller@example.com",
    phone: "(847) 555-0192",
    clinic: "Arlington Heights Vet Clinic",
    proofPref: "email",
    fulfillment: "ship",
    shippingLabel: "Free USPS Priority Shipping",
    shippingCost: 0,
    address: "1420 W Higgins Rd",
    city: "Schaumburg",
    state: "IL",
    zip: "60195",
    subtotal: 103,
    total,
    paymentPlan: "deposit",
    paymentMethod: "card",
    depositPercent: dep.depositPercent,
    depositAmount: dep.amountDueToday,
    balanceDue: dep.balanceDue,
    status: "deposit_paid",
    depositStatus: "deposit_paid",
    trackingNumber: "",
    adminNotes: "Sample order created from Admin for testing file previews & workflow.",
    items: [
      {
        lineId: "the-keepsake-case|8x10-walnut|paw-engrave|biscuit|2011 - 2026|always in our hearts",
        productSlug: "the-keepsake-case",
        productName: "The Keepsake Case",
        image: "/images/keepsake-case.webp",
        variantId: "8x10-walnut",
        variantLabel: "8×10″ — Solid American Walnut",
        unitPrice: 103,
        quantity: 1,
        addons: [{ id: "paw-engrave", label: "Actual paw or nose print engraving", price: 15 }],
        personalization: {
          petName: "Biscuit",
          dates: "2011 – 2026",
          engravingNote: "Good boy. Always.",
          pawMeasurement: "3.75 inch clay disc",
        },
      },
    ],
    attachments: sampleAttachmentNames,
  };

  await fs.writeFile(path.join(dir, "order.json"), JSON.stringify(record, null, 2), "utf8");
  const created = await readAdminOrder(folder);
  return NextResponse.json({ order: created }, { status: 201 });
}
