/**
 * The customer's note, cleaned of things that were never meant to be burned.
 *
 * The build used to be appended to the customer's quote as
 * "[Frame layout: American Walnut frame / … · Engraving (Garamond · Dog Paw)]",
 * because that was the only channel to the workshop at the time. The checkout
 * no longer does this — the arrangement travels as frameConfig and the build
 * sheet reads it there — but the fix only stops NEW orders carrying it.
 *
 * Orders placed before it are still on disk with the string inside
 * engravingNote, and engravingNote is burn text: the admin passes it to the cut
 * file as the second lettering line. Replay one of those orders today and the
 * laser is handed the frame specification to engrave onto the plaque. On an
 * 8x10 the combined line measured 214.5mm on a 203mm blank, so it also ran off
 * the board.
 *
 * So the strip lives here, at the point the note becomes something to burn,
 * rather than in a migration over .orders. The stored order is the record of
 * what was actually ordered and is left alone; what changes is that a machine
 * instruction can no longer be mistaken for the customer's words.
 *
 * Deliberately narrow. It matches the one generated wrapper and nothing else:
 * a customer who writes square brackets, or the word "layout", keeps every
 * character. Silently rewriting a memorial inscription is a worse failure than
 * the one this prevents.
 */
const LEGACY_BUILD_SUMMARY = /\[Frame layout:[^\]]*\]/g;

export function engravableNote(note: string | undefined | null): string {
  if (!note) return "";
  return note.replace(LEGACY_BUILD_SUMMARY, "").replace(/\s{2,}/g, " ").trim();
}

/** True when the note carried a build summary that will not be engraved. */
export function hadLegacyBuildSummary(note: string | undefined | null): boolean {
  if (!note) return false;
  LEGACY_BUILD_SUMMARY.lastIndex = 0;
  return /\[Frame layout:[^\]]*\]/.test(note);
}
