/**
 * Pieces someone saved to come back to. People read this site at 2am, days
 * after losing a dog, and are rarely ready to buy in that sitting — a saved
 * piece is kinder than a cart that expects a decision.
 */
const KEY = "lp.savedPieces";

export interface SavedPiece {
  slug: string;
  name: string;
  image: string;
  savedAt: string;
}

export function readSavedPieces(): SavedPiece[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedPiece[]) : [];
  } catch {
    return [];
  }
}

function write(list: SavedPiece[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent("lp:saved-pieces"));
  } catch {
    /* private browsing */
  }
}

export function togglePiece(piece: Omit<SavedPiece, "savedAt">): boolean {
  const list = readSavedPieces();
  const existing = list.findIndex((p) => p.slug === piece.slug);
  if (existing >= 0) {
    list.splice(existing, 1);
    write(list);
    return false;
  }
  list.unshift({ ...piece, savedAt: new Date().toISOString() });
  write(list.slice(0, 24));
  return true;
}

export function removePiece(slug: string) {
  write(readSavedPieces().filter((p) => p.slug !== slug));
}

export function isSaved(slug: string): boolean {
  return readSavedPieces().some((p) => p.slug === slug);
}
