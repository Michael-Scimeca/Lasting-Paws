/**
 * Reads the paw print's size out of whatever a customer typed.
 *
 * The box is free text, so the same print arrives as "3.75 inch", "3 3/4 in",
 * "3¾″", "95 mm" or "9.5 cm", often next to a second measurement for the
 * collar. A recess is cut from the answer, so a number that is not clearly the
 * print is left alone rather than guessed at.
 */

const VULGAR: Record<string, number> = {
  "¼": 1 / 4, "½": 1 / 2, "¾": 3 / 4, "⅓": 1 / 3, "⅔": 2 / 3,
  "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8,
};

/** What a real clay print measures. A collar is narrower, a frame wider. */
const MIN_MM = 25;
const MAX_MM = 200;

const NUMBER = String.raw`(\d+(?:\.\d+)?|\.\d+)?\s*(?:([¼½¾⅓⅔⅛⅜⅝⅞])|(?:[-\s]\s*)?(\d+)\s*\/\s*(\d+))?`;
const UNIT = String.raw`(millimet(?:er|re)s?|mm|centimet(?:er|re)s?|cm|inch(?:es)?|in\b\.?|["″”])`;
const MEASURE = new RegExp(`${NUMBER}\\s*-?\\s*${UNIT}`, "gi");

const PRINT_WORDS = /paw|print|clay|disc|disk|impression|mould|mold|cast/i;
const OTHER_WORDS = /collar|strap|leather|vial|fur|hair|lock|tag|photo|neck|frame/i;

interface Found {
  mm: number;
  clause: string;
}

function measurements(text: string): Found[] {
  const found: Found[] = [];
  // Read clause by clause, so "collar 1 in wide, print 3.5 in" keeps each
  // number with the thing it measures.
  for (const clause of text.split(/[,;+&\n]|\band\b|\bwith\b/i)) {
    for (const m of clause.matchAll(MEASURE)) {
      const [, whole, vulgar, top, bottom, unit] = m;
      if (whole === undefined && !vulgar && !top) continue;
      let value = whole ? Number(whole) : 0;
      if (vulgar) value += VULGAR[vulgar];
      if (top && Number(bottom) > 0) value += Number(top) / Number(bottom);
      const u = unit.toLowerCase();
      const mm = u.startsWith("mm") || u.startsWith("milli")
        ? value
        : u.startsWith("c")
          ? value * 10
          : value * 25.4;
      if (mm >= MIN_MM && mm <= MAX_MM) found.push({ mm, clause });
    }
  }
  return found;
}

/** The print's diameter in millimetres, or null when the text doesn't say. */
export function parsePrintSizeMm(text?: string): number | null {
  if (!text?.trim()) return null;
  const found = measurements(text);
  const pick =
    found.find((f) => PRINT_WORDS.test(f.clause) && !OTHER_WORDS.test(f.clause)) ??
    found.find((f) => PRINT_WORDS.test(f.clause)) ??
    found.find((f) => !OTHER_WORDS.test(f.clause));
  if (pick) {
    // "3.5 x 3.75 in" is one print measured two ways, and the recess has to
    // take the longer side.
    const widest = Math.max(...found.filter((f) => f.clause === pick.clause).map((f) => f.mm));
    return Math.round(widest * 10) / 10;
  }

  // A bare number with no unit at all: small ones are inches, large ones mm.
  if (found.length === 0) {
    const bare = /^\s*(\d+(?:\.\d+)?)\s*$/.exec(text);
    if (bare) {
      const n = Number(bare[1]);
      const mm = n < 10 ? n * 25.4 : n;
      if (mm >= MIN_MM && mm <= MAX_MM) return Math.round(mm * 10) / 10;
    }
  }
  return null;
}
