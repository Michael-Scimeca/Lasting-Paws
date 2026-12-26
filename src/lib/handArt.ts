/**
 * Pictures the workshop burns by hand from an image: the pet's photo, or a
 * scan of the ink paw print. Their sizes live here because the preview, the
 * photo preparation and the cut file's notes all have to agree on them.
 */

export type EngravedPhotoShape = "circle" | "oval" | "square" | "rounded" | "arch";

/** Shapes a photo can be engraved in. Frame-only styles fall back to these. */
export function engravedShapeFor(style: string): EngravedPhotoShape {
  switch (style) {
    case "circle":
    case "oval":
    case "square":
    case "rounded":
    case "arch":
      return style;
    case "scalloped":
      return "rounded";
    default:
      return "square";
  }
}

/** Width over height. */
export const PHOTO_SHAPE_ASPECT: Record<EngravedPhotoShape, number> = {
  circle: 1,
  oval: 487 / 640,
  square: 1,
  rounded: 1,
  arch: 452 / 640,
};

/** Long side of an engraved photo: 2.6 in, the same as the preview draws. */
export const ENGRAVED_PHOTO_MM = 66;

/** The engraved ink paw print: 3.2 in, the same as the preview draws. */
export const INK_PAW_MM = 81;

export function engravedPhotoSizeMm(frameStyle: string): { w: number; h: number } {
  const a = PHOTO_SHAPE_ASPECT[engravedShapeFor(frameStyle)];
  return a >= 1
    ? { w: ENGRAVED_PHOTO_MM, h: ENGRAVED_PHOTO_MM / a }
    : { w: ENGRAVED_PHOTO_MM * a, h: ENGRAVED_PHOTO_MM };
}
