import type { AdminOrderFile, AdminOrderRecord } from "@/lib/admin/store";

/**
 * The customer's own photos, by the names saved with the order. Orders from
 * before names were kept go by time: what arrived with the order is theirs.
 */
export function sentByCustomer(record: AdminOrderRecord, file: AdminOrderFile): boolean {
  if (record.customerFileNames.length > 0) return record.customerFileNames.includes(file.name);
  return Math.abs(Date.parse(file.modifiedAt) - Date.parse(record.receivedAt)) < 5 * 60 * 1000;
}
