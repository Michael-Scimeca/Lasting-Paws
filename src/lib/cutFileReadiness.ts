/**
 * Does the file about to be cut contain everything the piece is made of?
 *
 * Every recess in a cut file is conditional: the clay disc appears only if a
 * diameter was entered, the vial pocket only if a size came through on the
 * order, the collar slots only if the piece carries a collar. Each condition
 * is sensible on its own, and together they mean a file can be short of a
 * whole feature and look completely normal — an empty field reads as "this
 * piece has no disc", not as "nobody filled this in".
 *
 * That is not a theoretical failure. Pieces have been sold with a collar
 * since the beginning and the slots were never cut at all, and the clay
 * diameter sitting blank on an order that includes a clay print produces a
 * board with nowhere to seat it. Both come off the laser looking finished.
 *
 * So the check runs the other way round: start from what the order says the
 * piece is, and report anything the file will not cut. It warns rather than
 * blocks, because the operator is allowed to know better than the order —
 * cutting a blank deliberately, say — but nothing is left to be noticed.
 */

export interface PieceFeatures {
  clay?: boolean;
  vial?: boolean;
  photo?: boolean;
  collar?: boolean;
}

export interface ReadinessIssue {
  /** What the finished piece has that the file does not cut. */
  what: string;
  /** What to do about it, in the operator's terms. */
  fix: string;
}

export interface Readiness {
  ok: boolean;
  issues: ReadinessIssue[];
  /** The blank being exported differs from the one the order was placed for. */
  blankNote?: string;
}

export function cutFileReadiness(
  piece: PieceFeatures | undefined,
  params: URLSearchParams,
  exportBlank?: { widthMm: number; heightMm: number },
  orderBlank?: { widthMm: number; heightMm: number }
): Readiness {
  const issues: ReadinessIssue[] = [];
  if (piece?.clay && !params.get("disc")) {
    issues.push({
      what: "Clay paw recess",
      fix: "Set Clay disc ø mm — blank means no recess is cut.",
    });
  }
  if (piece?.vial && !params.get("vial")) {
    issues.push({
      what: "Fur vial pocket",
      fix: "The order carries no vial size, so no pocket is cut. Check the vial on the order.",
    });
  }
  if (piece?.photo && !params.get("photo")) {
    issues.push({
      what: "Photo aperture",
      fix: "The order carries no aperture size, so no window is cut.",
    });
  }
  if (piece?.collar && !params.get("collar")) {
    issues.push({
      what: "Collar slots",
      fix: "The strap has nowhere to thread. Re-open this panel so the slots are measured for the chosen blank.",
    });
  }

  let blankNote: string | undefined;
  if (
    exportBlank &&
    orderBlank &&
    (Math.abs(exportBlank.widthMm - orderBlank.widthMm) > 1 ||
      Math.abs(exportBlank.heightMm - orderBlank.heightMm) > 1)
  ) {
    blankNote =
      `Exporting ${exportBlank.widthMm} × ${exportBlank.heightMm} mm, ` +
      `but the order was placed for ${orderBlank.widthMm} × ${orderBlank.heightMm} mm.`;
  }

  return { ok: issues.length === 0, issues, blankNote };
}
