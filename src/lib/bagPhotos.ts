/**
 * Photos placed in a piece, kept from the builder to checkout.
 *
 * The bag lives in localStorage, which is text and holds a few megabytes in
 * all, so a phone photo cannot travel in it. IndexedDB holds files. Browser
 * only, and every call can fail quietly (private windows switch it off), which
 * is why checkout says plainly when a photo did not come along.
 */
const DB = "lp_bag";
const STORE = "photos";

export interface BagPhoto {
  id: string;
  /** File name as it will be sent, unique within the bag. */
  name: string;
}

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function run<T>(mode: IDBTransactionMode, work: (s: IDBObjectStore) => IDBRequest): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const req = work(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(req.result as T);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

const EXTENSION: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

/** Keeps a photo and says what to call it, or null when it could not be kept. */
export async function keepBagPhoto(blob: Blob, originalName: string): Promise<BagPhoto | null> {
  try {
    const id = crypto.randomUUID();
    const stem = originalName.replace(/\.[^.]*$/, "").trim().slice(0, 60) || "photo";
    const ext = EXTENSION[blob.type] ?? /\.[a-z0-9]{2,5}$/i.exec(originalName)?.[0] ?? ".jpg";
    // Two pieces can each hold an "IMG_0001.jpg".
    const name = `${stem} ${id.slice(0, 6)}${ext}`;
    await run("readwrite", (s) => s.put(blob, id));
    return { id, name };
  } catch {
    return null;
  }
}

export async function loadBagPhoto(photo: BagPhoto): Promise<File | null> {
  try {
    const blob = await run<Blob | undefined>("readonly", (s) => s.get(photo.id));
    return blob ? new File([blob], photo.name, { type: blob.type }) : null;
  } catch {
    return null;
  }
}

/** Drops every photo no longer in the bag. */
export async function pruneBagPhotos(keepIds: string[]): Promise<void> {
  try {
    const keys = await run<IDBValidKey[]>("readonly", (s) => s.getAllKeys());
    for (const k of keys) if (!keepIds.includes(String(k))) await run("readwrite", (s) => s.delete(k));
  } catch {
    // Nothing kept, or nothing reachable. Either way there is nothing to drop.
  }
}
