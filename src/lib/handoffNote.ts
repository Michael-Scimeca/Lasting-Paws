import { CUT_LAYERS } from "./cutLayers";
import type { PieceFeatures } from "./cutFileReadiness";

/**
 * The note that travels with a cut file sent to someone else's laser.
 *
 * Everything a cut file cannot say about itself. The geometry is in the SVG;
 * what is not in the SVG is every setting that decides whether the piece comes
 * out at all — speed, power, passes, and the kerf of the beam doing the
 * cutting. Sent without them a file looks complete and self-explanatory, which
 * is the problem: the person receiving it has no way to know the recesses were
 * drawn for a different beam, or which colour meant cut.
 *
 * The layer colours are read from CUT_LAYERS rather than written out here, so
 * the note cannot drift from the file it describes.
 */
export function buildHandoffNote(opts: {
  reference: string;
  widthMm: number;
  heightMm: number;
  /** Kerf baked into the exported geometry, mm. 0 means true size. */
  kerfMm: number;
  piece?: PieceFeatures;
  materialNote?: string;
  /** What the file could not hold, in its own words. */
  notInFile?: string[];
}): string {
  const { reference, widthMm, heightMm, kerfMm, piece, materialNote, notInFile = [] } = opts;
  /* One decimal: 203 mm is an 8 inch blank, and "7.99" reads as a
   * different size rather than as the same one measured pedantically. */
  const inches = (mm: number) => (Math.round((mm / 25.4) * 10) / 10).toFixed(1);

  const recesses: string[] = [];
  if (piece?.clay) recesses.push("the clay paw recess");
  if (piece?.vial) recesses.push("the fur vial pocket");
  if (piece?.photo) recesses.push("the photo aperture");
  if (piece?.collar) recesses.push("the collar slots");
  const recessList =
    recesses.length === 0
      ? "any recess"
      : recesses.length === 1
        ? recesses[0]
        : `${recesses.slice(0, -1).join(", ")} and ${recesses[recesses.length - 1]}`;

  const kerfPara =
    kerfMm > 0
      ? `IMPORTANT - this file already has ${kerfMm} mm of kerf taken out of the\n` +
        `recesses, for the beam it was exported for. If your beam is wider or\n` +
        `narrower, re-export it with kerf set to 0 and compensate for your own,\n` +
        `or the recesses will not fit what goes in them.`
      : `No kerf compensation is applied - every shape is drawn at its true\n` +
        `size. Take half your own kerf out of the INSIDE of each recess:\n\n` +
        `  ${recessList}\n\n` +
        `so each finishes at the drawn size rather than a kerf wider. Leave the\n` +
        `blank's outline on its true line: it is the reference edge the frame is\n` +
        `built to.`;

  const collarPara = piece?.collar
    ? `\nThe two small slots at the foot are collar slots. The strap threads down\n` +
      `through one, behind the board, and back up through the other, so both must\n` +
      `go clean through. Please cut one on scrap and pass the actual collar\n` +
      `through it before you cut the real blank - the slot width was set from a\n` +
      `nominal strap thickness and has not been checked against a real one.\n`
    : "";

  return `CUT FILE - ${reference}
${"=".repeat(Math.min(60, 11 + reference.length))}

WHAT THIS IS
An SVG of the geometry only. Import it at 1:1 - do not scale it. The units
are real millimetres, and the text is already converted to outlines, so you
do not need any of my fonts.

Blank: ${widthMm} x ${heightMm} mm (${inches(widthMm)} x ${inches(heightMm)} in).
${materialNote ? `Material: ${materialNote}\n` : ""}${
    notInFile.length > 0 ? `\nNOT IN THIS FILE\n${notInFile.map((n) => `  - ${n}`).join("\n")}\n` : ""
  }
LAYERS
  ${CUT_LAYERS.engrave}   engrave - filled areas, burned into the face
  ${CUT_LAYERS.cut}   cut - through the blank
  ${CUT_LAYERS.score}   score - shallow surface line, not through
  ${CUT_LAYERS.applique}   applique - cut from separate 1/8 in stock, glued on

Map those four colours to your own layers. Nothing else in the file carries
meaning - the colours ARE the operation.

ORDER OF OPERATIONS
Engrave and score first, cut last. Once the blank is cut free it can shift,
and anything burned after that lands in the wrong place. If there is applique,
it is cut from a separate sheet - do not run it on the blank.

KERF
${kerfPara}
${collarPara}
SETTINGS
None. The file carries geometry and nothing else - no speed, power or passes.
Those are yours, for your machine and your stock. Test on scrap first.

If anything in the file looks wrong, say so before cutting rather than
working around it. The proof image sent with this shows how the finished
piece should read.
`;
}
