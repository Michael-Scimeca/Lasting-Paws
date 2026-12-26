import {
  customerKeyMatches,
  findOrderFolder,
  readAdminOrder,
  readCustomerKey,
  type AdminOrderFile,
  type AdminOrderRecord,
} from "@/lib/admin/store";
import { isAdmin } from "@/lib/admin/auth";
import { engravedWords } from "@/lib/engravedWords";
import type { Order, OrderStage, OrderUploadedFile } from "./types";

/**
 * A customer's own order, opened with the key from their private link.
 *
 * The order number is not a secret (it is four digits, and printed on emails),
 * so it never opens anything by itself. The workshop can look at the page
 * without the key while signed in to the admin.
 */
export interface OrderAccess {
  folder: string;
  record: AdminOrderRecord;
  /** The key given, when it was right. Absent for the workshop. */
  key?: string;
}

export async function openOrder(
  reference: string,
  key: string | undefined,
): Promise<OrderAccess | null> {
  const folder = await findOrderFolder(reference);
  if (!folder) return null;
  const byKey = customerKeyMatches(await readCustomerKey(folder), key);
  if (!byKey && !(await isAdmin())) return null;
  const record = await readAdminOrder(folder);
  return record ? { folder, record, key: byKey ? key : undefined } : null;
}

const PROOF_SENT = new Set<AdminOrderRecord["status"]>([
  "proof_sent", "approved", "engraving", "ready_pickup", "shipped", "completed",
]);

/**
 * The customer's own photos, by the names saved with the order. Orders from
 * before names were kept go by time: what arrived with the order is theirs.
 */
function sentByCustomer(record: AdminOrderRecord, file: AdminOrderFile): boolean {
  if (record.customerFileNames.length > 0) return record.customerFileNames.includes(file.name);
  return Math.abs(Date.parse(file.modifiedAt) - Date.parse(record.receivedAt)) < 5 * 60 * 1000;
}

/** Files this customer may open. The workshop's stay private until a proof
 *  has gone out, because until then they may be working copies. */
export function visibleFiles(record: AdminOrderRecord): {
  theirs: AdminOrderFile[];
  proofs: AdminOrderFile[];
} {
  const theirs = record.files.filter((f) => sentByCustomer(record, f));
  const proofs = PROOF_SENT.has(record.status)
    ? record.files
        .filter((f) => !sentByCustomer(record, f) && (f.isPdf || (f.isImage && !/\.svg$/i.test(f.name))))
        .sort((a, b) => Date.parse(b.modifiedAt) - Date.parse(a.modifiedAt))
    : [];
  return { theirs, proofs };
}

/** Can this order still be approved or changed by the customer? */
export function awaitingApproval(record: AdminOrderRecord): boolean {
  return record.status === "proof_sent";
}

function stageOf(record: AdminOrderRecord): OrderStage {
  switch (record.status) {
    case "deposit_paid":
      return "proof_in_progress";
    case "proof_sent":
      return "proof_ready";
    case "approved":
      return "approved";
    case "engraving":
      return "engraving";
    case "shipped":
    case "ready_pickup":
      return "shipped";
    case "completed":
      return "delivered";
    default:
      return "received";
  }
}

export function toCustomerOrder({ record, key }: OrderAccess): Order {
  const first = record.items[0];
  const link = (f: AdminOrderFile): OrderUploadedFile => ({
    name: f.name,
    isImage: f.isImage && !/\.(heic|heif|svg)$/i.test(f.name),
    url:
      `/api/orders/${encodeURIComponent(record.reference)}/files/${encodeURIComponent(f.name)}` +
      (key ? `?key=${encodeURIComponent(key)}` : ""),
  });
  const { theirs, proofs } = visibleFiles(record);
  const pickup = record.fulfillment === "pickup";

  return {
    id: record.reference,
    reference: record.reference,
    placedAt: record.receivedAt,
    item: first
      ? `${first.productName}${first.variantLabel ? ` — ${first.variantLabel}` : ""}` +
        (record.items.length > 1 ? ` + ${record.items.length - 1} more` : "")
      : "Custom keepsake",
    priceCents: Math.round(record.total * 100),
    stage: stageOf(record),
    stageNote:
      record.status === "cancelled"
        ? "Cancelled"
        : record.status === "ready_pickup"
          ? "Ready for pickup"
          : pickup && record.status === "completed"
            ? "Picked up"
            : undefined,
    cancelled: record.status === "cancelled",
    pet: {
      id: record.reference,
      name: first?.personalization?.petName?.trim() || record.reference,
      dates: first?.personalization?.dates?.trim() || "",
    },
    productImage: first?.image,
    inscriptions: record.items
      .map((it) => {
        const w = engravedWords(it);
        return { item: it.productName, lines: [w.name, w.dates, w.note].filter(Boolean) };
      })
      .filter((i) => i.lines.length > 0),
    proof: PROOF_SENT.has(record.status)
      ? { files: proofs.map(link), sentAt: proofs[0]?.modifiedAt ?? record.updatedAt ?? record.receivedAt }
      : undefined,
    approvedAt: record.proofApproval?.at,
    changeRequests: record.changeRequests,
    shippingAddress: pickup
      ? undefined
      : [record.address, record.city, record.state, record.zip].filter(Boolean).join(", "),
    trackingUrl: record.trackingNumber
      ? `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(record.trackingNumber)}`
      : undefined,
    uploadedFiles: theirs.map(link),
  };
}
