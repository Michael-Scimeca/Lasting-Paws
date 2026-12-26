import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";
import type { PhysicalDimensions } from "@/lib/dimensions";
import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";
import { calculateDeposit, type PaymentMethod, type PaymentPlan } from "@/lib/deposit";
import { withFileLock, writeFileAtomic } from "@/lib/fileLock";
import { cleanDate, cleanNumber, cleanOrderItem, cleanOrderItems, cleanText } from "@/lib/orderItems";
import { CONTACT_EMAIL } from "@/lib/site";
import type { StudioConfig } from "@/lib/studioConfig";
import { dataPath } from "@/lib/dataDir";

export const ORDERS_DIR = dataPath(".orders");
export const ADMIN_DIR = dataPath(".admin");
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
  workshopEmail: CONTACT_EMAIL,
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
    /** Gift-wrap paper the customer picked, by its shop name. */
    wrapPaper?: string;
    /** Which attached file is the photo they placed in this piece. */
    photoFileName?: string;
  };
  /** Font, symbol, wood and lettering for a piece that is not a frame. */
  studioConfig?: StudioConfig;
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
    /** Where the payment stood before, for reopening the order. */
    previousDepositStatus?: DepositPaymentStatus;
  };
  /** Version of the terms the customer accepted when ordering. */
  termsVersion?: string;

  // --- What the customer was charged, and what they told us ---
  discountAmount: number;
  discountLabel: string;
  /** Sales tax included in `total`. Undefined on orders from before it was. */
  taxAmount?: number;
  taxRate?: number;
  /** When each payment was recorded. Tax is reported in the month of payment. */
  depositPaidAt?: string;
  balancePaidAt?: string;
  isGift: boolean;
  giftRecipient: string;
  giftNote: string;
  /** Free-text notes and "what I have" ticks from the /order form. */
  customerNotes: string;
  have: string[];
  /** Names of the files the customer attached. Anything else in the folder
   *  was put there by the workshop. */
  customerFileNames: string[];
  proofApproval?: { at: string; ip: string; files: string[] };
  changeRequests: { at: string; message: string }[];
}

const WORKFLOW_STATUSES = new Set<string>([
  "new", "deposit_paid", "proof_sent", "approved", "engraving", "shipped", "ready_pickup",
  "completed", "cancelled",
]);
const DEPOSIT_STATUSES = new Set<string>([
  "deposit_pending", "deposit_paid", "balance_due", "paid_in_full", "partially_refunded",
  "fee_retained", "refunded", "disputed",
]);

/** The value if it is one of ours, otherwise undefined. */
export function asWorkflowStatus(v: unknown): OrderWorkflowStatus | undefined {
  return typeof v === "string" && WORKFLOW_STATUSES.has(v) ? (v as OrderWorkflowStatus) : undefined;
}
export function asDepositStatus(v: unknown): DepositPaymentStatus | undefined {
  return typeof v === "string" && DEPOSIT_STATUSES.has(v) ? (v as DepositPaymentStatus) : undefined;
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
  // Only a whole segment of dots walks up a folder. "Luna..final.png" is an
  // ordinary file name, and refusing it left files that could be neither
  // opened nor removed.
  return Boolean(seg) && seg !== "." && seg !== ".." && !/[/\\\0]/.test(seg);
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

/**
 * Saves the settings named in `patch` and leaves every other one alone.
 *
 * Read and written under a lock, because two tabs each saving "their" settings
 * would otherwise put back whatever the other had just changed.
 */
export async function saveAdminSettings(patch: Partial<AdminSettings>): Promise<AdminSettings> {
  return withFileLock(SETTINGS_FILE, async () => {
    const current = await getAdminSettings();
    const next: AdminSettings = { ...current, updatedAt: new Date().toISOString() };

    const ints: [keyof AdminSettings, number, number][] = [
      ["depositPercent", 0, 100],
      ["freeShippingThreshold", 0, 5000],
      ["standardShippingCost", 0, 500],
      ["expressShippingCost", 0, 500],
    ];
    const target = next as unknown as Record<string, unknown>;
    for (const [key, min, max] of ints) {
      if (patch[key] !== undefined) target[key] = clampInt(patch[key], min, max, current[key] as number);
    }
    for (const key of ["requireDeposit", "localPickupEnabled", "acceptingOrders", "announcementEnabled"] as const) {
      if (typeof patch[key] === "boolean") target[key] = patch[key];
    }
    for (const key of [
      "pickupLocation", "proofTurnaround", "productionTurnaround", "workshopEmail",
      "pauseMessage", "announcementText",
    ] as const) {
      if (typeof patch[key] === "string") target[key] = cleanText(patch[key], 600);
    }
    if (patch.strapThicknessMm !== undefined) {
      next.strapThicknessMm = cleanNumber(patch.strapThicknessMm, 0.5, 30) ?? current.strapThicknessMm;
    }
    if (patch.productOverrides && typeof patch.productOverrides === "object") {
      // Merged product by product, for the same reason as the settings.
      const merged = { ...current.productOverrides };
      for (const [slug, ov] of Object.entries(patch.productOverrides)) {
        if (!ov || typeof ov !== "object") {
          delete merged[slug];
          continue;
        }
        const price = cleanNumber(ov.priceOverride, 0, 100_000);
        const badge = cleanText(ov.badgeOverride, 60);
        merged[slug] = {
          enabled: ov.enabled !== false,
          ...(price !== undefined ? { priceOverride: Math.round(price * 100) / 100 } : {}),
          ...(badge ? { badgeOverride: badge } : {}),
        };
      }
      next.productOverrides = merged;
    }

    await fs.mkdir(ADMIN_DIR, { recursive: true });
    await writeFileAtomic(SETTINGS_FILE, JSON.stringify(next, null, 2));
    return next;
  });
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
    // One unreadable order must not take the other orders down with it.
    try {
      const rec = await readAdminOrder(folder);
      if (rec) orders.push(rec);
    } catch (err) {
      console.error(`[admin] could not read order ${folder}`, err);
    }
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
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;

  const items = cleanOrderItems(raw.items);
  const money = (v: unknown) => cleanNumber(v, 0, 1_000_000);
  const total = money(raw.total) ?? 0;
  const subtotal = money(raw.subtotal) ?? total;
  const shippingCost = money(raw.shippingCost) ?? 0;
  const paymentPlan: PaymentPlan = raw.paymentPlan === "full" ? "full" : "deposit";
  const paymentMethod: PaymentMethod =
    raw.paymentMethod === "apple_pay" ||
    raw.paymentMethod === "shop_pay" ||
    raw.paymentMethod === "paypal"
      ? raw.paymentMethod
      : "card";

  const depositPercent = cleanNumber(raw.depositPercent, 0, 100) ?? 50;
  const fallbackDeposit = calculateDeposit(total, paymentPlan, depositPercent / 100);
  const depositAmount = money(raw.depositAmount) ?? fallbackDeposit.amountDueToday;
  const balanceDue = money(raw.balanceDue) ?? Math.max(0, total - depositAmount);

  const reference = cleanText(raw.reference, 40) || folder;
  const customerName = cleanText(raw.customerName, 200) || "Unknown Customer";
  // Order folders are named for the day they arrived, which stands in when the
  // date inside is missing or unreadable.
  const receivedAt =
    cleanDate(raw.receivedAt) ??
    cleanDate(`${folder.slice(0, 10)}T12:00:00.000Z`) ??
    new Date(0).toISOString();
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

  const status = asWorkflowStatus(raw.status) ?? "new";
  const depositStatus = asDepositStatus(raw.depositStatus) ?? "deposit_pending";

  return {
    folder,
    reference,
    receivedAt,
    customerName,
    email: cleanText(raw.email, 254),
    phone: cleanText(raw.phone, 60),
    clinic: cleanText(raw.clinic, 200),
    fulfillment: raw.fulfillment === "pickup" ? "pickup" : "ship",
    shippingLabel: cleanText(raw.shippingLabel, 200),
    shippingCost,
    address: cleanText(raw.address, 300),
    city: cleanText(raw.city, 120),
    state: cleanText(raw.state, 60),
    zip: cleanText(raw.zip, 20),
    subtotal,
    total,
    paymentPlan,
    paymentMethod,
    depositPercent,
    depositAmount,
    balanceDue,
    status,
    depositStatus,
    trackingNumber: cleanText(raw.trackingNumber, 120),
    adminNotes: typeof raw.adminNotes === "string" ? raw.adminNotes : "",
    items,
    files,
    updatedAt: cleanDate(raw.updatedAt),
    clockStartedAt: cleanDate(raw.clockStartedAt),
    promisedShipBy: cleanDate(raw.promisedShipBy),
    shippedAt: cleanDate(raw.shippedAt),
    delayNotices: Array.isArray(raw.delayNotices)
      ? (raw.delayNotices as NonNullable<AdminOrderRecord["delayNotices"]>).filter(
          (n) => n && typeof n === "object" && cleanDate(n.sentAt) && cleanDate(n.newShipBy),
        )
      : undefined,
    cancellation: cleanCancellation(raw.cancellation),
    termsVersion: cleanText(raw.termsVersion, 80) || undefined,
    discountAmount: money(raw.discountAmount) ?? 0,
    discountLabel: cleanText(raw.discountLabel, 120),
    taxAmount: money(raw.taxAmount),
    taxRate: cleanNumber(raw.taxRate, 0, 100),
    depositPaidAt: cleanDate(raw.depositPaidAt),
    balancePaidAt: cleanDate(raw.balancePaidAt),
    isGift: raw.isGift === true,
    giftRecipient: cleanText(raw.giftRecipient, 200),
    giftNote: cleanText(raw.giftNote, 600),
    customerNotes: cleanText(raw.notes, 1000),
    have: Array.isArray(raw.have) ? raw.have.slice(0, 12).map((h) => cleanText(h, 60)).filter(Boolean) : [],
    customerFileNames: Array.isArray(raw.attachments)
      ? raw.attachments.filter((a): a is string => typeof a === "string")
      : [],
    proofApproval: cleanApproval(raw.proofApproval),
    changeRequests: Array.isArray(raw.changeRequests)
      ? raw.changeRequests.flatMap((c) => {
          const at = cleanDate((c as { at?: unknown } | null)?.at);
          const message = cleanText((c as { message?: unknown } | null)?.message, 2000);
          return at && message ? [{ at, message }] : [];
        })
      : [],
  };
}

function cleanApproval(v: unknown): AdminOrderRecord["proofApproval"] {
  const src = v as { at?: unknown; ip?: unknown; files?: unknown } | null;
  const at = src && typeof src === "object" ? cleanDate(src.at) : undefined;
  if (!at) return undefined;
  return {
    at,
    ip: cleanText(src!.ip, 64),
    files: Array.isArray(src!.files) ? src!.files.map((f) => cleanText(f, 200)).filter(Boolean) : [],
  };
}

export function cleanCancellation(v: unknown): AdminOrderRecord["cancellation"] {
  if (!v || typeof v !== "object" || Array.isArray(v)) return undefined;
  const c = v as Record<string, unknown>;
  const at = cleanDate(c.at);
  if (!at) return undefined;
  return {
    at,
    by: c.by === "customer" ? "customer" : "workshop",
    stage: cleanText(c.stage, 80),
    reason: cleanText(c.reason, 1000),
    refundAmount: cleanNumber(c.refundAmount, 0, 1_000_000) ?? 0,
    feeRetained: cleanNumber(c.feeRetained, 0, 1_000_000) ?? 0,
    taxRefunded: cleanNumber(c.taxRefunded, 0, 1_000_000) ?? 0,
    method: cleanText(c.method, 80),
    refundedAt: cleanDate(c.refundedAt),
    previousDepositStatus: asDepositStatus(c.previousDepositStatus),
  };
}

/** Everything one order's file depends on, held while it is read and written. */
export function withOrderLock<T>(folder: string, work: () => Promise<T>): Promise<T> {
  return withFileLock(path.join(ORDERS_DIR, folder), work);
}

/**
 * Changes one order's file and nothing else in it.
 *
 * `change` gets the file as it is now and returns the fields to replace, or
 * null to leave it alone. Reading and writing happen under one lock, so two
 * changes at once both survive.
 */
export async function patchOrderFile(
  folder: string,
  change: (raw: Record<string, unknown>, before: AdminOrderRecord | null) => Record<string, unknown> | null,
): Promise<AdminOrderRecord | null> {
  if (!isSafeSegment(folder)) return null;
  const file = path.join(ORDERS_DIR, folder, "order.json");
  return withOrderLock(folder, async () => {
    let raw: Record<string, unknown>;
    try {
      raw = JSON.parse(await fs.readFile(file, "utf8")) as Record<string, unknown>;
    } catch {
      return null;
    }
    const patch = change(raw, await readAdminOrder(folder));
    if (patch) {
      const next = { ...raw, ...patch, updatedAt: new Date().toISOString() };
      // null is how a caller says "remove this field".
      for (const [k, v] of Object.entries(next)) if (v === null || v === undefined) delete (next as Record<string, unknown>)[k];
      await writeFileAtomic(file, JSON.stringify(next, null, 2));
    }
    return readAdminOrder(folder);
  });
}

/**
 * Makes the folder for a new order, with a number nothing else is using.
 *
 * Four random digits collide sooner than they sound: at fifty orders the odds
 * are already one in eight. The number is checked against every order on disk,
 * and the folder is made without `recursive` so a second request that chose
 * the same number at the same moment fails here and picks again, rather than
 * writing over the first.
 */
export async function createOrderFolder(
  receivedAt: string,
): Promise<{ reference: string; folder: string; dir: string }> {
  await fs.mkdir(ORDERS_DIR, { recursive: true });
  const existing = await fs.readdir(ORDERS_DIR);
  const taken = new Set(existing.map((n) => n.slice(n.lastIndexOf("_") + 1)));
  for (let attempt = 0; attempt < 200; attempt += 1) {
    // Once four digits are crowded, more digits.
    const digits = attempt < 40 ? 4 : attempt < 120 ? 5 : 7;
    const n = crypto.randomInt(10 ** (digits - 1), 10 ** digits);
    const reference = `LP-${n}`;
    if (taken.has(reference)) continue;
    const folder = `${receivedAt.slice(0, 10)}_${reference}`;
    const dir = path.join(ORDERS_DIR, folder);
    try {
      await fs.mkdir(dir);
      return { reference, folder, dir };
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
    }
  }
  throw new Error("Could not find a free order number.");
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
    shippedAt: string | null;
    depositPaidAt: string | null;
    balancePaidAt: string | null;
    delayNotices: AdminOrderRecord["delayNotices"];
    cancellation: AdminOrderRecord["cancellation"] | null;
    /** Workshop adjustment to one item's build, or a revert to the customer's. */
    itemBuild: { index: number; frameConfig?: ModularFrameConfig; revert?: boolean };
  }>,
): Promise<AdminOrderRecord | null> {
  return patchOrderFile(folder, (raw) => {
    const { itemBuild, ...fields } = patch;
    const next: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fields)) if (v !== undefined) next[k] = v;

    /* The patch names one item and the rest of the array has to survive it. */
    if (itemBuild) {
      // Indexed the way the admin sees them, which leaves unreadable lines out.
      const items = (Array.isArray(raw.items) ? raw.items : []).filter(
        (it) => cleanOrderItem(it) !== null,
      ) as Record<string, unknown>[];
      const i = itemBuild.index;
      if (i >= 0 && i < items.length && items[i] && typeof items[i] === "object") {
        const item = { ...items[i] };
        if (itemBuild.revert) {
          if (item.frameConfigOriginal) {
            item.frameConfig = item.frameConfigOriginal;
            delete item.frameConfigOriginal;
            delete item.buildAdjustedAt;
          }
        } else if (itemBuild.frameConfig) {
          // Written once: the original is what the customer approved, not the
          // last thing the workshop saved.
          if (!item.frameConfigOriginal && item.frameConfig) {
            item.frameConfigOriginal = item.frameConfig;
          }
          item.frameConfig = itemBuild.frameConfig;
          item.buildAdjustedAt = new Date().toISOString();
        }
        items[i] = item;
        next.items = items;
      }
    }
    return Object.keys(next).length > 0 ? next : null;
  });
}

/** Is this the key given to the customer when they ordered? */
export function customerKeyMatches(stored: unknown, given: string | undefined): boolean {
  if (typeof stored !== "string" || stored.length < 20 || !given) return false;
  const a = Buffer.from(stored);
  const b = Buffer.from(given);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function newCustomerKey(): string {
  return crypto.randomBytes(24).toString("base64url");
}

/** The order with this reference, if there is one. */
export async function findOrderFolder(reference: string): Promise<string | null> {
  if (!/^[A-Za-z0-9-]{3,24}$/.test(reference)) return null;
  try {
    const names = await fs.readdir(ORDERS_DIR);
    const suffix = `_${reference.toUpperCase()}`;
    return names.find((n) => n.toUpperCase().endsWith(suffix)) ?? null;
  } catch {
    return null;
  }
}

/** The key in the customer's private link, made now if the order has none. */
export async function ensureCustomerKey(folder: string): Promise<string | null> {
  let key: string | null = null;
  await patchOrderFile(folder, (raw) => {
    if (typeof raw.customerKey === "string" && raw.customerKey.length >= 20) {
      key = raw.customerKey;
      return null;
    }
    key = newCustomerKey();
    return { customerKey: key };
  });
  return key;
}

/** An order's file as it is on disk, with the fields AdminOrderRecord leaves
 *  out. Never sent anywhere the order is. */
export async function readRawOrder(folder: string): Promise<Record<string, unknown> | null> {
  if (!isSafeSegment(folder)) return null;
  try {
    return JSON.parse(await fs.readFile(path.join(ORDERS_DIR, folder, "order.json"), "utf8"));
  } catch {
    return null;
  }
}

export async function readCustomerKey(folder: string): Promise<unknown> {
  return (await readRawOrder(folder))?.customerKey;
}

export async function deleteAdminOrder(folder: string): Promise<boolean> {
  if (!isSafeSegment(folder)) return false;
  const dir = path.join(ORDERS_DIR, folder);
  const resolved = path.resolve(dir);
  const baseResolved = path.resolve(ORDERS_DIR);
  if (!resolved.startsWith(baseResolved + path.sep)) return false;
  try {
    await withOrderLock(folder, () => fs.rm(resolved, { recursive: true, force: true }));
    return true;
  } catch {
    return false;
  }
}
