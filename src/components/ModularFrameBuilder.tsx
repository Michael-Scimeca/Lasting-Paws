"use client";

import { useEffect, useId, useMemo, useRef, useState, useLayoutEffect } from "react";
import { ENGRAVING_FONTS, type EngravingFontId } from "@/data/engraving-fonts";
import { isRaisedSafeFont, RAISED_SCRIPT_FONT, raisedSafeFont } from "@/data/lettering";
import {
  EngravingSymbolSvg,
  getEngravingSymbol,
  getExternalSymbolAsset,
  type EngravingSymbolId,
} from "./EngravingSymbols";
import { EngravingSymbolPicker } from "./EngravingSymbolPicker";
import { RaisedWoodSymbol } from "./RaisedWoodSymbol";
import { elementsForProduct, optionalElementCount } from "@/data/product-elements";
import { symbolBoxIn, symbolLegibilityNote, symbolSizeMmFor } from "@/lib/symbolLegibility";
import {
  engravingFont,
  nameLineHeightEm,
  nameSizeIn,
  nameTrackingEm,
  subFontId,
  subSizeIn,
  subTrackingEm,
  SUB_LINE_HEIGHT_EM,
} from "@/lib/letteringSize";
import {
  buildRaised3DDropShadow,
  isRaisedSafeSymbol,
  raisedSymbolMinSizeMm,
  minSubScaleForRaised,
  RAISED_MIN_FONT_IN,
  SUB_FONT_IN_PER_100,
} from "@/data/lettering";
import {
  deleteLook,
  readLooks,
  savedAgo,
  saveLook,
  type SavedLook,
} from "@/lib/savedLooks";
import { useFrameArrange } from "./useFrameArrange";
import type { LayoutMm, PlacedMm } from "@/lib/frameArrange";
import { photoWindowAdvice, intakePhoto } from "@/lib/photoIntake";
import {
  DEFAULT_FUR_VIAL_ID,
  FUR_VIAL_SIZES,
  getFurVial,
  vialFits,
  vialPocketMm,
  vialWallWouldBe,
} from "@/data/furVials";
import { checkEngravingDimensions, MIN_LONG_SIDE_PX } from "@/lib/uploadValidation";
import { boardFromMm, MIN_WALL_MM, rescaleLayout } from "@/lib/frameArrange";
import { PhotoCropper } from "./PhotoCropper";
import { LaserEngravedPhoto } from "./LaserEngravedPhoto";
import {
  engravedPhotoSizeMm,
  engravedShapeFor,
  inkPawMm,
  photoLongSideMm,
  photoWindowMm,
} from "@/lib/handArt";
import {
  computeStageScaleLayout,
  computeInteriorFit,
  DEFAULT_CLAY_DISC_IN,
  INSERT_SPECS,
  type PhysicalDimensions,
} from "@/lib/dimensions";

/** Real hardwood gallery moulding stock width, in inches, per side. */
const MOULDING_IN = 0.75;
/** The smallest lettering that still engraves cleanly, percent. */
const MIN_NAME_SCALE = 65;
const MIN_SUB_SCALE = 70;

type LetteringSizes = Pick<ModularFrameConfig, "nameScale" | "subScale">;
import { WRAP_PAPERS, type WrapPaperId } from "@/data/wrap-papers";
import {
  DEFAULT_RAISED_SHADOW,
  RAISED_LETTERING_PRICE,
  RAISED_LETTER_FINISHES,
  getRaisedLetterFinish,
  isRaisedLetteringIncluded,
  type LetteringStyle,
  type RaisedLetterFinishId,
  type RaisedShadowConfig,
} from "@/data/lettering";
import { KeepsakeWrapCanvas } from "./KeepsakeWrapCanvas";
import { RaisedShadowControls, RaisedWoodText } from "./RaisedWoodText";
import styles from "./modular-frame-builder.module.css";

export type OuterFrameFinish = "walnut-birch" | "charcoal-birch" | "solid-walnut";

/**
 * Frame and backer woods are limited to the stock that actually appears in a
 * catalog variant. Honey Oak, Rich Cherry, Dark Espresso and Natural Slate were
 * offered here but are named by no SKU in `PRODUCT_VARIANTS_MAP`, so a customer
 * could configure, and pay for, a frame that cannot be cut. Hard Maple is the
 * reverse case: it is sold ("Hard Maple Shadow Frame", "Hard Maple & Birch")
 * but was missing from the outer-frame list.
 */
export type FrameWoodFinish =
  | "walnut"
  | "charcoal"
  | "birch"
  | "maple";

export type BackerWoodFinish =
  | "birch"
  | "maple"
  | "walnut"
  | "charcoal";

export type PhotoFrameStyle =
  | "scalloped"
  | "square"
  | "rounded"
  | "arch"
  | "oval"
  | "circle"
  | "double-mat"
  | "frameless";

export type PhotoFrameFinish = "walnut" | "maple" | "charcoal" | "navy" | "gold";

export type PawDisplayMode = "clay" | "ink";
/**
 * "printed" is a photo print set behind a laser-cut frame; "engraved" burns
 * the photo straight into the backer board with the laser, no print, no frame.
 */
export type PhotoFinish = "printed" | "engraved";
export type CollarStyle = "woven" | "leather";
export type FurStyle = "vial" | "twine-box";

export interface ModularFrameConfig {
  outerFinish: OuterFrameFinish;
  frameWood: FrameWoodFinish;
  backerWood: BackerWoodFinish;
  showClay: boolean;
  pawMode: PawDisplayMode;
  showPhoto: boolean;
  photoFrameStyle: PhotoFrameStyle;
  photoFrameFinish: PhotoFrameFinish;
  /** Undefined means printed, which is every order placed before this existed. */
  photoFinish?: PhotoFinish;
  showCollar: boolean;
  collarStyle: CollarStyle;
  showVial: boolean;
  furStyle?: FurStyle;
  showText: boolean;
  /** Independently show/hide the pet name inside the lettering band (default true). */
  showName?: boolean;
  /** Independently show/hide the dates & quote line inside the lettering band (default true). */
  showSub?: boolean;
  swapSides: boolean;
  fontId: EngravingFontId;
  symbolId: EngravingSymbolId;
  letteringStyle: LetteringStyle;
  /**
   * The dates line is its own decision. A very common order is a raised
   * name over a burned-in date line: the name is the thing you want to
   * catch the light, the dates sit quietly under it. Undefined means
   * engraved, which is what every order placed before this existed was.
   */
  subLetteringStyle?: LetteringStyle;
  raisedFinish: RaisedLetterFinishId;
  raisedShadow?: RaisedShadowConfig;
  nameScale: number;
  subScale: number;
  symbolScale: number;
  letterSpacingOffset?: number;
  subLetterSpacingOffset?: number;
  lineGapScale?: number;
  symbolGap?: number;
  subGap?: number;
  strokeThickness?: number;
  textCase?: "auto" | "none" | "uppercase" | "lowercase";
  verticalNudge?: number;
  burnDarkness?: number;
  customPhotoName?: string;
  /**
   * Customer's own arrangement: centre of each display element in millimetres
   * from the board's bottom-left corner. Absent means the automatic layout,
   * which is what almost every order will use.
   */
  layoutMm?: LayoutMm;
  /**
   * True only once the customer has actually dragged a piece. Positions are
   * seeded on every frame to hold the pieces still while the lettering changes;
   * without this flag that seeding would look like a custom layout and every
   * order would carry one.
   */
  layoutTouched?: boolean;
  /**
   * Where every piece and every line of lettering sat in the preview when the
   * piece was put in the bag, so the cut file can put them in the same place.
   * Measured, never edited: a dragged piece is in `layoutMm`.
   */
  placedMm?: PlacedMm;
  /**
   * "raised" cuts the symbol from 1/8" stock and glues it proud of the backer,
   * the same appliqué the name can use, rather than burning it in.
   */
  symbolStyle?: "engraved" | "raised";
  /** Which stocked cork vial the fur goes in — decides the pocket we cut. */
  vialSizeId?: string;
}

interface OuterFrameMeta {
  id: OuterFrameFinish;
  label: string;
  image: string;
  isDarkInterior: boolean;
  inset: { top: string; right: string; bottom: string; left: string };
}

const OUTER_FRAMES: OuterFrameMeta[] = [
  {
    id: "walnut-birch",
    label: "Walnut & Birch",
    image: "/images/engraving-blanks/preview-pale-wood-rect.jpg",
    isDarkInterior: false,
    inset: { top: "19.2%", right: "17.1%", bottom: "19.2%", left: "17.1%" },
  },
  {
    id: "charcoal-birch",
    label: "Charcoal & Birch",
    image: "/images/frame-builder/frame-charcoal-birch.jpg",
    isDarkInterior: false,
    inset: { top: "23.6%", right: "18.8%", bottom: "20.2%", left: "20.6%" },
  },
  {
    id: "solid-walnut",
    label: "Solid Walnut",
    image: "/images/engraving-blanks/preview-walnut-rect.jpg",
    isDarkInterior: true,
    inset: { top: "18.4%", right: "17.4%", bottom: "18.4%", left: "17.4%" },
  },
];

const FRAME_WOODS: {
  id: FrameWoodFinish;
  label: string;
  profile: string;
  swatch: string;
}[] = [
  { id: "walnut", label: "American Walnut", profile: "1.15″ gallery", swatch: "#5B3B24" },
  { id: "charcoal", label: "Matte Black", profile: "1.15″ gallery", swatch: "#1E201F" },
  { id: "birch", label: "Natural Birch", profile: "0.85″ slim", swatch: "#E5D3B3" },
  { id: "maple", label: "Hard Maple", profile: "1.15″ gallery", swatch: "#E6CFA6" },
];

const BACKER_WOODS: {
  id: BackerWoodFinish;
  label: string;
  swatch: string;
  isDark: boolean;
}[] = [
  { id: "birch", label: "Baltic Birch", swatch: "#E8D2AE", isDark: false },
  { id: "maple", label: "Hard Maple", swatch: "#F0E0C2", isDark: false },
  { id: "walnut", label: "American Walnut", swatch: "#573722", isDark: true },
  { id: "charcoal", label: "Charcoal Wood", swatch: "#282C2A", isDark: true },
];

const PHOTO_FRAME_STYLES: { id: PhotoFrameStyle; label: string }[] = [
  { id: "scalloped", label: "Scalloped" },
  { id: "square", label: "Clean Square" },
  { id: "rounded", label: "Soft Rounded" },
  { id: "arch", label: "Arch" },
  { id: "oval", label: "Oval" },
  { id: "circle", label: "Circle" },
  { id: "double-mat", label: "Double Mat" },
  { id: "frameless", label: "No Frame" },
];

const PHOTO_FRAME_FINISHES: {
  id: PhotoFrameFinish;
  label: string;
  swatch: string;
  gradStart: string;
  gradMid: string;
  gradEnd: string;
  stroke: string;
  innerHighlight: string;
}[] = [
    {
      id: "walnut",
      label: "Walnut",
      swatch: "#593B26",
      gradStart: "#6E4B32",
      gradMid: "#533622",
      gradEnd: "#3E2616",
      stroke: "#2C1A0E",
      innerHighlight: "rgba(255, 224, 185, 0.22)",
    },
    {
      id: "maple",
      label: "Maple",
      swatch: "#C9A16B",
      gradStart: "#DCB984",
      gradMid: "#C49B63",
      gradEnd: "#AD824B",
      stroke: "#825E31",
      innerHighlight: "rgba(255, 248, 232, 0.38)",
    },
    {
      id: "charcoal",
      label: "Matte Black",
      swatch: "#262928",
      gradStart: "#363A38",
      gradMid: "#242726",
      gradEnd: "#171A19",
      stroke: "#0F1110",
      innerHighlight: "rgba(255, 255, 255, 0.14)",
    },
    {
      id: "navy",
      label: "Navy",
      swatch: "#1C3B69",
      gradStart: "#274D86",
      gradMid: "#1B3863",
      gradEnd: "#122645",
      stroke: "#0D1B32",
      innerHighlight: "rgba(180, 210, 255, 0.22)",
    },
    {
      id: "gold",
      label: "Antique Gold",
      swatch: "#B8924A",
      gradStart: "#CFA95D",
      gradMid: "#B68E45",
      gradEnd: "#947030",
      stroke: "#6E511E",
      innerHighlight: "rgba(255, 244, 210, 0.35)",
    },
  ];

const MODULAR_FRAME_PRESETS: Record<string, Partial<ModularFrameConfig>> = {
  "scallop-photo-clay-collar-frame": {
    outerFinish: "walnut-birch",
    showClay: true,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "scalloped",
    photoFrameFinish: "walnut",
    showCollar: true,
    collarStyle: "woven",
    showVial: false,
    showText: true,
    fontId: "garamond",
    symbolId: "none",
  },
  "the-keepsake-case": {
    outerFinish: "walnut-birch",
    showClay: true,
    pawMode: "clay",
    /* Off at the default 8x10.
     *
     * The clay disc, the vial, the collar and the lettering already fill that
     * board, so a preset that switched the photo on was switching on something
     * the fit pass then took straight back off — and the first thing anyone saw
     * on opening the page was a red warning about a piece they had not asked
     * for. The piece is sold on the clay print, the fur and the collar; the
     * photo is an addition, and the right moment to say it will not fit is when
     * somebody asks for it, not before. Ticking Pet Photo still gives that
     * warning, and a 10x12 still has room for it. */
    showPhoto: false,
    photoFrameStyle: "square",
    photoFrameFinish: "walnut",
    showCollar: true,
    collarStyle: "leather",
    showVial: true,
    showText: true,
    fontId: "garamond",
    symbolId: "paw",
  },
  "slotted-collar-vial-frame": {
    outerFinish: "solid-walnut",
    showClay: false,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "square",
    photoFrameFinish: "maple",
    showCollar: true,
    collarStyle: "leather",
    showVial: true,
    showText: true,
    fontId: "dancing",
    symbolId: "paw",
    letteringStyle: "raised",
    raisedFinish: "cream",
  },
  "photo-collar-frame": {
    outerFinish: "walnut-birch",
    showClay: false,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "double-mat",
    photoFrameFinish: "walnut",
    showCollar: true,
    collarStyle: "leather",
    showVial: false,
    showText: true,
    fontId: "garamond",
    symbolId: "none",
  },
  "paw-print-frame": {
    outerFinish: "walnut-birch",
    showClay: true,
    pawMode: "clay",
    showPhoto: false,
    photoFrameStyle: "square",
    photoFrameFinish: "walnut",
    showCollar: false,
    collarStyle: "leather",
    showVial: false,
    showText: true,
    fontId: "garamond",
    symbolId: "none",
  },
  "twin-paw-dual-photo-frame": {
    outerFinish: "walnut-birch",
    showClay: true,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "double-mat",
    photoFrameFinish: "maple",
    showCollar: false,
    collarStyle: "leather",
    showVial: false,
    showText: true,
    fontId: "playfair",
    symbolId: "none",
  },
  "scrabble-tile-shadow-box": {
    outerFinish: "charcoal-birch",
    showClay: false,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "square",
    photoFrameFinish: "charcoal",
    showCollar: true,
    collarStyle: "woven",
    showVial: true,
    showText: true,
    fontId: "barlow",
    symbolId: "paw",
  },
  "laser-cut-keepsake-shadow-box": {
    outerFinish: "charcoal-birch",
    showClay: false,
    pawMode: "ink",
    showPhoto: true,
    photoFrameStyle: "arch",
    photoFrameFinish: "walnut",
    showCollar: true,
    collarStyle: "leather",
    showVial: true,
    showText: true,
    fontId: "playfair",
    symbolId: "heart",
  },
  "hinged-glass-memorial-cabinet": {
    outerFinish: "solid-walnut",
    showClay: true,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "frameless",
    photoFrameFinish: "walnut",
    showCollar: true,
    collarStyle: "leather",
    showVial: true,
    showText: true,
    fontId: "garamond",
    symbolId: "none",
  },
  "two-tier-memory-shelf": {
    outerFinish: "solid-walnut",
    showClay: true,
    pawMode: "clay",
    showPhoto: true,
    photoFrameStyle: "square",
    photoFrameFinish: "walnut",
    showCollar: true,
    collarStyle: "leather",
    showVial: true,
    showText: true,
    fontId: "garamond",
    symbolId: "none",
  },
  "desktop-photo-paw-easel": {
    outerFinish: "walnut-birch",
    showClay: true,
    pawMode: "ink",
    showPhoto: true,
    photoFrameStyle: "arch",
    photoFrameFinish: "walnut",
    showCollar: false,
    collarStyle: "leather",
    showVial: false,
    showText: true,
    fontId: "garamond",
    symbolId: "none",
  },
};

export function supportsModularFrameBuilder(slug: string): boolean {
  return slug in MODULAR_FRAME_PRESETS;
}

/** What decides how much room the pieces in the frame need. */
const LAYOUT_KEYS = [
  "showClay",
  "showPhoto",
  "showVial",
  "pawMode",
  "furStyle",
  "vialSizeId",
  "photoFinish",
  "photoFrameStyle",
  "swapSides",
] as const satisfies readonly (keyof ModularFrameConfig)[];

export function getModularFrameDefaults(slug: string): ModularFrameConfig {
  const preset = MODULAR_FRAME_PRESETS[slug] ?? {};
  const outerFinish = preset.outerFinish ?? "walnut-birch";
  const frameWood: FrameWoodFinish =
    preset.frameWood ?? (outerFinish === "charcoal-birch" ? "charcoal" : "walnut");
  const backerWood: BackerWoodFinish =
    preset.backerWood ?? (outerFinish === "solid-walnut" ? "walnut" : "birch");
  const defaultRaisedIncluded = isRaisedLetteringIncluded(slug);
  return {
    outerFinish,
    frameWood,
    backerWood,
    showClay: preset.showClay ?? true,
    pawMode: preset.pawMode ?? "clay",
    showPhoto: preset.showPhoto ?? true,
    photoFrameStyle: preset.photoFrameStyle ?? "scalloped",
    photoFrameFinish: preset.photoFrameFinish ?? "walnut",
    showCollar: preset.showCollar ?? true,
    collarStyle: preset.collarStyle ?? "woven",
    showVial: preset.showVial ?? false,
    furStyle: preset.furStyle ?? "vial",
    showText: preset.showText ?? true,
    swapSides: preset.swapSides ?? false,
    fontId: preset.fontId ?? "garamond",
    symbolId: preset.symbolId ?? "none",
    letteringStyle: preset.letteringStyle ?? (defaultRaisedIncluded ? "raised" : "engraved"),
    raisedFinish:
      preset.raisedFinish ?? (backerWood === "walnut" ? "birch" : "walnut"),
    raisedShadow: preset.raisedShadow ?? { ...DEFAULT_RAISED_SHADOW },
    nameScale: preset.nameScale ?? 100,
    subScale: preset.subScale ?? 100,
    symbolScale: preset.symbolScale ?? 100,
  };
}

export function formatModularFrameSummary(config: ModularFrameConfig): string {
  const parts: string[] = [];
  if (config.showClay) {
    parts.push(config.pawMode === "clay" ? "Clay paw recess" : "Engraved ink paw");
  }
  if (config.showPhoto && config.photoFinish === "engraved") {
    const shape = engravedShapeFor(config.photoFrameStyle);
    parts.push(`Laser-engraved pet photo (${shape})`);
  } else if (config.showPhoto) {
    const styleLabel =
      PHOTO_FRAME_STYLES.find((s) => s.id === config.photoFrameStyle)?.label ?? config.photoFrameStyle;
    const finishLabel =
      PHOTO_FRAME_FINISHES.find((f) => f.id === config.photoFrameFinish)?.label ??
      config.photoFrameFinish;
    parts.push(
      config.photoFrameStyle === "frameless"
        ? "Borderless photo"
        : `${styleLabel} ${finishLabel} photo frame`
    );
  }
  if (config.showVial) {
    parts.push(
      config.furStyle === "twine-box" ? "Stepped wood fur box (twine-tied)" : "Fur vial recess"
    );
  }
  if (config.showCollar) {
    parts.push(config.collarStyle === "leather" ? "Collar slot (leather)" : "Collar slot (woven)");
  }
  if (config.showText) {
    const showName = config.showName !== false;
    const showSub = config.showSub !== false;
    const fontLabel =
      ENGRAVING_FONTS.find((f) => f.id === config.fontId)?.label ?? config.fontId;
    const symLabel =
      config.symbolId !== "none"
        ? getEngravingSymbol(config.symbolId).label
        : null;
    if (config.letteringStyle === "raised" && showName) {
      const finLabel = getRaisedLetterFinish(config.raisedFinish).label;
      parts.push(
        `Raised 3D ${finLabel} wood name (${fontLabel}${symLabel ? ` · ${symLabel}` : ""})${showSub && config.subLetteringStyle !== "raised" ? " + engraved dates" : ""}`
      );
    } else if (showName || showSub || symLabel) {
      parts.push(symLabel ? `Engraving (${fontLabel} · ${symLabel})` : `Engraving (${fontLabel})`);
    }
    if (showSub && config.subLetteringStyle === "raised") parts.push("Raised quote and dates");
    if (symLabel && config.symbolStyle === "raised") parts.push("Raised symbol");
  }
  const frameLabel = FRAME_WOODS.find((w) => w.id === config.frameWood)?.label ?? config.frameWood;
  const backerLabel =
    BACKER_WOODS.find((w) => w.id === config.backerWood)?.label ?? config.backerWood;
  return `${frameLabel} frame / ${backerLabel} backer · ${
    parts.length > 0 ? parts.join(" + ") : "Blank frame"
  }${config.swapSides ? " (flipped L/R)" : ""}`;
}

const PHOTO_FRAME_SPECS: Record<
  Exclude<PhotoFrameStyle, "frameless">,
  {
    aspectRatio: string;
    inset: string;
    borderRadius: string;
  }
> = {
  square: {
    aspectRatio: "1 / 1",
    inset: "7.5%",
    borderRadius: "0",
  },
  scalloped: {
    aspectRatio: "1 / 1",
    inset: "14.5%",
    borderRadius: "8%",
  },
  rounded: {
    aspectRatio: "634 / 640",
    inset: "12%",
    borderRadius: "10%",
  },
  circle: {
    aspectRatio: "1 / 1",
    inset: "8.5%",
    borderRadius: "50%",
  },
  oval: {
    aspectRatio: "487 / 640",
    inset: "7.5% 9.5%",
    borderRadius: "50%",
  },
  arch: {
    aspectRatio: "452 / 640",
    inset: "8.8% 12.5%",
    borderRadius: "50% 50% 0 0 / 36% 36% 0 0",
  },
  "double-mat": {
    aspectRatio: "1 / 1",
    inset: "18.8%",
    borderRadius: "0",
  },
};

function FramedPetPhoto({
  photoSrc,
  styleType,
  finishId,
}: {
  photoSrc: string;
  styleType: PhotoFrameStyle;
  finishId: PhotoFrameFinish;
}) {
  if (styleType === "frameless") {
    return (
      <div className={styles.photoFrameless}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc} alt="Pet portrait preview" className={styles.photoFramelessImg} draggable={false} />
      </div>
    );
  }

  const spec = PHOTO_FRAME_SPECS[styleType];
  const frameImgSrc = `/images/frame-builder/photo-frames/${styleType}-${finishId}.png`;

  return (
    <div
      className={styles.photoFrameReal}
      style={{ aspectRatio: spec.aspectRatio }}
      aria-label={`${styleType} ${finishId} photo frame`}
    >
      {/* Pet portrait tucked cleanly behind the hollow Nano Banana hardwood frame window */}
      <div
        className={styles.photoAperture}
        style={{
          inset: spec.inset,
          borderRadius: spec.borderRadius,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoSrc} alt="Pet portrait preview" className={styles.photoApertureImg} draggable={false} />
        <span className={styles.photoInnerShadow} aria-hidden="true" />
      </div>

      {/* Real dead-flat Nano Banana hollow hardwood picture frame overlay */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={frameImgSrc}
        alt=""
        className={styles.photoFramePng}
        draggable={false}
      />
    </div>
  );
}

/**
 * How much physical depth the preview pretends to have. "flat" is the original: every
 * insert on one plane, which reads as a sticker the moment the piece is tilted. The
 * other two give each insert its real height off the board, so the vial travels across
 * the wood behind it. Kept as a mode rather than switched on everywhere so the
 * difference can be judged side by side on a real configuration.
 */
type DepthMode = "flat" | "parallax" | "lit";

export interface ModularFrameRuntime {
  uploadedPhotoUrl: string | null;
  setUploadedPhotoUrl: (url: string | null) => void;
  /** The cropped photo itself, kept so it can go in the bag with the piece. */
  photoFile: File | null;
  setPhotoFile: (file: File | null) => void;
  /** Reads where every piece sits in the preview, while the preview is showing. */
  measureRef: React.RefObject<(() => PlacedMm | null) | null>;
  wrapPaperId: WrapPaperId;
  setWrapPaperId: (id: WrapPaperId) => void;
  wrapPlaySignal: number;
  setWrapPlaySignal: React.Dispatch<React.SetStateAction<number>>;
  wrapPauseSignal: number;
  setWrapPauseSignal: React.Dispatch<React.SetStateAction<number>>;
  wrapUnwrapSignal: number;
  setWrapUnwrapSignal: React.Dispatch<React.SetStateAction<number>>;
  wrapManual: number | null;
  setWrapManual: (v: number | null) => void;
  wrapProgress: number;
  setWrapProgress: (v: number) => void;
  wrapPlaying: boolean;
  setWrapPlaying: (v: boolean) => void;
  /** Shared, because the switch sits with the controls and the depth with the preview. */
  depthMode: DepthMode;
  setDepthMode: React.Dispatch<React.SetStateAction<DepthMode>>;
}

export function useModularFrameRuntime(wrapSignal = 0): ModularFrameRuntime {
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const measureRef = useRef<(() => PlacedMm | null) | null>(null);
  const [wrapPaperId, setWrapPaperId] = useState<WrapPaperId>("charcoal-woodgrain");
  const [wrapPlaySignal, setWrapPlaySignal] = useState(0);
  const [wrapPauseSignal, setWrapPauseSignal] = useState(0);
  const [wrapUnwrapSignal, setWrapUnwrapSignal] = useState(0);
  const [wrapManual, setWrapManual] = useState<number | null>(null);
  const [wrapProgress, setWrapProgress] = useState(0);
  const [wrapPlaying, setWrapPlaying] = useState(false);
  const [depthMode, setDepthMode] = useState<DepthMode>("lit");

  useEffect(() => {
    if (wrapSignal > 0) {
      setWrapManual(null);
      setWrapPlaySignal((n) => n + 1);
    }
  }, [wrapSignal]);

  useEffect(() => {
    return () => {
      if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    };
  }, [uploadedPhotoUrl]);

  return {
    uploadedPhotoUrl,
    setUploadedPhotoUrl,
    photoFile,
    setPhotoFile,
    measureRef,
    wrapPaperId,
    setWrapPaperId,
    wrapPlaySignal,
    setWrapPlaySignal,
    wrapPauseSignal,
    setWrapPauseSignal,
    wrapUnwrapSignal,
    setWrapUnwrapSignal,
    wrapManual,
    setWrapManual,
    wrapProgress,
    setWrapProgress,
    wrapPlaying,
    setWrapPlaying,
    depthMode,
    setDepthMode,
  };
}

interface ModularFrameBuilderProps {
  productSlug: string;
  productName: string;
  studioImage: string;
  studioAlt: string;
  badge?: string;
  petName: string;
  dates: string;
  engravingNote: string;
  dimensions?: PhysicalDimensions;
  wrapSignal?: number;
  config: ModularFrameConfig;
  onChange: (next: ModularFrameConfig) => void;
  viewMode: "builder" | "photo";
  onViewModeChange: (mode: "builder" | "photo") => void;
  /** Render the full widget, only the sticky preview stage, or only the controls panel. */
  section?: "full" | "stage" | "controls";
  /** Shared runtime state when splitting stage (left) and controls (right). */
  runtime?: ModularFrameRuntime;
  /**
   * Replay a finished build without any of the workshop chrome: no rulers,
   * scale props, delete badges, warnings or toolbars, and nothing draggable.
   * Used on the receipt, where the customer should see the piece they bought
   * exactly as they arranged it and nothing they can change.
   */
  readOnly?: boolean;
}

/**
 * Where an image's ink sits: the box around its non-transparent pixels, in
 * the image's own pixels. Cached per image, since each breed is one file.
 */
type InkBounds = { iw: number; ih: number; x0: number; y0: number; x1: number; y1: number };
const inkBoundsCache = new Map<string, Promise<InkBounds | null>>();
function maskInkBounds(src: string): Promise<InkBounds | null> {
  const hit = inkBoundsCache.get(src);
  if (hit) return hit;
  const job = new Promise<InkBounds | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        if (!(iw > 0) || !(ih > 0)) return resolve(null);
        // Read at no more than 512px; the bounds only need to be close.
        const k = Math.min(1, 512 / Math.max(iw, ih));
        const w = Math.max(1, Math.round(iw * k));
        const h = Math.max(1, Math.round(ih * k));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const ctx = c.getContext("2d", { willReadFrequently: true });
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0, w, h);
        const d = ctx.getImageData(0, 0, w, h).data;
        let x0 = w, y0 = h, x1 = -1, y1 = -1;
        for (let y = 0; y < h; y++) {
          for (let x = 0; x < w; x++) {
            if (d[(y * w + x) * 4 + 3] > 24) {
              if (x < x0) x0 = x;
              if (x > x1) x1 = x;
              if (y < y0) y0 = y;
              if (y > y1) y1 = y;
            }
          }
        }
        if (x1 < 0) return resolve(null);
        resolve({ iw, ih, x0: x0 / k, y0: y0 / k, x1: (x1 + 1) / k, y1: (y1 + 1) / k });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
  inkBoundsCache.set(src, job);
  return job;
}

export function ModularFrameBuilder({
  productSlug,
  studioImage,
  studioAlt,
  badge,
  petName,
  dates,
  engravingNote,
  dimensions,
  wrapSignal = 0,
  config: rawConfig,
  onChange,
  viewMode,
  onViewModeChange,
  section = "full",
  runtime: externalRuntime,
  readOnly = false,
}: ModularFrameBuilderProps) {
  const internalRuntime = useModularFrameRuntime(externalRuntime ? 0 : wrapSignal);
  const rt = externalRuntime ?? internalRuntime;
  const {
    uploadedPhotoUrl,
    setUploadedPhotoUrl,
    setPhotoFile,
    measureRef,
    wrapPaperId,
    setWrapPaperId,
    wrapPlaySignal,
    setWrapPlaySignal,
    wrapPauseSignal,
    setWrapPauseSignal,
    wrapUnwrapSignal,
    setWrapUnwrapSignal,
    wrapManual,
    setWrapManual,
    wrapProgress,
    setWrapProgress,
    wrapPlaying,
    setWrapPlaying,
    depthMode,
    setDepthMode,
  } = rt;

  const fileInputRef = useRef<HTMLInputElement>(null);
  // The picked photo waiting to be cropped, and whatever we need to tell the customer
  // about it. Local rather than in the runtime: it lives and dies with this upload.
  const [lightDir, setLightDir] = useState<"right" | "left" | "top">("right");
  const [tilt, setTilt] = useState<{ rx: number; ry: number } | null>(null);
  const [cropping, setCropping] = useState<File | null>(null);
  const [photoNote, setPhotoNote] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameBoxRef = useRef<HTMLDivElement>(null);
  const [boxFraction, setBoxFraction] = useState({ x: 0.25, y: 0.14, w: 0.5, h: 0.72 });
  const [showScalePropsRaw, setShowScaleProps] = useState(true);
  // The pen and card take two thirds of a phone's preview, so there they start
  // off and the keepsake gets the room.
  useEffect(() => {
    if (window.matchMedia("(max-width: 600px)").matches) setShowScaleProps(false);
  }, []);
  /* A receipt shows the piece, not the workshop's measuring kit. */
  const showScaleProps = readOnly ? false : showScalePropsRaw;

  /**
   * Looks saved during this sitting.
   *
   * Read lazily rather than in an effect so the list is right on the first
   * paint, and guarded for SSR inside the store itself.
   */
  const [looks, setLooks] = useState<SavedLook<ModularFrameConfig>[]>([]);
  const [looksOpen, setLooksOpen] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  useEffect(() => {
    setLooks(readLooks<ModularFrameConfig>(productSlug));
  }, [productSlug]);

  const handleSaveLook = () => {
    setLooks(
      saveLook(productSlug, formatModularFrameSummary(config), config, {
        w: frameWMm,
        h: frameHMm,
      })
    );
    // Brief acknowledgement: the list is behind a button, so without it there
    // is no sign the click did anything.
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1600);
  };

  /** A look saved on another size comes back fitted to this one. */
  const restoreLook = ({ config: look, boardMm }: SavedLook<ModularFrameConfig>) => {
    const sameBoard = !boardMm || (boardMm.w === frameWMm && boardMm.h === frameHMm);
    if (sameBoard || !look.layoutMm) return onChange(look);
    onChange({
      ...look,
      layoutMm: look.layoutTouched
        ? rescaleLayout(
            look.layoutMm,
            boardFromMm(boardMm.w, boardMm.h),
            boardFromMm(frameWMm, frameHMm)
          )
        : undefined,
    });
  };

  const activeWrapPaper =
    WRAP_PAPERS.find((p) => p.id === wrapPaperId) ?? WRAP_PAPERS[4];

  const showStage = section !== "controls";
  const showControls = section !== "stage";

  // Measure the exact wood frame box inside the stage so canvas folds hug it pixel-perfectly
  useEffect(() => {
    if (!showStage) return;
    const measure = () => {
      const st = stageRef.current;
      const fb = frameBoxRef.current;
      if (!st || !fb) return;
      const sr = st.getBoundingClientRect();
      const fr = fb.getBoundingClientRect();
      if (sr.width <= 0 || sr.height <= 0) return;
      setBoxFraction({
        x: (fr.left - sr.left) / sr.width,
        y: (fr.top - sr.top) / sr.height,
        w: fr.width / sr.width,
        h: fr.height / sr.height,
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stageRef.current) ro.observe(stageRef.current);
    if (frameBoxRef.current) ro.observe(frameBoxRef.current);
    const t = window.setTimeout(measure, 300);
    return () => {
      ro.disconnect();
      window.clearTimeout(t);
    };
  }, [showStage, showScaleProps, dimensions?.widthIn, dimensions?.heightIn, dimensions?.variantScale, viewMode]);

  /**
   * What this particular product can physically carry. A paw-print frame has no collar
   * slot, so it should not offer one — and must not render one if an old saved config
   * still asks for it.
   */
  const caps = useMemo(() => elementsForProduct(productSlug), [productSlug]);

  const config = useMemo<ModularFrameConfig>(
    () => ({
      ...rawConfig,
      showClay: caps.clay && rawConfig.showClay,
      showPhoto: caps.photo && rawConfig.showPhoto,
      showCollar: caps.collar && rawConfig.showCollar,
      showVial: caps.vial && rawConfig.showVial,
      showText: caps.text && rawConfig.showText,
    }),
    [rawConfig, caps]
  );

  /**
   * Every change builds on the last one, not on this render's copy.
   *
   * Several effects edit the config — the space check taking a piece off, the
   * layout being seeded, a size change rescaling positions. Each used to write
   * `{ ...config, change }` from the same render, so when two fired together
   * the second put back what the first had just changed, the first then did
   * it again, and the page locked up with "Maximum update depth exceeded".
   */
  const latestConfig = useRef(config);
  latestConfig.current = config;
  const emit = (patch: Partial<ModularFrameConfig>) => {
    const next = { ...latestConfig.current, ...patch };
    // A piece was added, removed or resized and nothing has been placed by
    // hand: lay the pieces out again rather than drop the new one on top of
    // where the others were first measured.
    if (
      !next.layoutTouched &&
      !("layoutMm" in patch) &&
      LAYOUT_KEYS.some((k) => k in patch && patch[k] !== latestConfig.current[k])
    ) {
      next.layoutMm = undefined;
    }
    latestConfig.current = next;
    onChange(next);
  };

  const isTwineFurBox = (config.furStyle ?? "vial") === "twine-box";

  const activeFrameWood = useMemo(
    () => FRAME_WOODS.find((w) => w.id === config.frameWood) ?? FRAME_WOODS[0],
    [config.frameWood]
  );

  const activeBackerWood = useMemo(
    () => BACKER_WOODS.find((w) => w.id === config.backerWood) ?? BACKER_WOODS[0],
    [config.backerWood]
  );

  const isDarkBacker = activeBackerWood.isDark;

  const activeFont = useMemo(
    () => ENGRAVING_FONTS.find((f) => f.id === config.fontId) ?? ENGRAVING_FONTS[0],
    [config.fontId]
  );

  const isRaised = config.letteringStyle === "raised";
  const subIsRaised = config.subLetteringStyle === "raised";
  /* The dates line is sized in real inches, so whether it can be cut as
   * applique at all is a physical question, not a preference. */
  const subFontIn = SUB_FONT_IN_PER_100 * (config.subScale / 100);
  const subFitsRaised = subFontIn >= RAISED_MIN_FONT_IN - 1e-6;
  const subRaisedMinScale = minSubScaleForRaised();

  /* Appliqué is offered where the artwork can physically be cut, which is a
   * question about the shape and the size it is cut at, not about which
   * bundle it came from. The peeking breed line art never qualifies: its
   * thinnest quarter is 0.4 mm at 34 mm and stays lace at any plaque size.
   * The solid shapes — silhouettes, paw prints, bones, bowls — do. */
  const symbolCutMm = symbolSizeMmFor(config.symbolId, config.symbolScale);
  const symbolCanBeRaised = isRaisedSafeSymbol(config.symbolId, symbolCutMm);
  const symbolRaisedMinMm = raisedSymbolMinSizeMm(config.symbolId);
  /* Shapes that are sound but currently too small get an offer to size up
   * rather than a control that silently is not there. */
  const symbolRaisedNeedsScale =
    !symbolCanBeRaised &&
    symbolRaisedMinMm !== null &&
    symbolRaisedMinMm > symbolCutMm;
  const symbolRaisedScalePct =
    symbolRaisedNeedsScale && symbolCutMm > 0
      ? Math.min(
          200,
          Math.ceil((config.symbolScale * symbolRaisedMinMm!) / symbolCutMm / 5) * 5
        )
      : config.symbolScale;
  const symbolIsRaised = config.symbolStyle === "raised" && symbolCanBeRaised;
  const raisedIncluded = isRaisedLetteringIncluded(productSlug);
  const activeRaisedFinish = useMemo(
    () => getRaisedLetterFinish(config.raisedFinish),
    [config.raisedFinish]
  );
  const activeRaisedShadow = config.raisedShadow ?? DEFAULT_RAISED_SHADOW;

  // Sample words while someone is still designing. An order is drawn with its
  // own words only, or a piece with no name would show another pet's.
  const showSample = !petName.trim() && !readOnly;
  const displayName = petName.trim() || (showSample ? "Cody" : "");
  const displayDates = dates.trim() || (showSample ? "2008–2025" : "");
  const displayNote = engravingNote.trim() || (showSample ? "Forever in our hearts" : "");

  // A word joiner after each dash keeps "2008–2025" on one line; the dash is
  // otherwise a legal break and the year after it wrapped on its own.
  const subParts = [displayNote, displayDates]
    .filter(Boolean)
    .map((part) => part.replace(/([–—-])/g, "$1\u2060"));
  const subLine = subParts.join(" · ");

  const letterSpacingOffset = config.letterSpacingOffset ?? 0;
  const subLetterSpacingOffset = config.subLetterSpacingOffset ?? 0;
  const lineGapScale = config.lineGapScale ?? 100;
  const symbolGap = config.symbolGap ?? 0;
  const subGap = config.subGap ?? 0;
  const strokeThickness = 0;
  const verticalNudge = config.verticalNudge ?? 0;
  const burnDarkness = config.burnDarkness ?? 100;
  const effectiveTransform: "uppercase" | "lowercase" | "none" = activeFont.uppercase
    ? "uppercase"
    : "none";
  /* Sizes, spacing and line height come from the shared rules the cut file
     uses, so what is drawn here is what is burned. */
  const effectiveLetterSpacing = `${nameTrackingEm(config).toFixed(3)}em`;
  const effectiveSubLetterSpacing = `${subTrackingEm(config).toFixed(3)}em`;
  const effectiveLineHeight = nameLineHeightEm(config);
  /* The face and weight the workshop burns the dates in, not the page's own. */
  const activeSubFont = engravingFont(subFontId(config.fontId));
  const computedNameIn = nameSizeIn(displayName, config, dimensions?.widthIn ?? 10);
  const computedNameCqw = `calc(${computedNameIn.toFixed(3)} * var(--mfb-in))`;
  const computedSubCqw = `calc(${subSizeIn(config).toFixed(3)} * var(--mfb-in))`;
  const symBox = symbolBoxIn(config.symbolId, config.symbolScale);
  const computedSymHCqw = `calc(${symBox.heightIn.toFixed(3)} * var(--mfb-in))`;
  const computedSymWCqw = `calc(${symBox.widthIn.toFixed(3)} * var(--mfb-in))`;

  const burnOpacity = burnDarkness < 100 ? Number((0.48 + (burnDarkness / 100) * 0.52).toFixed(2)) : 1;
  const burnFilter =
    burnDarkness > 100
      ? `contrast(${(1 + ((burnDarkness - 100) / 100) * 1.15).toFixed(2)}) brightness(${(1 - ((burnDarkness - 100) / 100) * 0.35).toFixed(2)})`
      : burnDarkness < 100
        ? `brightness(${(1 + ((100 - burnDarkness) / 100) * 0.28).toFixed(2)})`
        : undefined;
  const engravedStrokeStyle: React.CSSProperties =
    strokeThickness > 0.02
      ? {
          WebkitTextStroke: `${strokeThickness.toFixed(1)}px currentColor`,
          paintOrder: "stroke fill",
        }
      : {};

  /* TRUE-SCALE MODEL
     The clay disc, the fur vial, the photo frame and the collar are physical
     objects. They are sized in real inches by the stylesheet via `--mfb-in`,
     so they stay pixel-identical when the customer switches frame size — the
     frame grows, the contents do not.

     What CAN change is whether they still fit. The old layout hid that by
     shrinking everything to the frame; now we measure it and say so. */
  /* An ink print is engraved at its own size; only clay needs a recess the
   * size of the disc. */
  const inkPawIn = inkPawMm(dimensions?.heightMm ?? 254) / 25.4;
  const clayDiscIn =
    config.pawMode === "clay" ? (dimensions?.clayDiscIn ?? DEFAULT_CLAY_DISC_IN) : inkPawIn;

  // The name badge now reports the size actually being engraved, not a
  // fraction of the frame that was never true.
  const estNameHeightIn = dimensions
    ? Math.max(0.25, Math.round(computedNameIn * 0.72 * 100) / 100)
    : null;
  const estNameHeightMm = estNameHeightIn ? Math.round(estNameHeightIn * 25.4) : null;
  const frameW = dimensions?.widthIn ?? 10;
  const frameH = dimensions?.heightIn ?? 8;
  const frameWMm = dimensions?.widthMm ?? Math.round(frameW * 25.4);
  const frameHMm = dimensions?.heightMm ?? Math.round(frameH * 25.4);

  const activeVial = getFurVial(config.vialSizeId ?? DEFAULT_FUR_VIAL_ID);
  const vialPocket = vialPocketMm(activeVial);
  /**
   * The vial drawn at true scale against the piece.
   *
   * `cqw` resolves against the whole piece, whose width is `frameWMm`, so a
   * 14 mm bottle on a 203 mm frame is 6.9cqw — the same ratio as the real
   * thing. Without this the preview drew every size identically and a customer
   * choosing 1 ml saw the 10 ml bottle.
   */
  const vialWidthCqw = frameWMm > 0 ? (activeVial.diameterMm / frameWMm) * 100 : 0;
  const vialHeightCqw = frameWMm > 0 ? (activeVial.heightMm / frameWMm) * 100 : 0;

  /**
   * The wall this arrangement really leaves between the paw and the bottle.
   *
   * Measured from the drawn geometry rather than derived, because where the
   * row centres the pieces depends on what else is on the board.
   */
  const [vialWall, setVialWall] = useState<
    { wallMm: number; pocketWidthMm: number } | null
  >(null);

  /**
   * Re-measure once the frame has finished moving.
   *
   * The piece animates over 240ms when the size changes, and the controls
   * panel has no preview of its own to observe, so it stopped re-rendering
   * while the frame was still in flight and kept a measurement taken
   * mid-transition. On a 10x12 that left it offering the same short list as
   * the 8x10 even though the larger piece has room to spare.
   */
  const [frameSettled, setFrameSettled] = useState(0);
  useEffect(() => {
    const frame = document.querySelector("[data-frame-box]");
    if (!frame || typeof ResizeObserver === "undefined") return;
    let last = frame.getBoundingClientRect().width;
    const ro = new ResizeObserver(() => {
      const w = frame.getBoundingClientRect().width;
      if (Math.abs(w - last) < 0.5) return;
      last = w;
      setFrameSettled((n) => n + 1);
    });
    ro.observe(frame);
    return () => ro.disconnect();
  }, [frameWMm, frameHMm]);

  useLayoutEffect(() => {
    // Deliberately not gated on `section`. The picker is rendered by the
    // controls instance, which has no preview DOM of its own, so gating this
    // the way the other measurements are gated left the controls holding a
    // null measurement and offering every size regardless. There is one
    // preview on the page; both instances read the same one.
    const frame = document.querySelector("[data-frame-box]");
    if (!frame || !config.showClay || !config.showVial || frameWMm <= 0) {
      setVialWall((cur) => (cur === null ? cur : null));
      return;
    }
    const pxPerMm = frame.getBoundingClientRect().width / frameWMm;
    const artOf = (el: Element | null) =>
      (el?.querySelector(":scope > *:not(button)") as HTMLElement | null) ?? el;
    const clay = artOf(frame.querySelector('[class*="slotClay"]'))?.getBoundingClientRect();
    const vialEl = artOf(frame.querySelector('[class*="slotVial"]'))?.getBoundingClientRect();
    if (!clay || !vialEl || pxPerMm <= 0) return;
    const discMm = arrangeCutSizes.clay.wMm;
    const pocketW = vialPocketMm(getFurVial(config.vialSizeId ?? DEFAULT_FUR_VIAL_ID)).widthMm;
    const clayRight = (clay.left + clay.right) / 2 / pxPerMm + discMm / 2;
    const pocketLeft = (vialEl.left + vialEl.right) / 2 / pxPerMm - pocketW / 2;
    const wallMm = pocketLeft - clayRight;
    if (!Number.isFinite(wallMm)) return;
    setVialWall((cur) =>
      cur && Math.abs(cur.wallMm - wallMm) < 0.2 && cur.pocketWidthMm === pocketW
        ? cur
        : { wallMm, pocketWidthMm: pocketW }
    );
    // frameSettled is read so this re-runs when the frame stops moving.
    void frameSettled;
  });

  /** Sizes that physically fit this frame — tall enough, and not so wide that
   *  they crowd the paw. */
  const vialOptions = useMemo(() => {
    const maxPocketH = Math.max(0, frameHMm * 0.26);
    const activeId = config.vialSizeId ?? DEFAULT_FUR_VIAL_ID;
    return FUR_VIAL_SIZES.filter((v) => {
      if (!vialFits(v, maxPocketH)) return false;
      // Never hide what is already chosen: it would vanish from under the
      // customer mid-decision. The red mark covers that case instead.
      if (v.id === activeId) return true;
      if (!vialWall) return true;
      return vialWallWouldBe(v, vialWall) >= MIN_WALL_MM - 0.05;
    });
  }, [frameHMm, config.vialSizeId, vialWall]);

  /**
   * The real photo window for this piece, and what an image needs to fill it.
   * Taken from the same size table the cut list uses, so the figure quoted to
   * the customer is the aperture that actually gets cut.
   */
  const photoSizeMm = useMemo(
    () =>
      config.photoFinish === "engraved"
        ? engravedPhotoSizeMm(config.photoFrameStyle, frameHMm)
        : photoWindowMm(config.photoFrameStyle, frameHMm),
    [config.photoFinish, config.photoFrameStyle, frameHMm]
  );
  const photoAdvice = useMemo(
    () => ({
      wMm: Math.round(photoSizeMm.w),
      hMm: Math.round(photoSizeMm.h),
      ...photoWindowAdvice(photoSizeMm.w, photoSizeMm.h),
    }),
    [photoSizeMm]
  );
  const maxWMm = dimensions?.maxWidthMm ?? frameWMm;
  const maxHMm = dimensions?.maxHeightMm ?? frameHMm;
  const isPortraitOrSquare = frameW / Math.max(frameH, 0.25) < 1.12;

  /**
   * The opening the preview actually draws, in inches.
   *
   * Measured rather than assumed, so the fit badge, the decision to wrap a
   * row and the overflow check all work from the same rectangle the customer
   * is looking at.
   */
  const [drawnOpeningIn, setDrawnOpeningIn] = useState<
    { widthIn: number; heightIn: number } | undefined
  >(undefined);

  useLayoutEffect(() => {
    if (section === "controls") return;
    const frame = document.querySelector("[data-frame-box]");
    const interior = frame?.querySelector('[class*="interior"]') as HTMLElement | null;
    if (!frame || !interior || frameWMm <= 0) return;
    const pxPerMm = frame.getBoundingClientRect().width / frameWMm;
    if (!Number.isFinite(pxPerMm) || pxPerMm <= 0) return;
    const cs = getComputedStyle(interior);
    const wIn =
      (interior.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) /
      pxPerMm /
      25.4;
    const hIn =
      (interior.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) /
      pxPerMm /
      25.4;
    if (!(wIn > 0) || !(hIn > 0)) return;
    setDrawnOpeningIn((cur) =>
      cur && Math.abs(cur.widthIn - wIn) < 0.02 && Math.abs(cur.heightIn - hIn) < 0.02
        ? cur
        : { widthIn: wIn, heightIn: hIn }
    );
  });

  /* Do the real inserts actually fit the real opening? */
  const interiorFit = useMemo(
    () =>
      computeInteriorFit({
        frameWidthIn: frameW,
        frameHeightIn: frameH,
        mouldingIn: MOULDING_IN,
        showClay: config.showClay,
        showVial: config.showVial,
        showPhoto: config.showPhoto,
        clayDiscIn,
        openingOverrideIn: drawnOpeningIn,
        vialVariant: isTwineFurBox ? "twineBox" : "vial",
        photoVariant:
          config.photoFrameStyle === "oval"
            ? "oval"
            : config.photoFrameStyle === "arch"
              ? "arch"
              : "square",
        photoScale: photoLongSideMm(frameHMm) / 25.4 / INSERT_SPECS.photoFrame.heightIn,
      }),
    [
      drawnOpeningIn,
      frameW,
      frameH,
      config.showClay,
      config.showVial,
      config.showPhoto,
      config.photoFrameStyle,
      clayDiscIn,
      isTwineFurBox,
    ]
  );

  const scaleLayout = useMemo(
    () => computeStageScaleLayout(frameWMm, frameHMm, showScaleProps, maxWMm, maxHMm),
    [frameWMm, frameHMm, showScaleProps, maxWMm, maxHMm]
  );

  // Fit the combined millimeter scene cleanly inside the padded 4:3 stage box
  const sceneIsTall = scaleLayout.aspectRatio < 1.18;
  const sceneStyle: React.CSSProperties = sceneIsTall
    ? {
        height: "100%",
        width: "auto",
        aspectRatio: `${scaleLayout.totalWidthMm} / ${scaleLayout.totalHeightMm}`,
      }
    : {
        width: "100%",
        height: "auto",
        aspectRatio: `${scaleLayout.totalWidthMm} / ${scaleLayout.totalHeightMm}`,
      };

  const FRAME_WOOD_CLASS_MAP: Record<FrameWoodFinish, string> = {
    walnut: styles.frameWoodWalnut,
    charcoal: styles.frameWoodCharcoal,
    birch: styles.frameWoodBirch,
    maple: styles.frameWoodMaple,
  };
  const BACKER_WOOD_CLASS_MAP: Record<BackerWoodFinish, string> = {
    birch: styles.surfaceBirch,
    maple: styles.surfaceMaple,
    walnut: styles.surfaceWalnut,
    charcoal: styles.surfaceCharcoal,
  };
  /**
   * What each recess really cuts as, so the red mark is judged on the hole
   * rather than on the picture standing for it.
   */
  const arrangeCutSizes = useMemo(() => {
    const discMm = Math.round(clayDiscIn * 25.4);
    const pocket = vialPocketMm(getFurVial(config.vialSizeId ?? DEFAULT_FUR_VIAL_ID));
    return {
      clay: { wMm: discMm, hMm: discMm },
      vial: { wMm: pocket.widthMm, hMm: pocket.heightMm },
      photo: { wMm: photoSizeMm.w, hMm: photoSizeMm.h },
    };
  }, [clayDiscIn, config.vialSizeId, photoSizeMm]);

  /**
   * Take off whatever the frame cannot actually hold.
   *
   * The inserts are physical and so is the opening: when the contents need
   * more height than there is, something has to go. Until now nothing did —
   * the collar was simply drawn hanging below the moulding, outside the piece
   * entirely, which is not a thing that can be made.
   *
   * Measured after layout rather than predicted, because the lettering band's
   * height depends on the font, the name and the line spacing, and guessing it
   * was never going to hold. One item goes per pass, lowest priority first, so
   * each pass strictly shrinks the contents and this settles.
   */
  const [autoRemoved, setAutoRemoved] = useState<string[]>([]);
  /** What the builder took off by itself, as opposed to what the customer did. */
  const autoOff = useRef<Set<"showCollar" | "showVial" | "showPhoto">>(new Set());
  const [restorable, setRestorable] = useState<string[]>([]);
  const lastSize = useRef({ w: frameWMm, h: frameHMm });
  /** The sizes the lettering had before it was made smaller to fit, and after. */
  const shrunk = useRef<{ from: LetteringSizes; to: LetteringSizes } | null>(null);
  const [letteringLimited, setLetteringLimited] = useState(false);

  // A layout effect, declared before the space check, so the reset happens
  // first: as a passive effect it ran after the check and wiped the notice the
  // check had just raised for the new size.
  useLayoutEffect(() => {
    const prev = lastSize.current;
    const grew = frameWMm * frameHMm > prev.w * prev.h;
    lastSize.current = { w: frameWMm, h: frameHMm };
    setAutoRemoved([]);
    setLetteringLimited(false);
    // A bigger frame gets the lettering it had, unless they have changed it.
    const s = shrunk.current;
    shrunk.current = null;
    if (grew && s && config.nameScale === s.to.nameScale && config.subScale === s.to.subScale) {
      emit(s.from);
    }
    // Only offer the pieces back on a bigger piece, where they stand a chance.
    // Offering on a smaller one would hand the customer a button that undoes
    // itself the moment they press it.
    setRestorable(grew && autoOff.current.size > 0 ? [...autoOff.current] : []);
  }, [frameWMm, frameHMm]);

  /**
   * Forget a removal once the piece is back on and fitting.
   *
   * The notice used to stay up until the size changed, so re-adding the photo
   * (say, as an engraving) left "there is not room for the photo" sitting
   * under a frame that plainly showed the photo fitting. If a re-added piece
   * really does not fit, the check below takes it off again and the notice
   * returns with it.
   */
  const AUTO_LABEL = { showCollar: "collar", showVial: "fur vial", showPhoto: "photo" } as const;
  const forgetReturned = () => {
    const back = (Object.keys(AUTO_LABEL) as (keyof typeof AUTO_LABEL)[]).filter(
      (k) => config[k] && autoOff.current.has(k)
    );
    if (back.length === 0) return;
    back.forEach((k) => autoOff.current.delete(k));
    const labels = back.map((k) => AUTO_LABEL[k] as string);
    setAutoRemoved((prev) => prev.filter((l) => !labels.includes(l)));
    setRestorable((prev) => prev.filter((k) => !(back as string[]).includes(k)));
  };

  const restoreRemoved = () => {
    const keys = [...autoOff.current];
    if (keys.length === 0) return;
    autoOff.current.clear();
    setRestorable([]);
    emit(Object.fromEntries(keys.map((k) => [k, true])));
  };

  useLayoutEffect(() => {
    if (section === "controls") return;
    const frame = document.querySelector("[data-frame-box]");
    const interior = frame?.querySelector('[class*="interior"]') as HTMLElement | null;
    if (!frame || !interior) return;
    const ir = interior.getBoundingClientRect();
    if (ir.height <= 0) return;
    // Mid-resize the frame is the wrong shape and anything can seem not to
    // fit. This runs again when it stops.
    const fr = frame.getBoundingClientRect();
    if (Math.abs(fr.width / fr.height / (frameWMm / frameHMm) - 1) > 0.01) return;

    const last = interior.lastElementChild as HTMLElement | null;
    if (!last) return;
    // The row of pieces gives way to the lettering, so what does not fit there
    // spills out of the row, over the moulding and into the name.
    const row = interior.querySelector('[class*="topRow"]');
    const pieces = config.layoutTouched
      ? []
      : [...(row?.querySelectorAll('[class*="clayRecess"], [class*="photoWrap"], [class*="slotVial"]') ?? [])].map(
          (el) => el.getBoundingClientRect()
        );
    // Up to 5 mm of it only uses the clear space above and below the row.
    const pxPerMm = frame.getBoundingClientRect().width / Math.max(frameWMm, 1);
    const spillPx =
      row && pieces.length > 0
        ? Math.max(...pieces.map((r) => r.bottom)) -
          Math.min(...pieces.map((r) => r.top)) -
          row.getBoundingClientRect().height -
          5 * pxPerMm
        : 0;
    const overflowPx = Math.max(last.getBoundingClientRect().bottom - ir.bottom, spillPx);
    // A millimetre of slop: sub-pixel rounding should not strip a collar.
    const tolerancePx = pxPerMm;
    if (overflowPx <= tolerancePx) {
      forgetReturned();
      return;
    }

    // Smaller lettering first: the pieces have one size, the words do not.
    if (config.showText && spillPx > tolerancePx) {
      const now = { nameScale: config.nameScale, subScale: config.subScale };
      const smallestSub = subIsRaised ? Math.max(MIN_SUB_SCALE, subRaisedMinScale) : MIN_SUB_SCALE;
      const to = {
        nameScale: Math.min(now.nameScale, Math.max(MIN_NAME_SCALE, now.nameScale - 5)),
        subScale: Math.min(now.subScale, Math.max(smallestSub, now.subScale - 5)),
      };
      if (to.nameScale !== now.nameScale || to.subScale !== now.subScale) {
        shrunk.current = { from: shrunk.current?.from ?? now, to };
        setLetteringLimited(true);
        emit(to);
        return;
      }
    }

    // The paw and the lettering are the piece; everything else is an addition.
    const order: {
      key: "showCollar" | "showVial" | "showPhoto";
      label: string;
      sel: string;
    }[] = [
      { key: "showCollar", label: "collar", sel: '[class*="collarRow"]' },
      { key: "showVial", label: "fur vial", sel: '[class*="slotVial"]' },
      { key: "showPhoto", label: "photo", sel: '[class*="slotPhoto"]' },
    ];

    /**
     * Would taking this off actually buy any height?
     *
     * Pieces share rows, so removing the one standing beside a taller
     * neighbour frees nothing and the next pass just takes another. That is
     * how a frame one item over its budget ended up stripped of three.
     */
    const frees = (sel: string) => {
      const el = frame.querySelector(sel) as HTMLElement | null;
      if (!el) return false;
      const r = el.getBoundingClientRect();
      const siblings = [...frame.querySelectorAll('[class*="slot"]')].filter((o) => {
        if (o === el) return false;
        const or = o.getBoundingClientRect();
        // Same row: vertical centres within a few pixels of each other.
        return Math.abs((or.top + or.bottom) / 2 - (r.top + r.bottom) / 2) < 8;
      });
      return siblings.every((o) => o.getBoundingClientRect().height < r.height - 1);
    };

    /**
     * Pick the smallest removal that actually solves it.
     *
     * Taking items off in a fixed order cost two where one would do: on an
     * 8 x 10 the collar frees 25 mm against a 44 mm overflow, so it went and
     * the photo had to follow. The photo frees 74 mm and settles it on its
     * own, leaving the collar on the piece.
     */
    const gapPx = pxPerMm * 7.62;
    const candidates = order
      .filter((o) => config[o.key] && frees(o.sel))
      .map((o) => {
        const el = frame.querySelector(o.sel) as HTMLElement | null;
        return { ...o, freesPx: el ? el.getBoundingClientRect().height + gapPx : 0 };
      })
      .filter((o) => o.freesPx > 0);
    if (candidates.length === 0) return;

    const sufficient = candidates
      .filter((o) => o.freesPx >= overflowPx)
      .sort((a, b) => a.freesPx - b.freesPx)[0];
    const next =
      sufficient ?? [...candidates].sort((a, b) => b.freesPx - a.freesPx)[0];

    setAutoRemoved((prev) => (prev.includes(next.label) ? prev : [...prev, next.label]));
    autoOff.current.add(next.key);
    emit({ [next.key]: false });
  });

  /**
   * The cut footprint of a piece, as CSS the browser can scale itself.
   *
   * The red mark used to be sized from percentages captured when the layout
   * was first seeded. Anything that changed a row's height afterwards — a
   * wrap, a removed photo, a taller vial — left those percentages describing
   * a slot that no longer existed, and the mark stretched into bars and ovals
   * reaching well past the piece it was meant to be marking.
   */
  const cutFootprintVars = (id: "clay" | "vial" | "photo") => {
    const cut = arrangeCutSizes[id as keyof typeof arrangeCutSizes];
    if (!cut) return {};
    return {
      ["--cut-w" as string]: `calc(var(--mfb-in) * ${(cut.wMm / 25.4).toFixed(4)})`,
      ["--cut-h" as string]: `calc(var(--mfb-in) * ${(cut.hMm / 25.4).toFixed(4)})`,
    };
  };

  /**
   * Where the symbol's ink actually sits inside its box.
   *
   * The art is drawn on a square canvas it rarely fills: the paw glyph covers
   * about half the width and sits low, with empty canvas above. Marking the
   * element's box therefore drew a square floating up and to one side of the
   * symbol it was meant to be marking. Measured per symbol, because all 287
   * are framed differently.
   */
  const [symbolInk, setSymbolInk] = useState<Record<string, string> | null>(null);

  useLayoutEffect(() => {
    if (section === "controls") return;
    if (!config.symbolId || config.symbolId === "none") {
      setSymbolInk((cur) => (cur === null ? cur : null));
      return;
    }
    const clear = () => setSymbolInk((cur) => (cur === null ? cur : null));
    const store = (next: Record<string, string>) =>
      setSymbolInk((cur) =>
        cur &&
        cur["--sym-cx"] === next["--sym-cx"] &&
        cur["--sym-cy"] === next["--sym-cy"] &&
        cur["--sym-w"] === next["--sym-w"] &&
        cur["--sym-h"] === next["--sym-h"]
          ? cur
          : next
      );

    /* The breed art is not an inline SVG: it is an image used as a CSS mask
     * (contain, centred), so there is no bounding box to read. It used to be
     * left unmeasured, and the red box and the clearance check both fell back
     * to the whole square canvas, which is far bigger than the dog drawn on
     * it. The image's own opaque pixels give the ink; the same contain/centre
     * maths as the mask puts them on the box. */
    const external = getExternalSymbolAsset(config.symbolId);
    if (external) {
      const host = document.querySelector(
        '[data-frame-box] [class*="engraveSymbol"]'
      ) as HTMLElement | null;
      if (!host) return clear();
      let live = true;
      maskInkBounds(external.src).then((ink) => {
        if (!live) return;
        if (!ink) return clear();
        const W = host.offsetWidth;
        const H = host.offsetHeight;
        if (!(W > 0) || !(H > 0)) return clear();
        const scale = Math.min(W / ink.iw, H / ink.ih);
        const ox = (W - ink.iw * scale) / 2;
        const oy = (H - ink.ih * scale) / 2;
        const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
        store({
          ["--sym-cx"]: pct((ox + ((ink.x0 + ink.x1) / 2) * scale) / W),
          ["--sym-cy"]: pct((oy + ((ink.y0 + ink.y1) / 2) * scale) / H),
          ["--sym-w"]: pct(((ink.x1 - ink.x0) * scale) / W),
          ["--sym-h"]: pct(((ink.y1 - ink.y0) * scale) / H),
        });
      });
      return () => {
        live = false;
      };
    }

    const svg = document.querySelector(
      '[data-frame-box] [class*="engraveSymbol"] svg'
    ) as SVGSVGElement | null;
    if (!svg) return clear();
    const vb = svg.viewBox?.baseVal;
    if (!vb || vb.width <= 0 || vb.height <= 0) return clear();
    let b: DOMRect;
    try {
      b = svg.getBBox();
    } catch {
      return clear();
    }
    if (!(b.width > 0) || !(b.height > 0)) return clear();
    store({
      ["--sym-cx"]: `${(((b.x + b.width / 2 - vb.x) / vb.width) * 100).toFixed(2)}%`,
      ["--sym-cy"]: `${(((b.y + b.height / 2 - vb.y) / vb.height) * 100).toFixed(2)}%`,
      ["--sym-w"]: `${((b.width / vb.width) * 100).toFixed(2)}%`,
      ["--sym-h"]: `${((b.height / vb.height) * 100).toFixed(2)}%`,
    });
  }, [config.symbolId, section, computedSymWCqw, computedSymHCqw]);

  const arrange = useFrameArrange({
    widthMm: frameWMm,
    heightMm: frameHMm,
    layout: config.layoutMm,
    touched: !!config.layoutTouched,
    cutSizes: arrangeCutSizes,
    readOnly,
    onLayoutChange: (next, touched) =>
      emit({
        layoutMm: next,
        layoutTouched: next ? touched || latestConfig.current.layoutTouched : false,
      }),
  });

  // Only the instance that draws the preview can say where things are in it.
  const { measurePlaced } = arrange;
  useEffect(() => {
    if (!showStage) return;
    measureRef.current = measurePlaced;
    return () => {
      if (measureRef.current === measurePlaced) measureRef.current = null;
    };
  }, [showStage, measurePlaced, measureRef]);

  /* The symbol and lettering are placed like every other piece: same drag,
   * same arrow-key nudge, same clash tint. Read once so the style merges below
   * can put each slot's transform back after its own sizing. */
  const symbolSlot = arrange.slotProps("symbol");
  const nameSlot = arrange.slotProps("name");
  const subSlot = arrange.slotProps("sub");

  /** The last thing taken off with a × badge, and the design as it was. */
  const [removed, setRemoved] = useState<{ label: string; before: ModularFrameConfig } | null>(
    null
  );
  useEffect(() => {
    if (!removed) return;
    const timer = window.setTimeout(() => setRemoved(null), 12000);
    return () => window.clearTimeout(timer);
  }, [removed]);

  /**
   * Remove one piece straight from the preview.
   *
   * The element chips below can already toggle these, but a customer looking at
   * the frame wants to act on the thing they are looking at. The chip stays as
   * the way to put it back.
   */
  const removePiece = (key: "showClay" | "showVial" | "showPhoto" | "showCollar", id?: string) => {
    if (!config.layoutTouched) {
      emit({ [key]: false });
      return;
    }
    const nextLayout = id && config.layoutMm ? { ...config.layoutMm } : config.layoutMm;
    if (id && nextLayout) delete nextLayout[id];
    emit({
      [key]: false,
      layoutMm:
        nextLayout && Object.keys(nextLayout).length > 0 ? nextLayout : undefined,
    });
  };

  /** The badge itself — shared so all four pieces behave identically. */
  const pieceDelete = (
    label: string,
    key: "showClay" | "showVial" | "showPhoto" | "showCollar",
    id?: string
  ) => readOnly ? null : (
    <button
      type="button"
      className={styles.pieceDel}
      // Pinned to the artwork's corner, not the flex cell's — the cell is much
      // taller than the image, which left the badge floating in empty space.
      style={
        id === "clay" || id === "vial" || id === "photo"
          ? arrange.badgeStyle(id)
          : undefined
      }
      title={`Remove ${label}`}
      aria-label={`Remove ${label}`}
      // Without this the badge would begin a drag on the piece underneath.
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => {
        e.stopPropagation();
        setRemoved({ label, before: latestConfig.current });
        removePiece(key, id);
      }}
    >
      ×
    </button>
  );

  /**
   * The same badge for what is burned rather than cut: the symbol and the
   * lettering. Every element on the piece can be taken off where it sits.
   */
  const markDelete = (
    label: string,
    patch: Partial<ModularFrameConfig>,
    clearLayoutIds?: string[],
    style?: React.CSSProperties
  ) =>
    readOnly ? null : (
      <button
        type="button"
        className={`${styles.pieceDel} ${styles.markDel}`}
        style={style}
        title={`Remove ${label}`}
        aria-label={`Remove ${label}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setRemoved({ label, before: latestConfig.current });
          if (clearLayoutIds && config.layoutMm) {
            const nextLayout = { ...config.layoutMm };
            for (const id of clearLayoutIds) delete nextLayout[id];
            emit({
              ...patch,
              layoutMm: Object.keys(nextLayout).length > 0 ? nextLayout : undefined,
            });
          } else {
            emit(patch);
          }
        }}
      >
        ×
      </button>
    );

  const outerFrameClass = FRAME_WOOD_CLASS_MAP[activeFrameWood.id];
  const backerSurfaceClass = BACKER_WOOD_CLASS_MAP[activeBackerWood.id];

  const photoSrc = uploadedPhotoUrl || "/images/frame-builder/sample-pet-portrait.jpg";
  const isEngravedPhoto = config.photoFinish === "engraved";

  const topCount =
    (config.showClay ? 1 : 0) + (config.showPhoto ? 1 : 0) + (config.showVial ? 1 : 0);
  const isStackedBand = topCount === 0 || isPortraitOrSquare;
  const nameOn = config.showText && config.showName !== false;
  const subOn = config.showText && config.showSub !== false;
  const subVisible = subOn && Boolean(subLine);
  const symbolVisible = config.showText && config.symbolId !== "none";
  const hasAnything = topCount > 0 || nameOn || subVisible || symbolVisible || config.showCollar;

  const update = (patch: Partial<ModularFrameConfig>) => {
    emit(patch);
  };

  /**
   * An iPhone photo arrives as HEIC, which Chrome and Firefox cannot draw. Converting it
   * before it reaches an <img> is the difference between seeing your dog in the frame and
   * seeing a broken-image icon and concluding the shop doesn't work.
   *
   * The crop step follows because the laser has no white ink: whatever is in the frame
   * gets burned, so a wide shot of a living room becomes a muddy rectangle. Letting the
   * customer choose what matters beats guessing at it later for every order.
   */
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Cleared so that picking the same photo again counts as a new choice.
    e.target.value = "";
    if (!file) return;
    setCropping(null);
    if (file.type === "application/pdf" || /\.pdf$/i.test(file.name)) {
      setPhotoNote("That is a PDF, and the frame needs a picture. Please pick a JPEG, PNG or HEIC photo.");
      return;
    }
    setPhotoNote("Preparing your photo\u2026");
    try {
      const intake = await intakePhoto(file);
      URL.revokeObjectURL(intake.previewUrl);
      const size = checkEngravingDimensions(intake.width, intake.height);
      if (!size.ok) {
        setPhotoNote(`That photo is ${size.reason}`);
        return;
      }
      setPhotoNote(intake.notes.join(" ") || null);
      setCropping(intake.file);
    } catch (err) {
      setCropping(null);
      setPhotoNote(
        err instanceof Error
          ? `We couldn't read that photo: ${err.message}`
          : "We couldn't read that photo. Try a JPEG or PNG."
      );
    }
  };

  /** Puts the finished photo into the frame. Shared by "use this crop" and "keep whole". */
  const applyPhoto = (file: File) => {
    if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    setUploadedPhotoUrl(URL.createObjectURL(file));
    setPhotoFile(file);
    update({ showPhoto: true, customPhotoName: file.name });
    setCropping(null);
  };

  const handleReset = () => {
    if (uploadedPhotoUrl) {
      URL.revokeObjectURL(uploadedPhotoUrl);
      setUploadedPhotoUrl(null);
    }
    setPhotoFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setCropping(null);
    setPhotoNote(null);
    onChange(getModularFrameDefaults(productSlug));
  };

  const collarSrc =
    config.collarStyle === "leather"
      ? "/images/frame-builder/insert-collar-leather.png"
      : "/images/frame-builder/insert-collar-woven.png";

  return (
    <div className={`${styles.root}${readOnly ? ` ${styles.rootReadOnly}` : ""}`}>
      {/* Top Studio Switcher Header + Stage (Left Column) */}
      {showStage && (
        <>
          {!readOnly && (
          <div className={styles.headerBar}>
            <div className={styles.headerLeft}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span className={styles.headerTitle}>
                {viewMode === "builder"
                  ? `Flat Frame Builder · ${dimensions ? dimensions.imperialLabel : "Live"}`
                  : "Workshop Studio Photo"}
              </span>
            </div>
            <div className={styles.headerRight} role="tablist" aria-label="Product view mode">
              {viewMode === "builder" && (
                <button
                  type="button"
                  aria-pressed={showScaleProps}
                  className={`${styles.scaleToggleBtn}${
                    showScaleProps ? ` ${styles.scaleToggleBtnActive}` : ""
                  }`}
                  onClick={() => setShowScaleProps((v) => !v)}
                  title="Show or hide measurements, 5.5″ pen, and 3.37″ credit card"
                >
                  {showScaleProps ? "Hide Scale & Rulers" : "Show Scale & Rulers"}
                </button>
              )}
              {viewMode === "builder" && (
                <button
                  type="button"
                  className={styles.scaleToggleBtn}
                  onClick={handleSaveLook}
                  title="Keep this arrangement for the rest of your visit"
                >
                  {justSaved ? "Saved ✓" : "Save Look"}
                </button>
              )}
              {viewMode === "builder" && looks.length > 0 && (
                <span className={styles.looksWrap}>
                  <button
                    type="button"
                    aria-expanded={looksOpen}
                    className={`${styles.scaleToggleBtn}${
                      looksOpen ? ` ${styles.scaleToggleBtnActive}` : ""
                    }`}
                    onClick={() => setLooksOpen((v) => !v)}
                    title="Go back to a look you saved earlier"
                  >
                    Saved Looks ({looks.length})
                  </button>
                  {looksOpen && (
                    <span className={styles.looksMenu} role="menu">
                      {looks.map((l) => (
                        <span key={l.id} className={styles.looksItem}>
                          <button
                            type="button"
                            role="menuitem"
                            className={styles.looksRestore}
                            onClick={() => {
                              restoreLook(l);
                              setLooksOpen(false);
                            }}
                            title={l.label}
                          >
                            <span className={styles.looksLabel}>{l.label}</span>
                            <span className={styles.looksWhen}>{savedAgo(l.savedAt)}</span>
                          </button>
                          <button
                            type="button"
                            className={styles.looksDel}
                            aria-label={`Forget this look`}
                            title="Forget this look"
                            onClick={() =>
                              setLooks(deleteLook<ModularFrameConfig>(productSlug, l.id))
                            }
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </span>
                  )}
                </span>
              )}
              {viewMode === "builder" && dimensions && arrange.isCustom && (
                <button
                  type="button"
                  className={styles.scaleToggleBtn}
                  onClick={arrange.reset}
                  title="Go back to our automatic arrangement"
                >
                  Auto Layout
                </button>
              )}
              {viewMode === "builder" && (
                <button
                  type="button"
                  aria-pressed={showScaleProps}
                  className={`${styles.scaleToggleBtn}${
                    showScaleProps ? ` ${styles.scaleToggleBtnActive}` : ""
                  }`}
                  onClick={() => setShowScaleProps((v) => !v)}
                  title="Show or hide real-scale ballpoint pen (5.5″) and credit card (3.37″)"
                >
                  {showScaleProps ? "Hide Pen & Card" : "Show Pen & Card"}
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "builder"}
                className={`${styles.modeBtn}${viewMode === "builder" ? ` ${styles.modeBtnActive}` : ""}`}
                onClick={() => onViewModeChange("builder")}
              >
                Flat Builder
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={viewMode === "photo"}
                className={`${styles.modeBtn}${viewMode === "photo" ? ` ${styles.modeBtnActive}` : ""}`}
                onClick={() => onViewModeChange("photo")}
              >
                Studio Photo
              </button>
            </div>
          </div>
          )}

          {/* Main 4:3 Stage: Either Dead-Flat Editable Frame or Studio Photo */}
          {viewMode === "photo" ? (
        <div className="lp-pdp-main-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img decoding="async" src={studioImage} alt={studioAlt} className="lp-pdp-main-img" />
          {badge && <span className="lp-shop-badge">{badge}</span>}
        </div>
      ) : (
        <div
          ref={stageRef}
          className={styles.stage}
          data-depth={depthMode}
          onDragStart={(e) => e.preventDefault()}
          onContextMenu={(e) => e.preventDefault()}
          onMouseMove={(e) => {
            if (depthMode === "flat") return;
            const r = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width;
            const y = (e.clientY - r.top) / r.height;
            // Generous enough that the parallax is obvious without looking seasick.
            setTilt({ rx: (0.5 - y) * 20, ry: (x - 0.5) * 26 });
          }}
          onMouseLeave={() => setTilt(null)}
          style={{
            backgroundImage: `url(${activeWrapPaper.image})`,
            ...(
              {
                "--lp-sx": lightDir === "right" ? -1 : lightDir === "left" ? 1 : 0,
                "--lp-sy": lightDir === "top" ? 0.95 : 0.62,
                ...(tilt
                  ? {
                      "--lp-tilt-x": `${tilt.rx.toFixed(2)}deg`,
                      "--lp-tilt-y": `${tilt.ry.toFixed(2)}deg`,
                    }
                  : {}),
              } as React.CSSProperties
            ),
          }}
          aria-label={`Interactive flat preview: ${formatModularFrameSummary(config)}${
            dimensions ? ` (${dimensions.imperialLabel} ${dimensions.shapeLabel})` : ""
          }`}
        >
          <div className={styles.frameScaler}>
            <div className={styles.scaleScene} style={sceneStyle}>
              {/* Real-scale Ballpoint Pen (Left · 5.5″ / 140 mm height reference) */}
              {showScaleProps && (
                <div
                  className={styles.scalePropSlot}
                  style={{
                    left: `${scaleLayout.pen.leftPct}%`,
                    top: `${scaleLayout.pen.topPct}%`,
                    width: `${scaleLayout.pen.widthPct}%`,
                    height: `${scaleLayout.pen.heightPct}%`,
                  }}
                  title="Ballpoint pen — 5.5″ (140 mm) tall for real height scale"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/scale-cues/ref-pen.png"
                    alt="Ballpoint pen (5.5 inches tall) for height scale"
                    className={styles.scalePropImg}
                    draggable={false}
                  />
                  <span className={styles.scalePropCaption}>5.5″ pen</span>
                </div>
              )}

              {/* Real-scale Credit Card (Below · 3.37″ / 85.6 mm width reference) */}
              {showScaleProps && (
                <div
                  className={styles.scalePropSlot}
                  style={{
                    left: `${scaleLayout.card.leftPct}%`,
                    top: `${scaleLayout.card.topPct}%`,
                    width: `${scaleLayout.card.widthPct}%`,
                    height: `${scaleLayout.card.heightPct}%`,
                  }}
                  title="Standard credit card — 3.37″ (85.6 mm) wide for real width scale"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/scale-cues/ref-card.png"
                    alt="Standard credit card (3.37 inches wide) for width scale"
                    className={styles.scalePropImg}
                    draggable={false}
                  />
                  <span className={styles.scalePropCaption}>3.37″ card</span>
                </div>
              )}

              {/* Keepsake frame positioned in exact millimeter proportion to the pen & card */}
              <div
                className={styles.scalePieceSlot}
                style={{
                  left: `${scaleLayout.piece.leftPct}%`,
                  top: `${scaleLayout.piece.topPct}%`,
                  width: `${scaleLayout.piece.widthPct}%`,
                  height: `${scaleLayout.piece.heightPct}%`,
                  /* One real inch, expressed in container units. Everything
                     physical inside the frame is sized off this. */
                  ["--mfb-frame-w" as string]: frameW,
                  ["--mfb-clay-d" as string]: clayDiscIn,
                  ["--mfb-paw" as string]: inkPawIn,
                  ["--mfb-photo" as string]: photoLongSideMm(frameHMm) / 25.4,
                  ["--mfb-fit" as string]: interiorFit.fitScale,
                }}
                /* The one element whose physical size is known exactly, so the
                   arrange maths can calibrate millimetres from it instead of
                   assuming what the interior spans. */
                data-frame-box="true"
              >
                {/* Architectural Dimension Callouts hugging exact physical frame edges */}
                {dimensions && showScaleProps && (
                  <>
                    <div className={styles.dimTop} aria-hidden="true">
                      <span className={`${styles.dimLineH} ${styles.dimLineHLeft}`} />
                      <span className={styles.dimPill}>
                        {dimensions.widthIn}″ · {dimensions.widthMm} mm
                      </span>
                      <span className={`${styles.dimLineH} ${styles.dimLineHRight}`} />
                    </div>
                    <div className={styles.dimRight} aria-hidden="true">
                      <span className={`${styles.dimLineV} ${styles.dimLineVTop}`} />
                      <span className={styles.dimPillV}>
                        {dimensions.heightIn}″ · {dimensions.heightMm} mm
                      </span>
                      <span className={`${styles.dimLineV} ${styles.dimLineVBot}`} />
                    </div>
                  </>
                )}

                {/* True-ratio solid hardwood outer frame (real 9-slice mitered gallery molding) */}
                <div className={styles.frameTiltWrap}>
                <div ref={frameBoxRef} className={`${styles.frameWoodBox} ${outerFrameClass}`}>
                  <div className={`${styles.frameInteriorSurface} ${backerSurfaceClass}`}>
                    {/* Modular interior backplate */}
                    <div
                      ref={arrange.interiorRef}
                      {...arrange.interiorProps}
                      className={`${styles.interior}${!config.showCollar ? ` ${styles.interiorCompact}` : ""}`}
                    >
                      {/* Alignment guides. Drawn inside the interior so they
                          span exactly the area a piece can occupy, and keyed by
                          position so a guide that moves re-runs its fade. */}
                      {arrange.guides.xPct.map((pct) => (
                        <span
                          key={`gx-${pct.toFixed(2)}`}
                          className={`${styles.alignGuide} ${styles.alignGuideV}`}
                          style={{ left: `${pct}%` }}
                          aria-hidden="true"
                        />
                      ))}
                      {arrange.guides.yPct.map((pct) => (
                        <span
                          key={`gy-${pct.toFixed(2)}`}
                          className={`${styles.alignGuide} ${styles.alignGuideH}`}
                          style={{ top: `${pct}%` }}
                          aria-hidden="true"
                        />
                      ))}

                      {!hasAnything && (
                        <p
                          className={`${styles.emptyFrameNote} ${
                            isDarkBacker ? styles.engraveWalnut : styles.engraveBirch
                          }`}
                        >
                          Toggle any keepsake element below to compose your frame
                        </p>
                        )}

                        {/* TOP DISPLAY ROW: Clay Paw, Fur Vial, Framed Pet Photo */}
                        {topCount > 0 && (
                          <div
                            className={`${styles.topRow}${config.swapSides ? ` ${styles.topRowSwapped}` : ""}${
                              interiorFit.rowCount > 1 ? ` ${styles.topRowWrap}` : ""
                            }`}
                          >
                            {config.showClay && (
                              <div
                                {...arrange.slotProps("clay")}
                                style={{
                                  ...(arrange.slotProps("clay").style ?? {}),
                                  ...cutFootprintVars("clay"),
                                }}
                                className={`${styles.slot} ${styles.slotClay}${topCount === 1 ? ` ${styles.slotClaySolo}` : ""
                                  }${topCount === 3 ? ` ${styles.slotClayTriple}` : ""}`}
                              >
                                {pieceDelete("the paw print", "showClay", "clay")}
                                {config.pawMode === "clay" ? (
                                  <div className={styles.clayRecess}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/frame-builder/insert-clay-paw.png"
                                      alt="Clinic clay paw print disc"
                                      className={styles.clayDiscImg}
                                      draggable={false}
                                    />
                                    {showScaleProps && dimensions?.clayDiscIn && (
                                      <span className={styles.claySizeTag} aria-hidden="true">
                                        {dimensions.clayDiscIn}″ Ø
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <div
                                    className={`${styles.inkPawDisc} ${isDarkBacker
                                      ? styles.inkPawDiscWalnut
                                      : styles.inkPawDiscBirch
                                      }`}
                                  >
                                    <EngravingSymbolSvg id="paw" className={styles.inkPawSvg} />
                                  </div>
                                )}
                              </div>
                            )}

                            {config.showVial && (
                              <div
                                {...arrange.slotProps("vial")}
                                className={`${styles.slot} ${styles.slotVial}${
                                  topCount === 1 ? ` ${styles.slotVialSolo}` : ""
                                }${isTwineFurBox ? ` ${styles.slotVialTwineBox}` : ""}`}
                                // True physical scale, so picking a size
                                // actually changes what you are looking at.
                                data-vial={activeVial.id}
                                style={{
                                  ...(arrange.slotProps("vial").style ?? {}),
                                  ...cutFootprintVars("vial"),
                                  ["--vial-w" as string]: `${vialWidthCqw.toFixed(2)}cqw`,
                                  ["--vial-h" as string]: `${vialHeightCqw.toFixed(2)}cqw`,
                                }}
                              >
                                {pieceDelete("the fur vial", "showVial", "vial")}
                                {isTwineFurBox ? (
                                  <div
                                    className={styles.furTwineBox}
                                    aria-label="3-stepped recessed wood shadow box holding a twine-tied lock of pet fur"
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={
                                        isDarkBacker
                                          ? "/images/frame-builder/insert-fur-twine-walnut.jpg"
                                          : "/images/frame-builder/insert-fur-twine-birch.jpg"
                                      }
                                      alt="3-stepped recessed wood shadow box holding a lock of pet fur tied with natural twine"
                                      className={styles.furTwinePhoto}
                                      style={
                                        config.backerWood === "charcoal"
                                          ? { filter: "saturate(0.35) brightness(0.72) contrast(1.1)" }
                                          : undefined
                                      }
                                      draggable={false}
                                    />
                                    <span className={styles.furTwineRimOverlay} aria-hidden="true" />
                                  </div>
                                ) : (
                                  <div className={styles.vialPocket}>
                                    {/* Flush on wood: soft raking studio cast shadow + subtle glass caustic */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/frame-builder/insert-fur-vial.png?v=2"
                                      alt=""
                                      aria-hidden="true"
                                      className={styles.vialCastShadow}
                                      draggable={false}
                                    />
                                    <span className={styles.vialCausticGlow} aria-hidden="true" />
                                    {/* Flush in wood: crisp dark laser-cut charred bottle pocket rim */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/frame-builder/insert-fur-vial.png?v=2"
                                      alt=""
                                      aria-hidden="true"
                                      className={styles.vialKerfCavity}
                                      draggable={false}
                                    />
                                    {/* Proud (+7mm): actual corked glass fur vial standing out of the pocket */}
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/frame-builder/insert-fur-vial.png?v=2"
                                      alt="Corked glass fur keepsake vial nestled in a bottle-shaped recessed wood pocket"
                                      className={styles.vialImg}
                                      draggable={false}
                                    />
                                    {/* The bottle is the only insert sold in
                                        several sizes, and the control that
                                        changes it sits a long way down the
                                        page. Without this nothing on the piece
                                        says a size was chosen, or that it
                                        could be a different one. */}
                                    {showScaleProps && (
                                      <button
                                        type="button"
                                        className={styles.vialSizeTag}
                                        title={`${activeVial.label} — click to change size`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          const el = document.getElementById("lp-vial-size");
                                          el?.scrollIntoView({ behavior: "smooth", block: "center" });
                                          el?.querySelector<HTMLButtonElement>(
                                            'button[aria-pressed="true"]'
                                          )?.focus({ preventScroll: true });
                                        }}
                                      >
                                        {activeVial.label.split(" · ")[0]}
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}

                            {config.showPhoto && (
                              <div
                                {...arrange.slotProps("photo")}
                                style={{
                                  ...(arrange.slotProps("photo").style ?? {}),
                                  ...cutFootprintVars("photo"),
                                }}
                                className={`${styles.slot} ${styles.slotPhoto}${topCount === 1 ? ` ${styles.slotPhotoSolo}` : ""
                                  }${topCount === 3 ? ` ${styles.slotPhotoTriple}` : ""}`}
                              >
                                {pieceDelete("the photo", "showPhoto", "photo")}
                                {isEngravedPhoto ? (
                                  <div className={styles.photoWrap}>
                                    <LaserEngravedPhoto
                                      photoSrc={photoSrc}
                                      shape={engravedShapeFor(config.photoFrameStyle)}
                                      darkWood={isDarkBacker}
                                    />
                                  </div>
                                ) : (
                                <div
                                  className={`${styles.photoWrap}${config.photoFrameStyle === "oval" ? ` ${styles.photoWrapOval}` : ""
                                    }${config.photoFrameStyle === "arch" ? ` ${styles.photoWrapArch}` : ""}`}
                                >
                                  <span
                                    className={styles.photoCastShadow}
                                    style={{
                                      borderRadius:
                                        config.photoFrameStyle === "circle" ||
                                        config.photoFrameStyle === "oval"
                                          ? "50%"
                                          : config.photoFrameStyle === "arch"
                                            ? "50% 50% 4% 4%"
                                            : config.photoFrameStyle === "rounded"
                                              ? "16%"
                                              : "0%",
                                    }}
                                    aria-hidden="true"
                                  />
                                  <div className={styles.photoProudLayer}>
                                    <FramedPetPhoto
                                      photoSrc={photoSrc}
                                      styleType={config.photoFrameStyle}
                                      finishId={config.photoFrameFinish}
                                    />
                                  </div>
                                </div>
                                )}
                              </div>
                            )}
                          </div>
                        )}

                        {/* MIDDLE LASER-ENGRAVED OR RAISED 3D INSCRIPTION BAND */}
                        {config.showText && (
                          <div
                            className={`${styles.engraveBand} ${isRaised
                              ? styles.engraveBandRaised
                              : isDarkBacker
                                ? styles.engraveWalnut
                                : styles.engraveBirch
                              }${isStackedBand ? ` ${styles.engraveBandStacked}` : ""}`}
                            style={{
                              gap: isStackedBand ? "0.9cqw" : "1.2cqw",
                              transform: verticalNudge !== 0 ? `translateY(${verticalNudge}%)` : undefined,
                            }}
                          >
                            {config.symbolId !== "none" && (
                              <span
                                className={`${styles.engraveSymbol} ${isRaised
                                  ? isDarkBacker
                                    ? styles.engraveSubEngravedWalnut
                                    : styles.engraveSubEngravedBirch
                                  : ""
                                  }`}
                                {...symbolSlot}
                                style={{
                                  ...(symbolInk ?? {}),
                                  width: computedSymWCqw,
                                  height: computedSymHCqw,
                                  marginBottom: isStackedBand && symbolGap !== 0 ? `${symbolGap.toFixed(1)}cqw` : undefined,
                                  marginRight: !isStackedBand && symbolGap !== 0 ? `${symbolGap.toFixed(1)}cqw` : undefined,
                                  // Appliqué is a piece of wood glued on, not a
                                  // burn. RaisedWoodSymbol below renders it the
                                  // way the raised name is rendered — grain
                                  // clipped to the shape over an extruded
                                  // sidewall — so the depth and the texture are
                                  // its own and nothing is applied here.
                                  ...(symbolIsRaised
                                    ? { opacity: 1 }
                                    : { opacity: burnOpacity, filter: burnFilter }),
                                  // The drag offset and cursor come from the
                                  // slot, and must not be lost to the merge.
                                  ...symbolSlot.style,
                                }}
                                data-ink={symbolInk ? "true" : undefined}
                              >
                                {/* The art must stay a direct child with a real box:
                                    the arrange code measures the first non-button
                                    child. A display:contents wrapper measured 0x0,
                                    and once the symbol had been dragged that sent
                                    the re-measure round forever (maximum update
                                    depth exceeded). */}
                                {symbolIsRaised ? (
                                  <RaisedWoodSymbol
                                    id={config.symbolId}
                                    finish={activeRaisedFinish}
                                    shadowConfig={activeRaisedShadow}
                                  />
                                ) : (
                                  <EngravingSymbolSvg id={config.symbolId} />
                                )}
                                {markDelete(
                                  "the symbol",
                                  !nameOn && !subVisible
                                    ? { symbolId: "none", showText: false }
                                    : { symbolId: "none" },
                                  ["symbol"]
                                )}
                              </span>
                            )}
                            {nameOn && (isRaised ? (
                              <RaisedWoodText
                                text={displayName}
                                finish={activeRaisedFinish}
                                shadowConfig={activeRaisedShadow}
                                strokeThicknessPx={strokeThickness}
                                slotProps={nameSlot}
                                badge={markDelete(
                                  "the pet name",
                                  !subVisible && !symbolVisible
                                    ? { showName: false, showText: false }
                                    : { showName: false },
                                  ["name"]
                                )}
                                className={styles.engraveName}
                                textStyle={{
                                  fontFamily: activeFont.familyCss,
                                  fontWeight: activeFont.weight,
                                  textTransform: effectiveTransform,
                                  letterSpacing: effectiveLetterSpacing,
                                  lineHeight: effectiveLineHeight,
                                  fontSize: computedNameCqw,
                                }}
                              />
                            ) : (
                              <span
                                {...nameSlot}
                                className={styles.engraveName}
                                style={{
                                  fontFamily: activeFont.familyCss,
                                  fontWeight: activeFont.weight,
                                  textTransform: effectiveTransform,
                                  letterSpacing: effectiveLetterSpacing,
                                  lineHeight: effectiveLineHeight,
                                  opacity: burnOpacity,
                                  filter: burnFilter,
                                  ...engravedStrokeStyle,
                                  fontSize: computedNameCqw,
                                  ...nameSlot.style,
                                }}
                              >
                                {markDelete(
                                  "the pet name",
                                  !subVisible && !symbolVisible
                                    ? { showName: false, showText: false }
                                    : { showName: false },
                                  ["name"]
                                )}
                                {displayName}
                              </span>
                            ))}
                            {nameOn && subVisible && topCount > 0 && !isPortraitOrSquare && !config.layoutMm?.name && !config.layoutMm?.sub && (
                              <span
                                className={`${styles.engraveDivider} ${isRaised && !subIsRaised
                                  ? isDarkBacker
                                    ? styles.engraveSubEngravedWalnut
                                    : styles.engraveSubEngravedBirch
                                  : ""
                                  }`}
                                style={{ opacity: burnOpacity }}
                                aria-hidden="true"
                              />
                            )}
                            {subVisible && (subIsRaised ? (
                              <RaisedWoodText
                                text={subLine}
                                finish={activeRaisedFinish}
                                shadowConfig={activeRaisedShadow}
                                strokeThicknessPx={strokeThickness}
                                slotProps={subSlot}
                                badge={markDelete(
                                  "the dates and quote",
                                  !nameOn && !symbolVisible
                                    ? { showSub: false, showText: false }
                                    : { showSub: false },
                                  ["sub"]
                                )}
                                className={`${styles.engraveSub} ${styles.engraveNameRaised}`}
                                textStyle={{
                                  fontFamily: activeSubFont.familyCss,
                                  fontWeight: activeSubFont.weight,
                                  lineHeight: SUB_LINE_HEIGHT_EM,
                                  fontSize: computedSubCqw,
                                  letterSpacing: effectiveSubLetterSpacing,
                                  marginTop: isStackedBand && subGap !== 0 ? `${subGap.toFixed(1)}cqw` : undefined,
                                  marginLeft: !isStackedBand && subGap !== 0 ? `${subGap.toFixed(1)}cqw` : undefined,
                                }}
                              />
                            ) : (
                              <span
                                {...subSlot}
                                className={`${styles.engraveSub} ${isRaised
                                  ? isDarkBacker
                                    ? styles.engraveSubEngravedWalnut
                                    : styles.engraveSubEngravedBirch
                                  : ""
                                  }`}
                                style={{
                                  fontFamily: activeSubFont.familyCss,
                                  fontWeight: activeSubFont.weight,
                                  lineHeight: SUB_LINE_HEIGHT_EM,
                                  fontSize: computedSubCqw,
                                  letterSpacing: effectiveSubLetterSpacing,
                                  marginTop: isStackedBand && subGap !== 0 ? `${subGap.toFixed(1)}cqw` : undefined,
                                  marginLeft: !isStackedBand && subGap !== 0 ? `${subGap.toFixed(1)}cqw` : undefined,
                                  opacity: burnOpacity,
                                  filter: burnFilter,
                                  ...subSlot.style,
                                }}
                              >
                                {markDelete(
                                  "the dates and quote",
                                  !nameOn && !symbolVisible
                                    ? { showSub: false, showText: false }
                                    : { showSub: false },
                                  ["sub"]
                                )}
                                {subLine}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* BOTTOM HORIZONTAL SLOTTED COLLAR */}
                        {config.showCollar && (
                          <div className={styles.collarRow}>
                            {pieceDelete("the collar strap", "showCollar")}
                            <div {...arrange.collarProps()} className={styles.collarWrap}>
                              <span className={styles.collarSlotLeft} aria-hidden="true" />
                              {/* Flush on wood: raking directional shadow cast by the proud collar */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={collarSrc}
                                alt=""
                                aria-hidden="true"
                                className={styles.collarCastShadow}
                                draggable={false}
                              />
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={collarSrc}
                                alt={
                                  config.collarStyle === "leather"
                                    ? "Mounted leather pet collar"
                                    : "Mounted woven pet collar"
                                }
                                className={styles.collarImg}
                                draggable={false}
                              />
                              <span className={styles.collarSlotRight} aria-hidden="true" />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                </div>
              </div>
              </div>

              {/* Real-time HTML5 JS Canvas Gift Wrapping Overlay */}
              <KeepsakeWrapCanvas
                paperId={wrapPaperId}
                ribbonId={activeWrapPaper.recommendedRibbon}
                boxFraction={boxFraction}
                petName={displayName}
                playSignal={wrapPlaySignal}
                pauseSignal={wrapPauseSignal}
                unwrapSignal={wrapUnwrapSignal}
                manualProgress={wrapManual}
                onProgressChange={setWrapProgress}
                onPlayingChange={setWrapPlaying}
              />

              {!readOnly && (
                <>
                  <div className={styles.stageDepthControls} role="group" aria-label="3D wood depth and studio lighting">
                    <button
                      type="button"
                      className={`${styles.stageMiniBtn}${depthMode === "lit" ? ` ${styles.stageMiniBtnActive}` : ""}`}
                      onClick={() => setDepthMode((m) => (m === "lit" ? "flat" : "lit"))}
                      title="Toggle real millimeter 3D parallax depth and laser-cut wood shadows"
                    >
                      {depthMode === "lit" ? "3D Depth: On" : "3D Depth: Flat"}
                    </button>
                    {depthMode === "lit" && (
                      <button
                        type="button"
                        className={styles.stageMiniBtn}
                        onClick={() =>
                          setLightDir((d) => (d === "right" ? "left" : d === "left" ? "top" : "right"))
                        }
                        title="Cycle studio raking light angle"
                      >
                        Light: {lightDir === "right" ? "Right" : lightDir === "left" ? "Left" : "Top"}
                      </button>
                    )}
                  </div>

                  <div className={styles.stageBottomRight}>
                    <button
                      type="button"
                      aria-pressed={showScaleProps}
                      className={`${styles.stageScaleBtn}${
                        showScaleProps ? ` ${styles.stageScaleBtnActive}` : ""
                      }`}
                      onClick={() => setShowScaleProps((v) => !v)}
                      title="Show or hide measurements, 5.5″ pen, and 3.37″ credit card"
                    >
                      {showScaleProps ? "Hide Scale & Rulers" : "Show Scale & Rulers"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {!readOnly && viewMode === "builder" && removed && (
            <p className={styles.undoNote} role="status">
              {`You took off ${removed.label}.`}
              <button
                type="button"
                className={styles.restoreBtn}
                onClick={() => {
                  onChange(removed.before);
                  setRemoved(null);
                }}
              >
                Undo
              </button>
            </p>
          )}

          {!readOnly && viewMode === "builder" && restorable.length > 0 && autoRemoved.length === 0 && (
            <p className={styles.arrangeWarn} role="status">
              {`This size has room for the ${restorable
                .map((k) =>
                  k === "showCollar" ? "collar" : k === "showPhoto" ? "photo" : "fur vial"
                )
                .join(" and the ")} again. `}
              <button type="button" className={styles.restoreBtn} onClick={restoreRemoved}>
                Put it back
              </button>
            </p>
          )}

          {!readOnly && viewMode === "builder" && autoRemoved.length > 0 && (
            <p className={styles.arrangeWarn} role="status">
              {`There is not room on a ${dimensions?.widthIn ?? ""}″ × ${
                dimensions?.heightIn ?? ""
              }″ for the ${autoRemoved.join(" or the ")} alongside everything else, so ${
                autoRemoved.length > 1 ? "they were" : "it was"
              } taken off. A larger size fits more.`}
            </p>
          )}

          {!readOnly && viewMode === "builder" && arrange.warning && (
            <p className={styles.arrangeWarn} role="status">
              {arrange.warning}
            </p>
          )}

          {/* Exact Selected Physical Dimensions Bar */}
          {!readOnly && viewMode === "builder" && dimensions && (
            <div className={styles.measureBar}>
              <span>
                <strong>Selected size:</strong> {dimensions.imperialLabel} ({dimensions.metricLabel}) ·{" "}
                {dimensions.shapeLabel}
                {config.showClay && config.pawMode === "clay" && dimensions.clayDiscIn
                  ? ` · Clay recess: ${dimensions.clayDiscIn}″ Ø (${dimensions.clayDiscMm} mm)`
                  : ""}
              </span>
              {config.showText && estNameHeightIn && estNameHeightMm && (
                <span className={styles.measureBadge}>
                  Name ≈ {estNameHeightIn}″ ({estNameHeightMm} mm) tall
                  {letteringLimited ? " · the largest that fits here" : ""}
                </span>
              )}
              {(config.showClay || config.showVial || config.showPhoto) && (
                <span
                  className={`${styles.measureBadge}${interiorFit.fits ? "" : ` ${styles.measureBadgeWarn}`}`}
                  title={
                    interiorFit.fits
                      ? "The inserts fit the opening at their true physical size."
                      : "The inserts are wider than the opening. Shown compressed — this will not assemble."
                  }
                >
                  {interiorFit.fits
                    ? `Contents ${interiorFit.requiredWidthIn}″ in a ${interiorFit.openingWidthIn}″ opening · ${interiorFit.slackIn}″ to spare`
                    : `Won't fit — contents ${interiorFit.requiredWidthIn}″ vs ${interiorFit.openingWidthIn}″ opening · over by ${interiorFit.overflowIn}″`}
                </span>
              )}
            </div>
          )}
        </>
      )}

      {/* INTERACTIVE CONTROLS (Right Column alongside Size & Engraving Inputs) */}
      {showControls && (viewMode === "builder" || section === "controls") && (
        <>
          <div
            className={styles.controls}
            style={section === "controls" ? { borderTop: "none" } : undefined}
          >
            {/* 1. Add or Remove Keepsake Elements — only where there is a real choice */}
            {optionalElementCount(caps) > 0 && (
              <div className={styles.controlRow}>
                <div className={styles.controlHead}>
                  <span className={styles.controlLabel}>Add or remove elements</span>
                  <span className={styles.controlHint}>
                    {arrange.isCustom
                      ? "Your own layout — drag to adjust, or Auto Layout to reset"
                      : "Layout adjusts automatically · drag any piece to place it yourself"}
                  </span>

                </div>
                <div className={styles.chipRow}>
                  {caps.clay && (
                    <button
                      type="button"
                      aria-pressed={config.showClay}
                      className={`${styles.toggleChip}${config.showClay ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() => update({ showClay: !config.showClay })}
                    >
                      <span className={styles.chipCheck}>{config.showClay ? "✓" : ""}</span>
                      Paw Print
                    </button>
                  )}
                  {caps.photo && (
                    <button
                      type="button"
                      aria-pressed={config.showPhoto && !isEngravedPhoto}
                      className={`${styles.toggleChip}${config.showPhoto && !isEngravedPhoto ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() =>
                        config.showPhoto && !isEngravedPhoto
                          ? update({ showPhoto: false })
                          : update({ showPhoto: true, photoFinish: "printed" })
                      }
                    >
                      <span className={styles.chipCheck}>{config.showPhoto && !isEngravedPhoto ? "✓" : ""}</span>
                      Pet Photo
                    </button>
                  )}
                  {caps.photo && (
                    <button
                      type="button"
                      aria-pressed={config.showPhoto && isEngravedPhoto}
                      title="Your pet's photo burned straight into the wood with the laser"
                      className={`${styles.toggleChip}${config.showPhoto && isEngravedPhoto ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() =>
                        config.showPhoto && isEngravedPhoto
                          ? update({ showPhoto: false })
                          : update({
                              showPhoto: true,
                              photoFinish: "engraved",
                              photoFrameStyle: engravedShapeFor(config.photoFrameStyle),
                            })
                      }
                    >
                      <span className={styles.chipCheck}>{config.showPhoto && isEngravedPhoto ? "✓" : ""}</span>
                      Engraved Photo
                    </button>
                  )}
                  {caps.collar && (
                    <button
                      type="button"
                      aria-pressed={config.showCollar}
                      className={`${styles.toggleChip}${config.showCollar ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() => update({ showCollar: !config.showCollar })}
                    >
                      <span className={styles.chipCheck}>{config.showCollar ? "✓" : ""}</span>
                      Collar Slot
                    </button>
                  )}
                  {caps.vial && (
                    <button
                      type="button"
                      aria-pressed={config.showVial}
                      className={`${styles.toggleChip}${config.showVial ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() => update({ showVial: !config.showVial })}
                    >
                      <span className={styles.chipCheck}>{config.showVial ? "✓" : ""}</span>
                      Fur Vial
                    </button>
                  )}
                  {caps.text && (
                    <>
                      <button
                        type="button"
                        aria-pressed={nameOn}
                        className={`${styles.toggleChip}${nameOn ? ` ${styles.toggleChipActive}` : ""}`}
                        onClick={() =>
                          nameOn
                            ? update(
                                !subOn && !symbolVisible
                                  ? { showName: false, showText: false }
                                  : { showName: false }
                              )
                            : update({
                                showText: true,
                                showName: true,
                                ...(config.showText ? {} : { showSub: config.showSub ?? false }),
                              })
                        }
                      >
                        <span className={styles.chipCheck}>{nameOn ? "✓" : ""}</span>
                        Pet Name
                      </button>
                      <button
                        type="button"
                        aria-pressed={subOn}
                        className={`${styles.toggleChip}${subOn ? ` ${styles.toggleChipActive}` : ""}`}
                        onClick={() =>
                          subOn
                            ? update(
                                !nameOn && !symbolVisible
                                  ? { showSub: false, showText: false }
                                  : { showSub: false }
                              )
                            : update({
                                showText: true,
                                showSub: true,
                                ...(config.showText ? {} : { showName: config.showName ?? false }),
                              })
                        }
                      >
                        <span className={styles.chipCheck}>{subOn ? "✓" : ""}</span>
                        Dates &amp; Quote
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* 2. Picture Frame Style & Finish (when Photo is active) */}
            {config.showPhoto && (
              <div className={styles.controlRow}>
                <div className={styles.controlHead}>
                  <span className={styles.controlLabel}>Pet photo finish</span>
                  <span className={styles.controlHint}>
                    {isEngravedPhoto
                      ? isDarkBacker
                        ? "Burned into the wood · reads faintly on dark wood, best on Birch or Maple"
                        : "Burned straight into the wood · no print, no frame"
                      : "Photo print behind a laser-cut frame"}
                  </span>
                </div>
                <div className={styles.chipRow} role="group" aria-label="Choose how the pet photo is made">
                  <button
                    type="button"
                    aria-pressed={!isEngravedPhoto}
                    className={`${styles.pillBtn}${!isEngravedPhoto ? ` ${styles.pillBtnActive}` : ""}`}
                    onClick={() => update({ photoFinish: "printed" })}
                  >
                    Printed &amp; framed
                  </button>
                  <button
                    type="button"
                    aria-pressed={isEngravedPhoto}
                    className={`${styles.pillBtn}${isEngravedPhoto ? ` ${styles.pillBtnActive}` : ""}`}
                    onClick={() =>
                      update({
                        photoFinish: "engraved",
                        photoFrameStyle: engravedShapeFor(config.photoFrameStyle),
                      })
                    }
                  >
                    Laser-engraved into wood
                  </button>
                </div>
                <div className={styles.controlHead} style={{ marginTop: 8 }}>
                  <span className={styles.controlLabel}>
                    {isEngravedPhoto ? "Engraving shape" : "Picture frame style"}
                  </span>
                  <span className={styles.controlHint}>
                    {isEngravedPhoto
                      ? "Upload a clear, close-up photo for the sharpest burn"
                      : "Laser-cut hardwood & mat options"}
                  </span>
                </div>
                <div className={styles.chipRow}>
                  {PHOTO_FRAME_STYLES.filter(
                    (st) => !isEngravedPhoto || engravedShapeFor(st.id) === st.id
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      aria-pressed={config.photoFrameStyle === st.id}
                      className={`${styles.pillBtn}${config.photoFrameStyle === st.id ? ` ${styles.pillBtnActive}` : ""
                        }`}
                      onClick={() => update({ photoFrameStyle: st.id })}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                {!isEngravedPhoto && config.photoFrameStyle !== "frameless" && (
                  <div className={styles.swatchRow} style={{ marginTop: 4 }}>
                    {PHOTO_FRAME_FINISHES.map((fin) => (
                      <button
                        key={fin.id}
                        type="button"
                        aria-pressed={config.photoFrameFinish === fin.id}
                        className={`${styles.swatchBtn}${config.photoFrameFinish === fin.id ? ` ${styles.swatchBtnActive}` : ""
                          }`}
                        onClick={() => update({ photoFrameFinish: fin.id })}
                      >
                        <span
                          className={styles.swatchDot}
                          style={{ background: fin.swatch }}
                          aria-hidden="true"
                        />
                        {fin.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 3A. Outer Frame Wood Molding */}
            <div className={styles.controlRow}>
              <div className={styles.controlHead}>
                <span className={styles.controlLabel}>Frame wood (outer molding)</span>
                <span className={styles.controlHint}>
                  {activeFrameWood.label} · {activeFrameWood.profile}
                </span>
              </div>
              <div className={styles.swatchRow} role="group" aria-label="Choose outer frame wood">
                {FRAME_WOODS.map((fw) => (
                  <button
                    key={fw.id}
                    type="button"
                    aria-pressed={config.frameWood === fw.id}
                    className={`${styles.swatchBtn}${
                      config.frameWood === fw.id ? ` ${styles.swatchBtnActive}` : ""
                    }`}
                    onClick={() =>
                      update({
                        frameWood: fw.id,
                        outerFinish:
                          fw.id === "charcoal"
                            ? "charcoal-birch"
                            : config.backerWood === "walnut"
                              ? "solid-walnut"
                              : "walnut-birch",
                      })
                    }
                  >
                    <span
                      className={styles.swatchDot}
                      style={{ background: fw.swatch }}
                      aria-hidden="true"
                    />
                    {fw.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3B. Interior Background Wood (Backer Board) */}
            <div className={styles.controlRow}>
              <div className={styles.controlHead}>
                <span className={styles.controlLabel}>Background wood (backer board)</span>
                <span className={styles.controlHint}>{activeBackerWood.label}</span>
              </div>
              <div
                className={styles.swatchRow}
                role="group"
                aria-label="Choose interior background wood"
              >
                {BACKER_WOODS.map((bw) => (
                  <button
                    key={bw.id}
                    type="button"
                    aria-pressed={config.backerWood === bw.id}
                    className={`${styles.swatchBtn}${
                      config.backerWood === bw.id ? ` ${styles.swatchBtnActive}` : ""
                    }`}
                    onClick={() =>
                      update({
                        backerWood: bw.id,
                        outerFinish:
                          bw.id === "walnut"
                            ? "solid-walnut"
                            : config.frameWood === "charcoal"
                              ? "charcoal-birch"
                              : "walnut-birch",
                      })
                    }
                  >
                    <span
                      className={styles.swatchDot}
                      style={{ background: bw.swatch }}
                      aria-hidden="true"
                    />
                    {bw.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3C. Paw / Fur / Collar Insert Options */}
            {(config.showClay || config.showVial || config.showCollar) && (
              <div className={styles.controlRow}>
                <div className={styles.controlHead}>
                  <span className={styles.controlLabel}>Insert style options</span>
                  {config.showVial && (
                    <span className={styles.controlHint}>
                      Fur: {isTwineFurBox ? "Stepped Twine Shadow Box" : "Corked Glass Vial"}
                    </span>
                  )}
                </div>
                <div className={styles.chipRow}>
                  {config.showClay && (
                    <button
                      type="button"
                      className={styles.pillBtn}
                      onClick={() =>
                        update({ pawMode: config.pawMode === "clay" ? "ink" : "clay" })
                      }
                      title="Switch between physical clinic clay disc and engraved ink paw"
                    >
                      Paw: {config.pawMode === "clay" ? "Clay Disc" : "Engraved Ink"}
                    </button>
                  )}

                  {config.showVial && (
                    <>
                      <button
                        type="button"
                        aria-pressed={!isTwineFurBox}
                        className={`${styles.pillBtn}${!isTwineFurBox ? ` ${styles.pillBtnActive}` : ""}`}
                        onClick={() => update({ furStyle: "vial" })}
                        title="Corked glass fur vial in a laser-cut bottle pocket"
                      >
                        Fur: Glass Vial
                      </button>
                      <button
                        type="button"
                        aria-pressed={isTwineFurBox}
                        className={`${styles.pillBtn}${isTwineFurBox ? ` ${styles.pillBtnActive}` : ""}`}
                        onClick={() => update({ furStyle: "twine-box" })}
                        title="3-stepped recessed wood shadow box with twine-tied fur lock"
                      >
                        Fur: Twine Shadow Box
                      </button>
                    </>
                  )}

                  {config.showCollar && (
                    <button
                      type="button"
                      className={styles.pillBtn}
                      onClick={() =>
                        update({
                          collarStyle: config.collarStyle === "woven" ? "leather" : "woven",
                        })
                      }
                      title="Preview with leather or woven fabric collar"
                    >
                      Collar: {config.collarStyle === "leather" ? "Leather" : "Woven"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Fur vial size. Only the sizes cork vials are actually sold
                in, filtered to those that fit this frame's recess. */}
            {config.showVial && vialOptions.length > 0 && (
              <div className={styles.controlRow} id="lp-vial-size">
                <div className={styles.controlHead}>
                  <span className={styles.controlLabel}>Fur vial size</span>
                  <span className={styles.controlHint}>
                    Pocket cut {vialPocket.widthMm} × {vialPocket.heightMm} mm
                  </span>
                </div>
                <div className={styles.chipRow} role="group" aria-label="Choose fur vial size">
                  {vialOptions.map((v) => {
                    const active = activeVial.id === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        aria-pressed={active}
                        className={`${styles.pillBtn}${active ? ` ${styles.pillBtnActive}` : ""}`}
                        onClick={() => update({ vialSizeId: v.id })}
                        title={v.note}
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
                <span className={styles.controlHint}>{activeVial.note}</span>
              </div>
            )}

            {/* 4. Symbols, Lettering Style (Engraved vs Raised 3D Wood), Sizes & Fonts */}
            {caps.text && (
              <div className={styles.engraveDividerSection}>
                {/* Engraving Symbol Grid */}
                <div className={styles.controlRow}>
                  <EngravingSymbolPicker
                    value={config.symbolId}
                    onChange={(id) =>
                      update(
                        config.showText
                          ? { symbolId: id }
                          : { symbolId: id, showText: true, showName: false, showSub: false }
                      )
                    }
                    symbolScale={config.symbolScale}
                    onSymbolScaleChange={(v) => update({ symbolScale: v })}
                    variant="frame"
                  />
                </div>

                {config.showText && (
                  <>
                    {/* Serif, Sans-Serif, Cursive & Boutique Font Selector */}
                    <div className={styles.fontRows}>
                      {(
                        [
                          { id: "serif", label: "Serif", cursiveStyle: false },
                          { id: "sans", label: "Sans-serif", cursiveStyle: false },
                          { id: "cursive", label: "Cursive & script", cursiveStyle: true },
                          { id: "boutique", label: "Boutique & display", cursiveStyle: false },
                        ] as const
                      ).map((grp) => {
                        const raised = isRaised || subIsRaised;
                        const groupFonts = ENGRAVING_FONTS.filter(
                          (f) => f.group === grp.id && (!raised || isRaisedSafeFont(f.id))
                        );
                        // A group can empty out entirely under raised lettering —
                        // every joined script does — and an empty heading reads as
                        // a bug rather than a constraint.
                        if (groupFonts.length === 0) return null;
                        return (
                          <div key={grp.id} className={styles.fontRow}>
                            <span className={styles.controlLabel}>
                              {grp.label} ({groupFonts.length})
                            </span>
                            <div
                              className={styles.fontPills}
                              role="group"
                              aria-label={`${grp.label} engraving fonts`}
                            >
                              {groupFonts.map((f) => {
                                const active = config.fontId === f.id;
                                return (
                                  <button
                                    key={f.id}
                                    type="button"
                                    className={`${styles.fontPill}${
                                      grp.cursiveStyle ? ` ${styles.fontPillCursive}` : ""
                                    }${active ? ` ${styles.fontPillActive}` : ""}`}
                                    style={{ fontFamily: f.familyCss }}
                                    aria-pressed={active}
                                    onClick={() => update({ fontId: f.id })}
                                  >
                                    {f.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Symbol: engraved, or cut from 1/8" stock and glued proud.
                        Offered where the artwork can survive being a physical
                        piece of wood at the size it is cut. */}
                    {config.symbolId !== "none" &&
                      (symbolCanBeRaised || symbolRaisedNeedsScale) && (
                      <div className={styles.controlRow}>
                        <div className={styles.controlHead}>
                          <span className={styles.controlLabel}>Symbol style</span>
                          <span className={styles.controlHint}>
                            {symbolIsRaised
                              ? "1/8″ laser-cut wood, glued proud"
                              : symbolRaisedNeedsScale
                                ? `Raised needs ${symbolRaisedMinMm} mm`
                                : "Burned into the backer"}
                          </span>
                        </div>
                        <div className={styles.chipRow} role="group" aria-label="Choose symbol style">
                          <button
                            type="button"
                            aria-pressed={!symbolIsRaised}
                            className={`${styles.pillBtn}${!symbolIsRaised ? ` ${styles.pillBtnActive}` : ""}`}
                            onClick={() => update({ symbolStyle: "engraved" })}
                          >
                            Engraved
                          </button>
                          <button
                            type="button"
                            aria-pressed={symbolIsRaised}
                            className={`${styles.pillBtn}${symbolIsRaised ? ` ${styles.pillBtnActive}` : ""}`}
                            onClick={() =>
                              update({
                                symbolStyle: "raised",
                                // Too fine to cut at the size it is set to, but
                                // sound once it is bigger: take it up with the
                                // switch rather than refusing the choice.
                                ...(symbolRaisedNeedsScale
                                  ? { symbolScale: symbolRaisedScalePct }
                                  : {}),
                                // Match the name's wood when it is already appliqué,
                                // otherwise pick one that reads against the backer.
                                raisedFinish:
                                  config.letteringStyle === "raised"
                                    ? config.raisedFinish
                                    : isDarkBacker
                                      ? "birch"
                                      : "walnut",
                              })
                            }
                          >
                            Raised 3D Wood
                          </button>
                        </div>
                        {symbolRaisedNeedsScale && (
                          <div className={styles.craftTip}>
                            <span>
                              At {symbolCutMm} mm this shape&rsquo;s thinnest parts are
                              under what 1/8&Prime; stock holds. Raising it takes the
                              symbol to {symbolRaisedMinMm} mm.
                            </span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Laser Engraved vs Raised 3D Wood Appliqué Toggle */}
                    <div className={styles.controlRow}>
                      <div className={styles.controlHead}>
                        <span className={styles.controlLabel}>Name lettering style</span>
                        <span className={styles.controlHint}>
                          {isRaised ? "1/8″ laser-cut layered wood appliqué" : "Incised into the backer"}
                        </span>
                      </div>
                      <div className={styles.chipRow} role="group" aria-label="Choose lettering style">
                        <button
                          type="button"
                          aria-pressed={!isRaised}
                          className={`${styles.pillBtn}${!isRaised ? ` ${styles.pillBtnActive}` : ""}`}
                          onClick={() => update({ letteringStyle: "engraved" })}
                        >
                          Laser Engraved (Included)
                        </button>
                        <button
                          type="button"
                          aria-pressed={isRaised}
                          className={`${styles.pillBtn}${isRaised ? ` ${styles.pillBtnActive}` : ""}`}
                          onClick={() => {
                            const suggestedFinish: RaisedLetterFinishId = isDarkBacker
                              ? "birch"
                              : "walnut";
                            // Switching to appliqué while a script is selected would
                            // leave a font chosen that the picker no longer shows and
                            // the workshop cannot cut. Move to the nearest face that
                            // survives 1/8" stock, keeping the same group where one
                            // qualifies so the change is as small as possible.
                            update({
                              letteringStyle: "raised",
                              fontId: raisedSafeFont(config.fontId),
                              raisedFinish:
                                config.letteringStyle === "raised"
                                  ? config.raisedFinish
                                  : suggestedFinish,
                            });
                          }}
                        >
                          {raisedIncluded
                            ? "Raised 3D Wood Letters (Included)"
                            : `Raised 3D Wood Letters (+$${RAISED_LETTERING_PRICE})`}
                        </button>
                      </div>

                      {isRaised && (
                        <>
                          <div className={styles.swatchRow} style={{ marginTop: 4 }}>
                            {RAISED_LETTER_FINISHES.map((fin) => (
                              <button
                                key={fin.id}
                                type="button"
                                aria-pressed={config.raisedFinish === fin.id}
                                className={`${styles.swatchBtn}${config.raisedFinish === fin.id ? ` ${styles.swatchBtnActive}` : ""
                                  }`}
                                onClick={() => update({ raisedFinish: fin.id })}
                              >
                                <span
                                  className={styles.swatchDot}
                                  style={{
                                    backgroundImage: `url(${fin.textureImage})`,
                                    backgroundSize: "cover",
                                    backgroundColor: fin.swatch,
                                  }}
                                  aria-hidden="true"
                                />
                                {fin.label}
                              </button>
                            ))}
                          </div>

                          <RaisedShadowControls
                            value={activeRaisedShadow}
                            onChange={(next) => update({ raisedShadow: next })}
                          />

                          <div className={styles.craftTip}>
                            <span>
                              <strong>Layered 1/8″ wood cut &amp; laminated proud.</strong> Connected
                              script cuts as one continuous piece. The dates line has its own
                              setting below and stays engraved unless you raise it too.
                            </span>
                            {activeFont.group !== "cursive" && (
                              <button
                                type="button"
                                className={styles.craftTipBtn}
                                onClick={() => update({ fontId: RAISED_SCRIPT_FONT })}
                              >
                                Use connected script
                              </button>
                            )}
                          </div>
                        </>
                      )}
                    </div>

                    {/* Dates line: its own choice, not the name's */}
                    <div className={styles.controlRow}>
                      <div className={styles.controlHead}>
                        <span className={styles.controlLabel}>Quote &amp; dates style</span>
                        <span className={styles.controlHint}>
                          {subIsRaised
                            ? "Cut proud in the same stock as the name"
                            : subFitsRaised
                              ? "Incised into the backer"
                              : `Raised needs ${subRaisedMinScale}% line size`}
                        </span>
                      </div>
                      <div className={styles.chipRow} role="group" aria-label="Choose quote and dates lettering style">
                        <button
                          type="button"
                          aria-pressed={!subIsRaised}
                          className={`${styles.pillBtn}${!subIsRaised ? ` ${styles.pillBtnActive}` : ""}`}
                          onClick={() => update({ subLetteringStyle: "engraved" })}
                        >
                          Laser Engraved (Included)
                        </button>
                        <button
                          type="button"
                          aria-pressed={subIsRaised}
                          className={`${styles.pillBtn}${subIsRaised ? ` ${styles.pillBtnActive}` : ""}`}
                          onClick={() => {
                            // A date line below the stroke floor would be cut and
                            // then snap, so take it up to the smallest size that
                            // survives rather than letting the order through.
                            update({
                              subLetteringStyle: "raised",
                              subScale: subFitsRaised
                                ? config.subScale
                                : subRaisedMinScale,
                              fontId: raisedSafeFont(config.fontId),
                              raisedFinish:
                                config.letteringStyle === "raised" ||
                                  config.subLetteringStyle === "raised"
                                  ? config.raisedFinish
                                  : isDarkBacker
                                    ? "birch"
                                    : "walnut",
                            });
                          }}
                        >
                          Raised 3D Wood
                        </button>
                      </div>
                      {subIsRaised && !subFitsRaised && (
                        <div className={styles.craftTip}>
                          <span>
                            At {config.subScale}% this line is{" "}
                            {(subFontIn * 25.4).toFixed(1)} mm tall, under the{" "}
                            {(RAISED_MIN_FONT_IN * 25.4).toFixed(1)} mm a 1/8&Prime;
                            applique letter needs to survive weeding.
                          </span>
                          <button
                            type="button"
                            className={styles.craftTipBtn}
                            onClick={() => update({ subScale: subRaisedMinScale })}
                          >
                            Size them up
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Size Sliders */}
                    <div className={styles.sizeBar}>
                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Name size</span>
                          <span className={styles.sizeVal}>{config.nameScale}%</span>
                        </span>
                        <input
                          type="range"
                          min={MIN_NAME_SCALE}
                          max={170}
                          step={5}
                          value={config.nameScale}
                          onChange={(e) => update({ nameScale: Number(e.target.value) })}
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Quote &amp; dates size</span>
                          <span className={styles.sizeVal}>{config.subScale}%</span>
                        </span>
                        <input
                          type="range"
                          min={MIN_SUB_SCALE}
                          max={145}
                          step={5}
                          value={config.subScale}
                          onChange={(e) => update({ subScale: Number(e.target.value) })}
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Symbol size</span>
                          <span className={styles.sizeVal}>
                            {config.symbolScale}%
                            {config.symbolId !== "none"
                              ? ` · ${symbolSizeMmFor(config.symbolId, config.symbolScale)} mm`
                              : ""}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={50}
                          max={400}
                          step={5}
                          value={config.symbolScale}
                          disabled={config.symbolId === "none"}
                          onChange={(e) => update({ symbolScale: Number(e.target.value) })}
                        />
                        {config.symbolId !== "none" &&
                          (() => {
                            const note = symbolLegibilityNote(
                              config.symbolId,
                              symbolSizeMmFor(config.symbolId, config.symbolScale)
                            );
                            return note ? <span className={styles.sizeNote}>{note}</span> : null;
                          })()}
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Symbol spacing</span>
                          <span className={styles.sizeVal}>
                            {symbolGap === 0
                              ? "Auto"
                              : `${symbolGap > 0 ? "+" : ""}${symbolGap.toFixed(1)}`}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={-50}
                          max={100}
                          step={5}
                          value={Math.round(symbolGap * 10)}
                          disabled={config.symbolId === "none"}
                          onChange={(e) => update({ symbolGap: Number(e.target.value) / 10 })}
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Name line height</span>
                          <span className={styles.sizeVal}>{lineGapScale}%</span>
                        </span>
                        <input
                          type="range"
                          min={60}
                          max={160}
                          step={5}
                          value={lineGapScale}
                          onChange={(e) => update({ lineGapScale: Number(e.target.value) })}
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Quote &amp; dates spacing</span>
                          <span className={styles.sizeVal}>
                            {subGap === 0 ? "Auto" : `${subGap > 0 ? "+" : ""}${subGap.toFixed(1)}`}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={-40}
                          max={100}
                          step={5}
                          value={Math.round(subGap * 10)}
                          onChange={(e) => update({ subGap: Number(e.target.value) / 10 })}
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Name letter spacing</span>
                          <span className={styles.sizeVal}>
                            {letterSpacingOffset === 0
                              ? "Auto"
                              : `${letterSpacingOffset > 0 ? "+" : ""}${letterSpacingOffset.toFixed(2)}em`}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={-4}
                          max={24}
                          step={1}
                          value={Math.round(letterSpacingOffset * 100)}
                          onChange={(e) =>
                            update({ letterSpacingOffset: Number(e.target.value) / 100 })
                          }
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Quote &amp; dates tracking</span>
                          <span className={styles.sizeVal}>
                            {subLetterSpacingOffset === 0
                              ? "Auto"
                              : `${subLetterSpacingOffset > 0 ? "+" : ""}${subLetterSpacingOffset.toFixed(2)}em`}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={-4}
                          max={24}
                          step={1}
                          value={Math.round(subLetterSpacingOffset * 100)}
                          onChange={(e) =>
                            update({ subLetterSpacingOffset: Number(e.target.value) / 100 })
                          }
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Vertical nudge</span>
                          <span className={styles.sizeVal}>
                            {verticalNudge === 0
                              ? "Center"
                              : `${verticalNudge > 0 ? "+" : ""}${verticalNudge}%`}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={-15}
                          max={15}
                          step={1}
                          value={verticalNudge}
                          onChange={(e) => update({ verticalNudge: Number(e.target.value) })}
                        />
                      </label>

                      <label className={styles.sizeControl}>
                        <span className={styles.sizeTop}>
                          <span className={styles.controlLabel}>Burn darkness</span>
                          <span className={styles.sizeVal}>{burnDarkness}%</span>
                        </span>
                        <input
                          type="range"
                          min={55}
                          max={135}
                          step={5}
                          value={burnDarkness}
                          disabled={isRaised}
                          onChange={(e) => update({ burnDarkness: Number(e.target.value) })}
                        />
                      </label>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* 5. Wrapping Paper Backdrop & Live JS Canvas Wrap Scrubber */}
            <div className={styles.wrapSection}>
              <div className={styles.controlHead}>
                <span className={styles.controlLabel}>
                  Gift wrap paper &amp; live canvas preview
                </span>
                <span className={styles.controlHint}>{activeWrapPaper.name}</span>
              </div>

              <div className={styles.wrapPaperRow} role="group" aria-label="Choose wrapping paper">
                {WRAP_PAPERS.map((wp) => {
                  const active = wp.id === wrapPaperId;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      className={`${styles.wrapSwatch}${active ? ` ${styles.wrapSwatchActive}` : ""}`}
                      onClick={() => setWrapPaperId(wp.id)}
                      aria-pressed={active}
                      title={wp.name}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={wp.image} alt={wp.name} className={styles.wrapSwatchImg} />
                      <span className={styles.wrapSwatchName}>{wp.num}</span>
                    </button>
                  );
                })}
              </div>

              <div className={styles.wrapControlsBar}>
                <button
                  type="button"
                  className={`${styles.pillBtn}${wrapPlaying ? ` ${styles.pillBtnActive}` : ""}`}
                  onClick={() => {
                    if (wrapPlaying) {
                      setWrapPauseSignal((n) => n + 1);
                    } else {
                      setWrapManual(null);
                      setWrapPlaySignal((n) => n + 1);
                    }
                  }}
                >
                  {wrapPlaying
                    ? "Pause"
                    : wrapProgress >= 0.99
                      ? "Replay Wrap"
                      : wrapProgress > 0.01
                        ? "Resume Wrap"
                        : "Play Wrap"}
                </button>

                {wrapProgress > 0.01 && (
                  <button
                    type="button"
                    className={styles.pillBtn}
                    onClick={() => {
                      setWrapManual(null);
                      setWrapUnwrapSignal((n) => n + 1);
                    }}
                  >
                    Unwrap
                  </button>
                )}

                <label className={styles.wrapScrubWrap}>
                  <span className={styles.wrapScrubHead}>
                    <span>Scrub wrap</span>
                    <strong>{Math.round(wrapProgress * 100)}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={Math.round(wrapProgress * 100)}
                    onChange={(e) => {
                      const v = Number(e.target.value) / 100;
                      setWrapManual(v);
                      setWrapProgress(v);
                    }}
                  />
                </label>
              </div>
            </div>

            {photoNote && <p className="lp-crop-note">{photoNote}</p>}
            {cropping && (
              <PhotoCropper
                file={cropping}
                aspect={photoSizeMm.w / photoSizeMm.h}
                minWidth={photoAdvice.minW}
                onDone={applyPhoto}
                onCancel={() => applyPhoto(cropping)}
              />
            )}

            <div className={styles.controlRow}>
              <div className={styles.controlHead}>
                <span className={styles.controlLabel}>Depth</span>
                <span className={styles.controlHint}>Hover the preview to tilt it</span>
              </div>
              <div className={styles.chipRow}>
                {([
                  ["flat", "Flat"],
                  ["parallax", "Real heights"],
                  ["lit", "Heights + light"],
                ] as const).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={depthMode === mode}
                    className={`${styles.toggleChip}${depthMode === mode ? ` ${styles.toggleChipActive}` : ""}`}
                    onClick={() => setDepthMode(mode)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* 6. Utility Row: Upload Your Pet Photo, Swap L/R, Reset */}
            <div className={styles.actionRow}>
              <label className={styles.uploadLabel}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.heic,.heif"
                  onChange={handlePhotoUpload}
                  className={styles.hiddenInput}
                />
                {uploadedPhotoUrl ? "Change pet photo" : "Try your pet's photo"}
              </label>
              {config.showPhoto && (
                <span className={styles.uploadHint}>
                  {isEngravedPhoto ? "Your photo is engraved at" : "The photo window is"}{" "}
                  {photoAdvice.wMm} × {photoAdvice.hMm} mm, so the
                  image needs at least {photoAdvice.minW} × {photoAdvice.minH} px
                  ({MIN_LONG_SIDE_PX} px on the long side is the minimum we accept).{" "}
                  {photoAdvice.comfortable} px or more leaves room to crop. JPEG, PNG
                  or HEIC up to 12 MB — anything larger is resized for you.
                </span>
              )}

              {topCount >= 2 && (
                <button
                  type="button"
                  className={styles.utilBtn}
                  onClick={() => update({ swapSides: !config.swapSides })}
                >
                  Flip left / right
                </button>
              )}

              <button type="button" className={styles.utilBtn} onClick={handleReset}>
                Reset layout
              </button>
            </div>
          </div>

          {/* Summary Strip */}
          <div className={styles.summaryStrip}>
            <span>
              <strong>Your build:</strong> {formatModularFrameSummary(config)}
            </span>
          </div>
        </>
      )}
    </div>
  );
}

