/**
 * The pet's photo, framed or engraved, and the engraved ink paw print.
 *
 * Their sizes live here because the preview, the photo preparation, the cut
 * file and its notes all have to agree on them.
 */

import type { PhotoFrameStyle } from "@/components/ModularFrameBuilder";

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

/** Long side of the photo, framed or engraved: 2.6 in. */
const PHOTO_MM = 66;

/** The engraved ink paw print: 3.2 in. */
const INK_PAW_MM = 81;

/**
 * On a short board both shrink, so the picture, the paw and the lettering
 * still share it. A 5 in tall easel would otherwise have room for one of them.
 */
const SHARE_OF_BOARD_HEIGHT = 0.42;

const fitted = (fullMm: number, boardHeightMm: number) =>
  Math.min(fullMm, Math.round(boardHeightMm * SHARE_OF_BOARD_HEIGHT));

export const photoLongSideMm = (boardHeightMm: number) => fitted(PHOTO_MM, boardHeightMm);
export const inkPawMm = (boardHeightMm: number) => fitted(INK_PAW_MM, boardHeightMm);

export function engravedPhotoSizeMm(
  frameStyle: string,
  boardHeightMm: number
): { w: number; h: number } {
  const long = photoLongSideMm(boardHeightMm);
  const a = PHOTO_SHAPE_ASPECT[engravedShapeFor(frameStyle)];
  return a >= 1 ? { w: long, h: long / a } : { w: long * a, h: long };
}

export type PhotoWindowShape = "rect" | "ellipse" | "arch";

/**
 * The hole cut behind each photo frame, as a share of the frame's own size.
 *
 * A little larger than the frame's opening, so no wood shows inside it, and
 * well inside the frame's outline, so the frame hides every edge of the hole.
 * With no frame the hole itself is the edge of the picture.
 */
const PHOTO_WINDOWS: Record<
  PhotoFrameStyle,
  { aspect: number; w: number; h: number; shape: PhotoWindowShape }
> = {
  square: { aspect: 1, w: 0.9, h: 0.9, shape: "rect" },
  scalloped: { aspect: 1, w: 0.77, h: 0.77, shape: "rect" },
  rounded: { aspect: 634 / 640, w: 0.81, h: 0.81, shape: "rect" },
  circle: { aspect: 1, w: 0.88, h: 0.88, shape: "ellipse" },
  oval: { aspect: 487 / 640, w: 0.87, h: 0.9, shape: "ellipse" },
  arch: { aspect: 452 / 640, w: 0.82, h: 0.88, shape: "arch" },
  "double-mat": { aspect: 1, w: 0.68, h: 0.68, shape: "rect" },
  frameless: { aspect: 1, w: 0.9, h: 0.9, shape: "rect" },
};

export function photoWindowMm(
  frameStyle: string,
  boardHeightMm: number
): { w: number; h: number; shape: PhotoWindowShape } {
  const spec = PHOTO_WINDOWS[frameStyle as PhotoFrameStyle] ?? PHOTO_WINDOWS.square;
  const long = photoLongSideMm(boardHeightMm);
  return {
    w: Math.round(long * spec.aspect * spec.w),
    h: Math.round(long * spec.h),
    shape: spec.shape,
  };
}
