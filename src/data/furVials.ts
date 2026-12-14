/**
 * Cork-stopper glass vials, in the sizes they are actually sold in.
 *
 * Mini cork vials are not made to arbitrary dimensions — wholesalers stock a
 * fixed ladder, and the same diameter-by-height pairs recur across sellers
 * (11x18, 11x22, 14x30, 16x35, 16x45, 22x35, 22x50, 22x60 mm). Offering a
 * size outside that ladder would mean promising a frame recess for a bottle
 * that cannot be bought to fill it.
 *
 * Dimensions are the glass body: diameter x height, excluding the cork, which
 * stands a few millimetres proud and is what the customer grips.
 *
 * `pocketClearanceMm` is the margin cut around the glass. A pocket cut to the
 * exact diameter will not accept the bottle: glass vials of this class vary by
 * a few tenths between units, and a recess in wood has no give.
 */

export interface FurVialSize {
  id: string;
  /** Nominal capacity as sellers list it. */
  label: string;
  diameterMm: number;
  heightMm: number;
  /** What this size is actually good for, in the customer's terms. */
  note: string;
}

export const POCKET_CLEARANCE_MM = 1.5;

export const FUR_VIAL_SIZES: FurVialSize[] = [
  {
    id: "v-1ml",
    label: "1 ml · 11 × 22 mm",
    diameterMm: 11,
    heightMm: 22,
    note: "Smallest stocked — a few strands, barely there on the board",
  },
  {
    id: "v-2ml",
    label: "2 ml · 14 × 30 mm",
    diameterMm: 14,
    heightMm: 30,
    note: "A small curl of fur. Reads clearly without dominating",
  },
  {
    id: "v-3ml",
    label: "3 ml · 16 × 35 mm",
    diameterMm: 16,
    heightMm: 35,
    note: "Our default — a proper lock of fur, balanced against the paw",
  },
  {
    id: "v-5ml",
    label: "5 ml · 16 × 45 mm",
    diameterMm: 16,
    heightMm: 45,
    note: "Taller and slimmer. Good for long coats",
  },
  {
    id: "v-6ml",
    label: "6 ml · 22 × 35 mm",
    diameterMm: 22,
    heightMm: 35,
    note: "Wide and squat — the fur shows as a mass rather than a curl",
  },
  {
    id: "v-10ml",
    label: "10 ml · 22 × 50 mm",
    diameterMm: 22,
    heightMm: 50,
    note: "Largest that fits the standard pocket. A generous keepsake",
  },
];

/**
 * 5 ml, not the 3 ml this started on.
 *
 * At true scale a 3 ml bottle is 7.9% of an 8" frame's width standing next to
 * a 95 mm paw, and it reads as a detail rather than as one of the things the
 * piece is for. 5 ml is 29% taller at the same 16 mm diameter, so it gains
 * presence without touching the wall between its pocket and the paw, and it
 * takes a longer lock, which suits long-coated dogs.
 */
export const DEFAULT_FUR_VIAL_ID = "v-5ml";

export function getFurVial(id: string | undefined): FurVialSize {
  return FUR_VIAL_SIZES.find((v) => v.id === id) ?? FUR_VIAL_SIZES[2];
}

/** The recess the workshop cuts for a given vial. */
export function vialPocketMm(v: FurVialSize) {
  return {
    widthMm: Math.round((v.diameterMm + POCKET_CLEARANCE_MM) * 10) / 10,
    heightMm: Math.round((v.heightMm + POCKET_CLEARANCE_MM) * 10) / 10,
  };
}

/**
 * Does this vial fit the pocket area a given board allows?
 *
 * The usable recess is bounded by the board's own inner area; a 22 x 60 vial
 * will not go into a frame whose photo row is 56 mm tall, so the option has to
 * be withheld rather than offered and then failed at the bench.
 */
export function vialFits(v: FurVialSize, maxPocketHeightMm: number): boolean {
  return vialPocketMm(v).heightMm <= maxPocketHeightMm;
}

/**
 * Would this bottle leave enough wood beside the paw?
 *
 * A wider bottle eats the wall on both sides of its pocket, so every extra
 * millimetre of pocket width costs half a millimetre of wall. Rather than
 * hard-code which sizes are too wide — that depends on the piece — the caller
 * measures the wall one real arrangement actually has, and this works out
 * what the other sizes would leave.
 *
 * Without it the picker offered two sizes that turned the arrangement red the
 * instant they were chosen, which is a menu with poisoned items on it.
 */
export function vialWallWouldBe(
  v: FurVialSize,
  measured: { wallMm: number; pocketWidthMm: number }
): number {
  return measured.wallMm - (vialPocketMm(v).widthMm - measured.pocketWidthMm) / 2;
}
