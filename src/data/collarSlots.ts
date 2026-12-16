import { INSERT_SPECS } from "@/lib/dimensions";

const MM_PER_IN = 25.4;

/**
 * Clearance cut around the strap, per side. Matches POCKET_CLEARANCE_MM in
 * furVials.ts: a slot cut to the exact strap is a slot the strap will not go
 * through, and the two should be wrong in the same direction if either is.
 */
export const SLOT_CLEARANCE_MM = 1.5;

/**
 * Fallback strap thickness, mm, for a caller with no measurement to hand.
 *
 * The real figure lives in the workshop settings (AdminSettings.strapThicknessMm)
 * where it can be measured and corrected without a deploy. This is only what is
 * used when nothing was passed — a flat leather collar with a little room.
 *
 * It is the one number in the slot that cannot be derived from the order, so a
 * slot cut from this default should still be tried on scrap with a real collar
 * before it goes near a customer's blank.
 */
export const STRAP_THICKNESS_MM = 4;

export interface CollarSlots {
  /** Slot width — across the strap's thickness. */
  wMm: number;
  /** Slot height — along the strap's width, the dimension it threads through. */
  hMm: number;
  /** Centre-to-centre distance between the two slots. */
  spanMm: number;
}

/**
 * The pair of slots a collar threads through.
 *
 * Two, not one. The strap passes down through the left slot, behind the board
 * and back up through the right, so it lies flat against the face and is held
 * without adhesive or hardware — which is what the builder draws and what the
 * product named "slotted collar vial frame" is named for.
 *
 * Span is clamped to the board's interior, because the file's own rule is that
 * nothing is cut within 10 mm of an edge. A 7-inch strap on a narrow blank
 * would otherwise put a slot 9.6 mm from the edge, leaving a wall thin enough
 * to break out when the strap is pulled tight. Clamping gathers the strap
 * slightly rather than cutting a board that will not survive being worn.
 */
export function collarSlotsMm(
  boardWidthMm: number,
  strap: { widthIn: number; heightIn: number } = INSERT_SPECS.collarStrap,
  thicknessMm: number = STRAP_THICKNESS_MM
): CollarSlots {
  const wMm = Math.round((thicknessMm + SLOT_CLEARANCE_MM) * 10) / 10;
  const hMm = Math.round((strap.heightIn * MM_PER_IN + SLOT_CLEARANCE_MM * 2) * 10) / 10;
  const wanted = strap.widthIn * MM_PER_IN;
  /** Outer edge of each slot stays 10 mm clear of the board edge. */
  const maxSpan = boardWidthMm - 20 - wMm;
  return { wMm, hMm, spanMm: Math.round(Math.min(wanted, maxSpan) * 10) / 10 };
}
