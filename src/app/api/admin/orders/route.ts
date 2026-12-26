import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import {
  createOrderFolder,
  getAdminSettings,
  listAdminOrders,
  newCustomerKey,
  readAdminOrder,
} from "@/lib/admin/store";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { writeFileAtomic } from "@/lib/fileLock";
import { priceItem, quoteOrder } from "@/lib/pricing";
import { toPublicSettings } from "@/lib/publicSettings";
import { storeFacts } from "@/lib/storeFacts";
import { currentTermsStamp } from "@/lib/terms";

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
  const settings = toPublicSettings(await getAdminSettings());
  const receivedAt = new Date().toISOString();

  const item = {
    productSlug: "the-keepsake-case",
    variantId: "8x10-walnut",
    addons: [{ id: "paw-engrave" }],
  };
  const priced = priceItem(item, settings);
  if (!priced) return NextResponse.json({ error: "The sample product is no longer in the shop." }, { status: 500 });
  const quote = quoteOrder(
    {
      lines: [{ unitPrice: priced.unitPrice, quantity: 1 }],
      fulfillment: "ship",
      shippingTier: "standard",
      state: "IL",
      clinicCode: "",
      paymentPlan: "deposit",
      dateISO: receivedAt,
    },
    settings,
  );

  const { reference, folder, dir } = await createOrderFolder(receivedAt);
  const attachments: string[] = [];
  for (const sample of [
    { src: "public/images/keepsake-case.webp", dest: "biscuit-clay-print-reference.webp" },
    { src: "public/images/hero-plaque.webp", dest: "biscuit-portrait-photo.webp" },
  ]) {
    try {
      await fs.copyFile(path.join(process.cwd(), sample.src), path.join(dir, sample.dest));
      attachments.push(sample.dest);
    } catch {
      // The sample is still useful without its pictures.
    }
  }

  const record = {
    reference,
    receivedAt,
    source: "sample",
    customerKey: newCustomerKey(),
    customerName: "Jordan Miller",
    email: "jordan.miller@example.com",
    phone: "(847) 555-0192",
    clinic: "",
    fulfillment: "ship",
    address: "1420 W Higgins Rd",
    city: "Schaumburg",
    state: "IL",
    zip: "60195",
    subtotal: quote.subtotal,
    discountAmount: quote.discountAmount,
    shippingLabel: quote.shippingLabel,
    shippingCost: quote.shippingCost,
    taxRate: quote.taxRate,
    taxAmount: quote.taxAmount,
    total: quote.total,
    paymentPlan: "deposit",
    paymentMethod: "card",
    depositPercent: quote.deposit.depositPercent,
    depositAmount: quote.deposit.amountDueToday,
    balanceDue: quote.deposit.balanceDue,
    termsVersion: currentTermsStamp(storeFacts(settings)),
    status: "deposit_paid",
    depositStatus: "deposit_paid",
    depositPaidAt: receivedAt,
    clockStartedAt: receivedAt,
    trackingNumber: "",
    adminNotes: "Sample order, made in the admin for trying things out. Not a real customer.",
    items: [
      {
        lineId: "sample",
        productSlug: priced.product.slug,
        productName: priced.product.name,
        image: priced.product.image,
        variantId: priced.variant.id,
        variantLabel: priced.variant.label,
        unitPrice: priced.unitPrice,
        quantity: 1,
        addons: priced.addons,
        personalization: {
          petName: "Biscuit",
          dates: "2011 – 2026",
          engravingNote: "Good boy. Always.",
          pawMeasurement: "3.75 inch clay disc",
        },
      },
    ],
    attachments,
  };

  await writeFileAtomic(path.join(dir, "order.json"), JSON.stringify(record, null, 2));
  await audit({ action: "order.create", target: folder, detail: "sample order" });
  return NextResponse.json({ order: await readAdminOrder(folder) }, { status: 201 });
}
