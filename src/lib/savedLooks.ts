/**
 * Looks the customer has saved while configuring a piece.
 *
 * Kept in `sessionStorage`, not `localStorage`, on purpose: the brief is "as
 * long as the session is open". A memorial is often configured once, in one
 * sitting, frequently on a shared or borrowed machine — leaving someone else's
 * pet's name and photo arrangement in a browser a week later would be the wrong
 * kind of memorable. Closing the tab clears them.
 *
 * Saves are scoped per product, because a look composed for a 8x10 case means
 * nothing on a keychain, and the elements a product carries differ.
 */

const KEY_PREFIX = "lp_saved_looks_v1:";
const MAX_LOOKS = 8;

export interface SavedLook<T = unknown> {
  id: string;
  label: string;
  savedAt: number;
  config: T;
  /** The board it was composed on, so it can be fitted to another size. */
  boardMm?: { w: number; h: number };
}

function keyFor(productSlug: string): string {
  return `${KEY_PREFIX}${productSlug}`;
}

/** sessionStorage throws in private modes and is absent during SSR. */
function safeRead(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWrite(key: string, value: string): boolean {
  try {
    if (typeof window === "undefined") return false;
    window.sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readLooks<T>(productSlug: string): SavedLook<T>[] {
  const raw = safeRead(keyFor(productSlug));
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is SavedLook<T> =>
        !!l && typeof l.id === "string" && typeof l.label === "string" && "config" in l
    );
  } catch {
    // A corrupt entry should cost the customer nothing; treat it as none.
    return [];
  }
}

/**
 * Save the current configuration, newest first.
 *
 * An identical configuration is moved to the front rather than duplicated —
 * saving the same look twice should not fill the list with the same thing.
 */
export function saveLook<T>(
  productSlug: string,
  label: string,
  config: T,
  boardMm?: { w: number; h: number }
): SavedLook<T>[] {
  const existing = readLooks<T>(productSlug);
  const fingerprint = JSON.stringify(config);
  const board = JSON.stringify(boardMm);
  const deduped = existing.filter(
    (l) => JSON.stringify(l.config) !== fingerprint || JSON.stringify(l.boardMm) !== board
  );
  const next: SavedLook<T>[] = [
    {
      id: `look-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      label,
      savedAt: Date.now(),
      config,
      boardMm,
    },
    ...deduped,
  ].slice(0, MAX_LOOKS);
  safeWrite(keyFor(productSlug), JSON.stringify(next));
  return next;
}

export function deleteLook<T>(productSlug: string, id: string): SavedLook<T>[] {
  const next = readLooks<T>(productSlug).filter((l) => l.id !== id);
  safeWrite(keyFor(productSlug), JSON.stringify(next));
  return next;
}

/** "2 minutes ago", for a list where everything was saved in one sitting. */
export function savedAgo(savedAt: number, now = Date.now()): string {
  const secs = Math.max(0, Math.round((now - savedAt) / 1000));
  if (secs < 45) return "just now";
  const mins = Math.round(secs / 60);
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  return `${hours} hr ago`;
}
