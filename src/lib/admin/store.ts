import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";
import type { PhysicalDimensions } from "@/lib/dimensions";
import { promises as fs } from "fs";
import path from "path";
import { calculateDeposit, type PaymentMethod, type PaymentPlan } from "@/lib/deposit";

export const ORDERS_DIR = path.join(process.cwd(), ".orders");
export const ADMIN_DIR = path.join(process.cwd(), ".admin");
export const SETTINGS_FILE = path.join(ADMIN_DIR, "settings.json");

export type OrderWorkflowStatus =
  | "new"
  | "deposit_paid"
  | "proof_sent"
  | "approved"
  | "engraving"
  | "shipped"
  | "ready_pickup"
  | "completed"
  | "cancelled";

export type DepositPaymentStatus =
  | "deposit_pending"
  | "deposit_paid"
  | "balance_due"
  | "paid_in_full"
  | "partially_refunded"
  | "fee_retained"
  | "refunded"
  | "disputed";

export interface ProductAdminOverride {
  enabled: boolean;
  priceOverride?: number;
  badgeOverride?: string;
}

export interface AdminSettings {
  requireDeposit: boolean;
  depositPercent: number;
  freeShippingThreshold: number;
  standardShippingCost: number;
  expressShippingCost: number;
  localPickupEnabled: boolean;
  pickupLocation: string;
  proofTurnaround: string;
  productionTurnaround: string;
  workshopEmail: string;
  acceptingOrders: boolean;
  pauseMessage: string;
  announcementEnabled: boolean;
  announcementText: string;
  productOverrides: Record<string, ProductAdminOverride>;
  /**
   * Measured thickness of a collar strap where it passes through the board, mm.
   *
   * A bench measurement rather than a constant, because it is the one number in
   * the collar slot that cannot be derived from anything else on the order, and
   * getting it wrong is wrong on every piece. Take it with calipers on a folded
   * strap of the stock actually used.
   */
  strapThicknessMm: number;
  updatedAt?: string;
}

export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  requireDeposit: true,
  depositPercent: 50,
  freeShippingThreshold: 75,
  standardShippingCost: 8,
  expressShippingCost: 18,
  localPickupEnabled: true,
  pickupLocation: "Schaumburg, IL 60173",
  proofTurnaround: "Within 24 hours",
  productionTurnaround: "5–7 business days",
  workshopEmail: "hello@lastingpaws.example",
  acceptingOrders: true,
  pauseMessage: "Our Schaumburg workshop is currently catching up on custom engravings. Check back shortly or email us directly.",
  announcementEnabled: false,
  announcementText: "Hand-engraved in Schaumburg, IL — 50% deposit locks in your scaled 24-hour proof.",
  productOverrides: {},
  /* A flat leather collar with a little room. Replace it with a measurement. */
  strapThicknessMm: 4,
};

export interface AdminOrderFile {
  name: string;
  folder: string;
  orderReference: string;
  customerName: string;
  petNames: string[];
  sizeBytes: number;
  mimeType: string;
  isImage: boolean;
  isPdf: boolean;
  modifiedAt: string;
  url: string;
  downloadUrl: string;
}

export interface AdminOrderItem {
  lineId?: string;
  productSlug?: string;
  productName: string;
  image?: string;
  variantId?: string;
  variantLabel?: string;
  unitPrice: number;
  quantity: number;
  addons?: { id: string; label: string; price: number }[];
  personalization?: {
    petName?: string;
    dates?: string;
    engravingNote?: string;
    pawMeasurement?: string;
    /** Customer's own arrangement in cut-file form, when they moved anything. */
    layout?: string;
    /** "raised" when the name is 1/8" appliqué rather than engraved. */
    letteringStyle?: string;
    /** "raised" when the quote & dates line is appliqué rather than engraved. */
    subLetteringStyle?: string;
    /**
     * The build in words, for the bench. Display only — it is deliberately
     * kept out of engravingNote, which the cut file treats as text to burn.
     */
    buildSummary?: string;
    /** Engraved size of the symbol in mm. */
    symbolMm?: number;
    /** "raised" when the symbol is 1/8" appliqué rather than engraved. */
    symbolStyle?: string;
    /** Fur vial pocket as "24x52" in mm, when the piece has a vial. */
    vialPocket?: string;
    /** Photo aperture as "58x56" in mm, when the piece has a window. */
    photoAperture?: string;
  };
  /**
   * The arrangement the customer built, carried through from the cart so the
   * workshop sheet can describe the piece and default the cut file to what was
   * actually ordered rather than to the operator's guesses.
   */
  frameConfig?: ModularFrameConfig;
  /** Physical size of the blank that build was arranged on. */
  frameDimensions?: PhysicalDimensions;
  /**
   * What the customer submitted, kept the first time the workshop changes the
   * build and never written again.
   *
   * The workshop can straighten a piece the customer left crooked, and that is
   * worth doing, but it is still somebody's memorial and they approved a
   * particular arrangement. Keeping the original means a change can always be
   * undone and that the two can be compared, rather than the customer's version
   * being overwritten the first time anyone nudges it.
   */
  frameConfigOriginal?: ModularFrameConfig;
  /** When the workshop last changed the build. Absent means it is as ordered. */
  buildAdjustedAt?: string;
}

export interface AdminOrderRecord {
  folder: string;
  reference: string;
  receivedAt: string;
  customerName: string;
  email: string;
  phone: string;
  clinic: string;
  fulfillment: "ship" | "pickup";
  shippingLabel: string;
  shippingCost: number;
  address: string;
  city: string;
  state: string;
  zip: string;
  subtotal: number;
  total: number;
  paymentPlan: PaymentPlan;
  paymentMethod: PaymentMethod;
  depositPercent: number;
  depositAmount: number;
  balanceDue: number;
  status: OrderWorkflowStatus;
  depositStatus: DepositPaymentStatus;
  trackingNumber: string;
  adminNotes: string;
  items: AdminOrderItem[];
  files: AdminOrderFile[];
  updatedAt?: string;

  // --- FTC Mail Order Rule (see src/lib/morr.ts) ---
  /** When payment AND all customer files were in hand. Starts the ship clock. */
  clockStartedAt?: string;
  /** The ship-by date promised to the customer, if one was given. */
  promisedShipBy?: string;
  /** Delay option notices sent, in order. */
  delayNotices?: { sentAt: string; newShipBy: string; response?: "consented" | "cancelled" | "no_response" }[];
  shippedAt?: string;

  // --- Cancellation / refund record ---
  cancellation?: {
    at: string;
    by: "customer" | "workshop";
    stage: string;
    reason: string;
    refundAmount: number;
    feeRetained: number;
    taxRefunded: number;
    method: string;
    refundedAt?: string;
  };
  /** Version of the terms the customer accepted when ordering. */
  termsVersion?: string;
}

export function guessMimeType(filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    case ".svg":
      return "image/svg+xml";
    case ".heic":
      return "image/heic";
    case ".heif":
      return "image/heif";
    case ".pdf":
      return "application/pdf";
    default:
      return "application/octet-stream";
  }
}

export function isSafeSegment(seg: string): boolean {
  if (!seg || seg.includes("..") || seg.includes("/") || seg.includes("\\") || seg.includes("\0")) {
    return false;
  }
  return true;
}

export async function getAdminSettings(): Promise<AdminSettings> {
  try {
    const raw = await fs.readFile(SETTINGS_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<AdminSettings>;
    return {
      ...DEFAULT_ADMIN_SETTINGS,
      ...parsed,
      productOverrides: {
        ...DEFAULT_ADMIN_SETTINGS.productOverrides,
        ...(parsed.productOverrides ?? {}),
      },
    };
  } catch {
    return { ...DEFAULT_ADMIN_SETTINGS };
  }
}

export async function saveAdminSettings(patch: Partial<AdminSettings>): Promise<AdminSettings> {
  const current = await getAdminSettings();
  const next: AdminSettings = {
    ...current,
    ...patch,
    depositPercent: clampInt(
      patch.depositPercent ?? current.depositPercent,
      0,
      100,
      DEFAULT_ADMIN_SETTINGS.depositPercent,
    ),
    freeShippingThreshold: clampInt(
      patch.freeShippingThreshold ?? current.freeShippingThreshold,
      0,
      5000,
      DEFAULT_ADMIN_SETTINGS.freeShippingThreshold,
    ),
    standardShippingCost: clampInt(
      patch.standardShippingCost ?? current.standardShippingCost,
      0,
      500,
      DEFAULT_ADMIN_SETTINGS.standardShippingCost,
    ),
    expressShippingCost: clampInt(
      patch.expressShippingCost ?? current.expressShippingCost,
      0,
      500,
      DEFAULT_ADMIN_SETTINGS.expressShippingCost,
    ),
    productOverrides:
      patch.productOverrides !== undefined
        ? patch.productOverrides
        : current.productOverrides,
    updatedAt: new Date().toISOString(),
  };

  await fs.mkdir(ADMIN_DIR, { recursive: true });
  await fs.writeFile(SETTINGS_FILE, JSON.stringify(next, null, 2), "utf8");
  return next;
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export async function listAdminOrders(): Promise<AdminOrderRecord[]> {
  let entries: string[] = [];
  try {
    const dirents = await fs.readdir(ORDERS_DIR, { withFileTypes: true });
    entries = dirents
      .filter((d) => d.isDirectory() && !d.name.startsWith("_") && !d.name.startsWith("."))
      .map((d) => d.name);
  } catch {
    return [];
  }

  const orders: AdminOrderRecord[] = [];
  for (const folder of entries) {
    const rec = await readAdminOrder(folder);
    if (rec) orders.push(rec);
  }

  orders.sort((a, b) => new Date(b.receivedAt).getTime() - new Date(a.receivedAt).getTime());
  return orders;
}

export async function readAdminOrder(folder: string): Promise<AdminOrderRecord | null> {
  if (!isSafeSegment(folder)) return null;
  const dir = path.join(ORDERS_DIR, folder);
  const orderJsonPath = path.join(dir, "order.json");

  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(await fs.readFile(orderJsonPath, "utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }

  const items: AdminOrderItem[] = Array.isArray(raw.items)
    ? (raw.items as AdminOrderItem[])
    : [];
  const total = typeof raw.total === "number" ? raw.total : Number(raw.total) || 0;
  const subtotal = typeof raw.subtotal === "number" ? raw.subtotal : total;
  const shippingCost = typeof raw.shippingCost === "number" ? raw.shippingCost : 0;
  const paymentPlan: PaymentPlan = raw.paymentPlan === "full" ? "full" : "deposit";
  const paymentMethod: PaymentMethod =
    raw.paymentMethod === "apple_pay" ||
    raw.paymentMethod === "shop_pay" ||
    raw.paymentMethod === "paypal"
      ? raw.paymentMethod
      : "card";

  const depositPercent =
    typeof raw.depositPercent === "number" ? raw.depositPercent : 50;
  const fallbackDeposit = calculateDeposit(total, paymentPlan, depositPercent / 100);
  const depositAmount =
    typeof raw.depositAmount === "number" ? raw.depositAmount : fallbackDeposit.amountDueToday;
  const balanceDue =
    typeof raw.balanceDue === "number" ? raw.balanceDue : Math.max(0, total - depositAmount);

  const reference = typeof raw.reference === "string" ? raw.reference : folder;
  const customerName = typeof raw.customerName === "string" ? raw.customerName : "Unknown Customer";
  const petNames = items
    .map((it) => it.personalization?.petName?.trim())
    .filter((n): n is string => Boolean(n));

  // Discover all non-order.json files in the folder so even manually added or proof files appear
  const files: AdminOrderFile[] = [];
  try {
    const dirFiles = await fs.readdir(dir, { withFileTypes: true });
    for (const f of dirFiles) {
      if (!f.isFile() || f.name === "order.json" || f.name.startsWith(".")) continue;
      const fullPath = path.join(dir, f.name);
      const stat = await fs.stat(fullPath);
      const mimeType = guessMimeType(f.name);
      const encFolder = encodeURIComponent(folder);
      const encName = encodeURIComponent(f.name);
      files.push({
        name: f.name,
        folder,
        orderReference: reference,
        customerName,
        petNames,
        sizeBytes: stat.size,
        mimeType,
        isImage: mimeType.startsWith("image/"),
        isPdf: mimeType === "application/pdf",
        modifiedAt: stat.mtime.toISOString(),
        url: `/api/admin/orders/${encFolder}/files/${encName}`,
        downloadUrl: `/api/admin/orders/${encFolder}/files/${encName}?download=1`,
      });
    }
  } catch {}

  const validStatuses = new Set<OrderWorkflowStatus>([
    "new",
    "deposit_paid",
    "proof_sent",
    "approved",
    "engraving",
    "shipped",
    "ready_pickup",
    "completed",
    "cancelled",
  ]);
  const status: OrderWorkflowStatus =
    typeof raw.status === "string" &&
    raw.status !== "new" &&
    validStatuses.has(raw.status as OrderWorkflowStatus)
      ? (raw.status as OrderWorkflowStatus)
      : "deposit_paid";

  const validDepStatuses = new Set<DepositPaymentStatus>([
    "deposit_pending",
    "deposit_paid",
    "balance_due",
    "paid_in_full",
    "partially_refunded",
    "fee_retained",
    "refunded",
    "disputed",
  ]);
  const depositStatus: DepositPaymentStatus =
    typeof raw.depositStatus === "string" &&
    validDepStatuses.has(raw.depositStatus as DepositPaymentStatus)
      ? (raw.depositStatus as DepositPaymentStatus)
      : paymentPlan === "full"
      ? "paid_in_full"
      : "deposit_paid";

  return {
    folder,
    reference,
    receivedAt: typeof raw.receivedAt === "string" ? raw.receivedAt : new Date().toISOString(),
    customerName,
    email: typeof raw.email === "string" ? raw.email : "",
    phone: typeof raw.phone === "string" ? raw.phone : "",
    clinic: typeof raw.clinic === "string" ? raw.clinic : "",
    fulfillment: raw.fulfillment === "pickup" ? "pickup" : "ship",
    shippingLabel: typeof raw.shippingLabel === "string" ? raw.shippingLabel : "",
    shippingCost,
    address: typeof raw.address === "string" ? raw.address : "",
    city: typeof raw.city === "string" ? raw.city : "",
    state: typeof raw.state === "string" ? raw.state : "",
    zip: typeof raw.zip === "string" ? raw.zip : "",
    subtotal,
    total,
    paymentPlan,
    paymentMethod,
    depositPercent,
    depositAmount,
    balanceDue,
    status,
    depositStatus,
    trackingNumber: typeof raw.trackingNumber === "string" ? raw.trackingNumber : "",
    adminNotes: typeof raw.adminNotes === "string" ? raw.adminNotes : "",
    items,
    files,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : undefined,
    clockStartedAt: typeof raw.clockStartedAt === "string" ? raw.clockStartedAt : undefined,
    promisedShipBy: typeof raw.promisedShipBy === "string" ? raw.promisedShipBy : undefined,
    shippedAt: typeof raw.shippedAt === "string" ? raw.shippedAt : undefined,
    delayNotices: Array.isArray(raw.delayNotices)
      ? (raw.delayNotices as AdminOrderRecord["delayNotices"])
      : undefined,
    cancellation:
      raw.cancellation && typeof raw.cancellation === "object"
        ? (raw.cancellation as AdminOrderRecord["cancellation"])
        : undefined,
    termsVersion: typeof raw.termsVersion === "string" ? raw.termsVersion : undefined,
  };
}

export async function updateAdminOrder(
  folder: string,
  patch: Partial<{
    status: OrderWorkflowStatus;
    depositStatus: DepositPaymentStatus;
    trackingNumber: string;
    adminNotes: string;
    depositAmount: number;
    balanceDue: number;
    clockStartedAt: string;
    promisedShipBy: string;
    shippedAt: string;
    delayNotices: AdminOrderRecord["delayNotices"];
    cancellation: AdminOrderRecord["cancellation"];
    /** Workshop adjustment to one item's build, or a revert to the customer's. */
    itemBuild: { index: number; frameConfig?: ModularFrameConfig; revert?: boolean };
  }>,
): Promise<AdminOrderRecord | null> {
  if (!isSafeSegment(folder)) return null;
  const orderJsonPath = path.join(ORDERS_DIR, folder, "order.json");
  let raw: Record<string, unknown>;
  try {
    raw = JSON.parse(await fs.readFile(orderJsonPath, "utf8")) as Record<string, unknown>;
  } catch {
    return null;
  }

  /* Items are rewritten in place rather than through the spread below, because
   * the patch names one item and the rest of the array has to survive it. */
  if (patch.itemBuild) {
    const items = Array.isArray(raw.items) ? ([...raw.items] as Record<string, unknown>[]) : [];
    const i = patch.itemBuild.index;
    if (i >= 0 && i < items.length) {
      const item = { ...items[i] };
      if (patch.itemBuild.revert) {
        if (item.frameConfigOriginal) {
          item.frameConfig = item.frameConfigOriginal;
          delete item.frameConfigOriginal;
          delete item.buildAdjustedAt;
        }
      } else if (patch.itemBuild.frameConfig) {
        // Written once: the original is what the customer approved, not the
        // last thing the workshop saved.
        if (!item.frameConfigOriginal && item.frameConfig) {
          item.frameConfigOriginal = item.frameConfig;
        }
        item.frameConfig = patch.itemBuild.frameConfig;
        item.buildAdjustedAt = new Date().toISOString();
      }
      items[i] = item;
      raw = { ...raw, items };
    }
  }

  const next = {
    ...raw,
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.depositStatus !== undefined ? { depositStatus: patch.depositStatus } : {}),
    ...(patch.trackingNumber !== undefined ? { trackingNumber: patch.trackingNumber } : {}),
    ...(patch.adminNotes !== undefined ? { adminNotes: patch.adminNotes } : {}),
    ...(patch.depositAmount !== undefined ? { depositAmount: patch.depositAmount } : {}),
    ...(patch.balanceDue !== undefined ? { balanceDue: patch.balanceDue } : {}),
    ...(patch.clockStartedAt !== undefined ? { clockStartedAt: patch.clockStartedAt } : {}),
    ...(patch.promisedShipBy !== undefined ? { promisedShipBy: patch.promisedShipBy } : {}),
    ...(patch.shippedAt !== undefined ? { shippedAt: patch.shippedAt } : {}),
    ...(patch.delayNotices !== undefined ? { delayNotices: patch.delayNotices } : {}),
    ...(patch.cancellation !== undefined ? { cancellation: patch.cancellation } : {}),
    updatedAt: new Date().toISOString(),
  };

  await fs.writeFile(orderJsonPath, JSON.stringify(next, null, 2), "utf8");
  return readAdminOrder(folder);
}

export async function deleteAdminOrder(folder: string): Promise<boolean> {
  if (!isSafeSegment(folder)) return false;
  const dir = path.join(ORDERS_DIR, folder);
  const resolved = path.resolve(dir);
  const baseResolved = path.resolve(ORDERS_DIR);
  if (!resolved.startsWith(baseResolved + path.sep)) return false;
  try {
    await fs.rm(resolved, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}
