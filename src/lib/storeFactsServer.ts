import { getAdminSettings } from "@/lib/admin/store";
import { toPublicSettings } from "@/lib/publicSettings";
import { storeFacts, type StoreFacts } from "@/lib/storeFacts";

/** The store facts as they stand now, for pages built on the server. */
export async function currentStoreFacts(): Promise<StoreFacts> {
  return storeFacts(toPublicSettings(await getAdminSettings()));
}
