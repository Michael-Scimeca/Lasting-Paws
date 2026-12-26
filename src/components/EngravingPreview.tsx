"use client";

import { useEffect, useState } from "react";
import {
  EngravingSymbolSvg,
  getEngravingSymbol,
  type EngravingSymbolId,
} from "./EngravingSymbols";
import { EngravingSymbolPicker } from "./EngravingSymbolPicker";
import styles from "./engraving-preview.module.css";

export type PreviewMaterial = "pale-wood" | "walnut" | "slate" | "metal" | "leather";
export type PreviewShape = "rect" | "round";
import type { StudioConfig } from "@/lib/studioConfig";
import {
  ENGRAVING_FONTS,
  type EngravingFontId,
  type EngravingFontOption,
} from "@/data/engraving-fonts";
import {
  DEFAULT_RAISED_SHADOW,
  RAISED_LETTERING_PRICE,
  RAISED_LETTER_FINISHES,
  RAISED_SCRIPT_FONT,
  getRaisedLetterFinish,
  isRaisedLetteringIncluded,
  isRaisedSafeFont,
  raisedSafeFont,
  type LetteringStyle,
  type RaisedLetterFinishId,
  type RaisedShadowConfig,
} from "@/data/lettering";
import { RaisedShadowControls, RaisedWoodText } from "./RaisedWoodText";
import {
  computeStageScaleLayout,
  type PhysicalDimensions,
} from "@/lib/dimensions";
import { nameSizeIn, subParagraph, subSizeIn } from "@/lib/letteringSize";
import { isStrap, strapRow } from "@/lib/strapRow";
import { symbolSizeMmFor } from "@/lib/symbolLegibility";
export { ENGRAVING_FONTS };

const FONT_ROWS: {
  group: EngravingFontOption["group"];
  label: string;
  pillStyle?: React.CSSProperties;
}[] = [
  { group: "serif", label: "Serif" },
  { group: "sans", label: "Sans-serif" },
  { group: "cursive", label: "Cursive", pillStyle: { fontSize: 16, fontWeight: 400 } },
  { group: "boutique", label: "Boutique & Display", pillStyle: { fontSize: 15, fontWeight: 400 } },
];
export type { EngravingFontId, EngravingFontOption } from "@/data/engraving-fonts";


interface SurfaceMeta {
  id: PreviewMaterial;
  shortLabel: string;
  label: string;
  rectImage: string;
  grainImage: string;
  edgeClass: string;
  roundImage: string;
  toneClass: string;
}

const SURFACES: Record<PreviewMaterial, SurfaceMeta> = {
  "pale-wood": {
    id: "pale-wood",
    shortLabel: "Birch",
    label: "Baltic Birch & Walnut Frame",
    rectImage: "/images/engraving-blanks/preview-pale-wood-rect.jpg",
    grainImage: "/images/engraving-blanks/grain-birch.jpg",
    edgeClass: styles.edgePaleWood,
    roundImage: "/images/engraving-blanks/preview-wood-round.jpg",
    toneClass: styles.tonePaleWood,
  },
  walnut: {
    id: "walnut",
    shortLabel: "Walnut",
    label: "Solid American Black Walnut",
    rectImage: "/images/engraving-blanks/preview-walnut-rect.jpg",
    grainImage: "/images/engraving-blanks/grain-walnut.jpg",
    edgeClass: styles.edgeWalnut,
    roundImage: "/images/engraving-blanks/preview-wood-round.jpg",
    toneClass: styles.toneWalnut,
  },
  slate: {
    id: "slate",
    shortLabel: "Slate",
    label: "Hand-Cleft Natural Slate",
    rectImage: "/images/engraving-blanks/preview-slate-rect.jpg",
    grainImage: "/images/engraving-blanks/grain-slate.jpg",
    edgeClass: styles.edgeSlate,
    roundImage: "/images/engraving-blanks/preview-metal-round.jpg",
    toneClass: styles.toneSlate,
  },
  metal: {
    id: "metal",
    shortLabel: "Metal",
    label: "Anodized Matte Aluminum",
    rectImage: "/images/engraving-blanks/preview-metal-rect.jpg",
    grainImage: "/images/engraving-blanks/grain-metal.jpg",
    edgeClass: styles.edgeMetal,
    roundImage: "/images/engraving-blanks/preview-metal-round.jpg",
    toneClass: styles.toneMetal,
  },
  leather: {
    id: "leather",
    shortLabel: "Leather",
    label: "Saddle-Tan Bridle Leather",
    rectImage: "/images/engraving-blanks/preview-leather-rect.jpg",
    grainImage: "/images/engraving-blanks/grain-leather.jpg",
    edgeClass: styles.edgeLeather,
    roundImage: "/images/engraving-blanks/preview-wood-round.jpg",
    toneClass: styles.toneLeather,
  },
};

const MATERIAL_ORDER: PreviewMaterial[] = [
  "pale-wood",
  "walnut",
  "slate",
  "metal",
  "leather",
];

/** Works out the surface from a product's own materials copy, so new pieces need no extra data. */
/**
 * Read a material out of a piece of text, or null when it names none.
 *
 * Metal is tested first because colour names collide with material names: the
 * aluminium tag comes in a "slate" colourway, which would otherwise read as
 * stone.
 */
function matchMaterial(text?: string): PreviewMaterial | null {
  if (!text) return null;
  const t = text.toLowerCase();

  if (t.includes("aluminum") || t.includes("anodiz") || t.includes("stainless")) {
    return "metal";
  }
  // Ignore "slate gray" color finishes on anodized metal tags — only match stone slate
  if ((t.includes("slate") && !t.includes("slate gray") && !t.includes("slate grey")) || t.includes("stone")) {
    return "slate";
  }
  if (t.includes("leather")) return "leather";
  // A description listing the whole build ("baltic birch with a walnut frame")
  // is describing a pale piece, so only call it walnut when nothing pale is named.
  if (t.includes("walnut") && !t.includes("birch") && !t.includes("maple")) {
    return "walnut";
  }
  if (t.includes("birch") || t.includes("maple") || t.includes("wood")) {
    return "pale-wood";
  }
  return null;
}

/**
 * The material to draw the preview in.
 *
 * The variant the customer picked wins. A product's own materials line
 * describes every part of the build at once ("Baltic birch, walnut frame"),
 * so on its own it can never tell the maple edition from the walnut one —
 * only the chosen variant can.
 */
export function getPreviewMaterial(
  materials?: string,
  slug?: string,
  variantLabel?: string
): PreviewMaterial {
  return (
    matchMaterial(variantLabel) ??
    matchMaterial(`${materials ?? ""} ${slug ?? ""}`) ??
    "pale-wood"
  );
}

export function getPreviewShape(slug?: string, variantLabel?: string): PreviewShape {
  const s = `${slug ?? ""} ${variantLabel ?? ""}`.toLowerCase();
  // Frames, shadow boxes, tiles, bookmarks, and leather keychains are never round
  // even if their variant mentions "clay disc" or "token".
  if (
    s.includes("frame") ||
    s.includes("shadow") ||
    s.includes("box") ||
    s.includes("tile") ||
    s.includes("bookmark") ||
    s.includes("leather-keychain") ||
    s.includes("bone") ||
    s.includes("heart")
  ) {
    return "rect";
  }
  if (
    s.includes("ornament") ||
    s.includes("nose-print-disc") ||
    s.includes("suncatcher") ||
    s.includes("round") ||
    (s.includes("disc") && !s.includes("clay disc"))
  ) {
    return "round";
  }
  return "rect";
}

interface BlankCutoutSpec {
  src: string;
  surfaceLabel?: string;
  /** How the cutout aligns inside the exact millimeter piece slot */
  align?: "bottom" | "top" | "fill";
  /** Hardware (split ring / jute loop / brass eyelet) overhang above the piece body, as a fraction of body width */
  topOverhangRatio: number;
  /** Hanging hardware (e.g., dog collar + brass tag) overhang below the piece body, as a fraction of body height */
  bottomOverhangRatio?: number;
  /** CSS padding for the engraving safe area inside the piece body */
  engravePadding: string;
  /** Optional tone override class for custom surfaces (e.g. honey-amber acrylic or dark-charred walnut board) */
  toneClassOverride?: string;
  /** Hide the vertical right dimension line for organic shaped tags (round, heart, ornament, suncatcher) */
  hideRightDim?: boolean;
  /** Compact typography mode for small handheld tags (< 2.5″) */
  compactText?: boolean;
  /** Optional max-width % for engraving text inside tapered shapes like hearts */
  maxTextWidthPct?: number;
}

/**
 * Resolves a real Nano Banana studio-photographed transparent PNG cutout that
 * matches the product's studio photograph 1-to-1 in wood grain, border, shape,
 * and hardware so the live editor preview and product photo are identical.
 */
function resolveBlankCutout(
  productSlug: string | undefined,
  variantLabel: string | undefined,
  isRound: boolean,
  activeMaterial: PreviewMaterial
): BlankCutoutSpec | null {
  const slug = (productSlug ?? "").toLowerCase();
  const variant = (variantLabel ?? "").toLowerCase();

  if (slug === "collar-holder-board") {
    const isMaple = variant.includes("maple") && !variant.startsWith("6×8″ — walnut") && !variant.startsWith("8×10″ — large walnut");
    return {
      src: isMaple
        ? "/images/engraving-blanks/cutouts/collar-holder-board-maple.png"
        : "/images/engraving-blanks/cutouts/collar-holder-board-walnut.png",
      surfaceLabel: isMaple
        ? "Hard Maple & Walnut Inset · Aged Brass Hook"
        : "Walnut & Birch Inset · Aged Brass Hook",
      align: "top",
      topOverhangRatio: 0,
      bottomOverhangRatio: 0.27,
      engravePadding: "12% 14% 50%",
      toneClassOverride: isMaple ? styles.tonePaleWood : styles.toneWalnutChar,
      hideRightDim: false,
    };
  }

  if (slug === "live-edge-plaque") {
    return {
      src: "/images/engraving-blanks/cutouts/live-edge-slab.png",
      surfaceLabel: "Natural Live-Edge Basswood Slab",
      align: "fill",
      topOverhangRatio: 0,
      engravePadding: "12% 17% 12%",
      toneClassOverride: styles.tonePaleWood,
      hideRightDim: false,
    };
  }

  if (slug === "fur-keepsake-box") {
    const isWalnut = variant.includes("walnut") || activeMaterial === "walnut";
    return {
      src: isWalnut
        ? "/images/engraving-blanks/cutouts/fur-box-lid-walnut.png"
        : "/images/engraving-blanks/cutouts/fur-box-lid-birch.png",
      surfaceLabel: isWalnut
        ? "Solid American Black Walnut · Box Lid"
        : "Finger-Jointed Baltic Birch · Box Lid",
      align: "fill",
      topOverhangRatio: 0,
      engravePadding: "14% 14% 14%",
      toneClassOverride: isWalnut ? styles.toneWalnut : styles.tonePaleWood,
      hideRightDim: false,
    };
  }

  if (
    slug === "slate-wall-plaque" ||
    slug === "slate-portrait-plaque" ||
    slug === "slate-coaster-set"
  ) {
    return {
      src: "/images/engraving-blanks/cutouts/slate-plaque-cleft.png",
      surfaceLabel: "Hand-Cleft Natural Charcoal Slate",
      align: "fill",
      topOverhangRatio: 0,
      engravePadding: "12% 13% 12%",
      toneClassOverride: styles.toneSlate,
      hideRightDim: false,
    };
  }

  if (slug === "urn-box-plate") {
    if (variant.includes("slate") || activeMaterial === "slate") {
      return {
        src: "/images/engraving-blanks/cutouts/slate-plaque-cleft.png",
        surfaceLabel: "Hand-Cleft Natural Slate Plate",
        align: "fill",
        topOverhangRatio: 0,
        engravePadding: "10% 12% 10%",
        toneClassOverride: styles.toneSlate,
        hideRightDim: false,
      };
    }
    const isBronze = variant.includes("bronze");
    return {
      src: isBronze
        ? "/images/engraving-blanks/cutouts/urn-plate-bronze.png"
        : "/images/engraving-blanks/cutouts/urn-plate-black.png",
      surfaceLabel: isBronze
        ? "Brushed Bronze Anodized Aluminum"
        : "Matte Black Anodized Aluminum",
      align: "fill",
      topOverhangRatio: 0,
      engravePadding: "10% 13% 10%",
      toneClassOverride: isBronze ? styles.toneBronzeMetal : styles.toneMetal,
      hideRightDim: false,
    };
  }

  if (slug === "collar-tag-keychain") {
    if (variant.includes("bone")) {
      return {
        src: "/images/engraving-blanks/cutouts/tag-bone-black.png",
        surfaceLabel: "Anodized Matte Black Aluminum · Bone",
        align: "bottom",
        topOverhangRatio: 0.08,
        engravePadding: "22% 16% 10%",
        compactText: true,
        hideRightDim: false,
      };
    }
    if (variant.includes("heart")) {
      return {
        src: "/images/engraving-blanks/cutouts/tag-heart-black.png",
        surfaceLabel: "Anodized Matte Black Aluminum · Heart",
        align: "bottom",
        topOverhangRatio: 0.06,
        engravePadding: "26% 18% 22%",
        compactText: true,
        hideRightDim: false,
        maxTextWidthPct: 80,
      };
    }
    if (variant.includes("slate")) {
      return {
        src: "/images/engraving-blanks/cutouts/tag-round-slate.png",
        surfaceLabel: "Anodized Slate Gray Aluminum",
        align: "bottom",
        topOverhangRatio: 0.35,
        engravePadding: "25% 11% 10%",
        compactText: true,
        hideRightDim: true,
      };
    }
    if (variant.includes("green") || variant.includes("forest")) {
      return {
        src: "/images/engraving-blanks/cutouts/tag-round-green.png",
        surfaceLabel: "Anodized Deep Forest Green Aluminum",
        align: "bottom",
        topOverhangRatio: 0.35,
        engravePadding: "25% 11% 10%",
        compactText: true,
        hideRightDim: true,
      };
    }
    return {
      src: "/images/engraving-blanks/cutouts/tag-round-black.png",
      surfaceLabel: "Anodized Matte Black Aluminum",
      align: "bottom",
      topOverhangRatio: 0.35,
      engravePadding: "25% 11% 10%",
      compactText: true,
      hideRightDim: true,
    };
  }

  if (slug === "memorial-ornament") {
    return {
      src: "/images/engraving-blanks/cutouts/ornament-birch.png",
      surfaceLabel: "Layered Baltic Birch & Walnut Ring · Jute",
      align: "bottom",
      topOverhangRatio: 0.6,
      engravePadding: "24% 18% 16%",
      toneClassOverride: styles.tonePaleWood,
      hideRightDim: true,
    };
  }

  if (slug === "nose-print-disc") {
    const isWalnut = variant.includes("walnut") || activeMaterial === "walnut";
    return {
      src: isWalnut
        ? "/images/engraving-blanks/cutouts/disc-walnut.png"
        : "/images/engraving-blanks/cutouts/disc-maple.png",
      surfaceLabel: isWalnut ? "Solid American Black Walnut Disc" : "Hard Maple Wood Disc",
      align: "bottom",
      topOverhangRatio: 0,
      engravePadding: "14% 12% 14%",
      hideRightDim: true,
    };
  }

  if (slug === "window-suncatcher") {
    return {
      src: "/images/engraving-blanks/cutouts/suncatcher-walnut.png",
      surfaceLabel: "Solid Walnut & Honey-Amber Acrylic",
      align: "bottom",
      topOverhangRatio: 0.08,
      engravePadding: "19% 19% 19%",
      toneClassOverride: styles.toneAmberAcrylic,
      hideRightDim: true,
    };
  }

  if (isRound) {
    if (activeMaterial === "metal") {
      return {
        src: "/images/engraving-blanks/cutouts/tag-round-black.png",
        align: "bottom",
        topOverhangRatio: 0.35,
        engravePadding: "25% 11% 10%",
        compactText: true,
        hideRightDim: true,
      };
    }
    if (activeMaterial === "walnut") {
      return {
        src: "/images/engraving-blanks/cutouts/disc-walnut.png",
        align: "bottom",
        topOverhangRatio: 0,
        engravePadding: "14% 12% 14%",
        hideRightDim: true,
      };
    }
    return {
      src: "/images/engraving-blanks/cutouts/disc-maple.png",
      align: "bottom",
      topOverhangRatio: 0,
      engravePadding: "14% 12% 14%",
      hideRightDim: true,
    };
  }

  return null;
}

export type StudioWoodId =
  | "walnut"
  | "birch"
  | "maple"
  | "oak"
  | "cherry"
  | "charcoal"
  | "espresso";

export type StudioFrameWoodId = StudioWoodId | "none";

const STUDIO_WOODS: {
  id: StudioWoodId;
  label: string;
  swatch: string;
  inkMode: "dark" | "char" | "light";
}[] = [
  { id: "walnut", label: "American Walnut", swatch: "#6A462B", inkMode: "char" },
  { id: "birch", label: "Baltic Birch", swatch: "#E8D2AE", inkMode: "dark" },
  { id: "maple", label: "Hard Maple", swatch: "#F0E0C2", inkMode: "dark" },
  { id: "oak", label: "Honey Oak", swatch: "#C28D4E", inkMode: "dark" },
  { id: "cherry", label: "Rich Cherry", swatch: "#843E26", inkMode: "char" },
  { id: "charcoal", label: "Matte Charcoal", swatch: "#262A28", inkMode: "light" },
  { id: "espresso", label: "Dark Espresso", swatch: "#2E1E14", inkMode: "light" },
];

const STUDIO_FRAME_WOODS: {
  id: StudioFrameWoodId;
  label: string;
  swatch: string;
}[] = [
  { id: "walnut", label: "American Walnut", swatch: "#5B3B24" },
  { id: "charcoal", label: "Matte Black", swatch: "#1E201F" },
  { id: "birch", label: "Natural Birch", swatch: "#E5D3B3" },
  { id: "maple", label: "Hard Maple", swatch: "#E6CFA6" },
  { id: "none", label: "No Border", swatch: "transparent" },
];

/** Everything chosen on the preview, as the order carries it. */
export function studioConfigFrom(
  state: EngravingPreviewState,
  letteringStyle: LetteringStyle,
  raisedFinish: RaisedLetterFinishId
): StudioConfig {
  return {
    fontId: state.fontId,
    symbolId: state.symbolId,
    material: state.activeMaterial,
    materialLabel: studioWoodLabel(state),
    frameWood: state.frameWood ?? undefined,
    backerWood: state.backerWood ?? undefined,
    letteringStyle,
    raisedFinish,
    nameScale: state.nameScale,
    subScale: state.subScale,
    symbolScale: state.symbolScale,
    letterSpacingOffset: state.letterSpacingOffset,
    subLetterSpacingOffset: state.subLetterSpacingOffset,
    lineGapScale: state.lineGapScale,
    symbolGap: state.symbolGap,
    subGap: state.subGap,
    strokeThickness: state.strokeThickness,
    textCase: state.textCase,
    verticalNudge: state.verticalNudge,
    burnDarkness: state.burnDarkness,
  };
}

/** The woods picked on the preview, by shop name, or undefined if left as sold. */
function studioWoodLabel(
  state: Pick<EngravingPreviewState, "frameWood" | "backerWood">
): string | undefined {
  const board = STUDIO_WOODS.find((w) => w.id === state.backerWood)?.label;
  const frame = STUDIO_FRAME_WOODS.find((w) => w.id === state.frameWood)?.label;
  return [board && `${board} board`, frame && (state.frameWood === "none" ? "no border" : `${frame} border`)]
    .filter(Boolean)
    .join(", ") || undefined;
}

export type EngravingTextCase = "auto" | "none" | "uppercase" | "lowercase";

export interface EngravingPreviewState {
  activeMaterial: PreviewMaterial;
  setActiveMaterial: (m: PreviewMaterial) => void;
  frameWood: StudioFrameWoodId | null;
  setFrameWood: (w: StudioFrameWoodId | null) => void;
  backerWood: StudioWoodId | null;
  setBackerWood: (w: StudioWoodId | null) => void;
  symbolId: EngravingSymbolId;
  setSymbolId: (id: EngravingSymbolId) => void;
  fontId: EngravingFontId;
  setFontId: (id: EngravingFontId) => void;
  nameScale: number;
  setNameScale: (n: number) => void;
  subScale: number;
  setSubScale: (n: number) => void;
  symbolScale: number;
  setSymbolScale: (n: number) => void;
  letterSpacingOffset: number;
  setLetterSpacingOffset: (n: number) => void;
  subLetterSpacingOffset: number;
  setSubLetterSpacingOffset: (n: number) => void;
  lineGapScale: number;
  setLineGapScale: (n: number) => void;
  symbolGap: number;
  setSymbolGap: (n: number) => void;
  subGap: number;
  setSubGap: (n: number) => void;
  strokeThickness: number;
  setStrokeThickness: (n: number) => void;
  textCase: EngravingTextCase;
  setTextCase: (c: EngravingTextCase) => void;
  verticalNudge: number;
  setVerticalNudge: (n: number) => void;
  burnDarkness: number;
  setBurnDarkness: (n: number) => void;
  raisedShadow: RaisedShadowConfig;
  setRaisedShadow: (cfg: RaisedShadowConfig) => void;
}

export function useEngravingPreviewState(
  material: PreviewMaterial = "pale-wood",
  defaultFont: EngravingFontId = "garamond",
  defaultSymbol: EngravingSymbolId = "paw"
): EngravingPreviewState {
  const [activeMaterial, setActiveMaterial] = useState<PreviewMaterial>(material);
  const [frameWood, setFrameWood] = useState<StudioFrameWoodId | null>(null);
  const [backerWood, setBackerWood] = useState<StudioWoodId | null>(null);
  const [symbolId, setSymbolId] = useState<EngravingSymbolId>(defaultSymbol);
  const [fontId, setFontId] = useState<EngravingFontId>(defaultFont);
  const [nameScale, setNameScale] = useState<number>(100);
  const [subScale, setSubScale] = useState<number>(100);
  const [symbolScale, setSymbolScale] = useState<number>(100);
  const [letterSpacingOffset, setLetterSpacingOffset] = useState<number>(0);
  const [subLetterSpacingOffset, setSubLetterSpacingOffset] = useState<number>(0);
  const [lineGapScale, setLineGapScale] = useState<number>(100);
  const [symbolGap, setSymbolGap] = useState<number>(0);
  const [subGap, setSubGap] = useState<number>(0);
  const [strokeThickness, setStrokeThickness] = useState<number>(0);
  const [textCase, setTextCase] = useState<EngravingTextCase>("auto");
  const [verticalNudge, setVerticalNudge] = useState<number>(0);
  const [burnDarkness, setBurnDarkness] = useState<number>(100);
  const [raisedShadow, setRaisedShadow] = useState<RaisedShadowConfig>(() => ({
    ...DEFAULT_RAISED_SHADOW,
  }));

  useEffect(() => {
    setActiveMaterial(material);
  }, [material]);

  return {
    activeMaterial,
    setActiveMaterial,
    frameWood,
    setFrameWood,
    backerWood,
    setBackerWood,
    symbolId,
    setSymbolId,
    fontId,
    setFontId,
    nameScale,
    setNameScale,
    subScale,
    setSubScale,
    symbolScale,
    setSymbolScale,
    letterSpacingOffset,
    setLetterSpacingOffset,
    subLetterSpacingOffset,
    setSubLetterSpacingOffset,
    lineGapScale,
    setLineGapScale,
    symbolGap,
    setSymbolGap,
    subGap,
    setSubGap,
    strokeThickness,
    setStrokeThickness,
    textCase,
    setTextCase,
    verticalNudge,
    setVerticalNudge,
    burnDarkness,
    setBurnDarkness,
    raisedShadow,
    setRaisedShadow,
  };
}

interface Props {
  productSlug?: string;
  petName: string;
  dates?: string;
  message?: string;
  material?: PreviewMaterial;
  shape?: PreviewShape;
  dimensions?: PhysicalDimensions;
  defaultFont?: EngravingFontId;
  defaultSymbol?: EngravingSymbolId;
  letteringStyle?: LetteringStyle;
  raisedFinish?: RaisedLetterFinishId;
  onLetteringChange?: (style: LetteringStyle, finish: RaisedLetterFinishId) => void;
  onFontChange?: (font: EngravingFontOption) => void;
  /** Render the full preview, only the sticky stage (left), or only the controls (right). */
  section?: "full" | "stage" | "controls";
  /** Shared live state when splitting stage and controls across columns. */
  previewState?: EngravingPreviewState;
  /** Shown under the preview; pass null to hide it. */
  note?: string | null;
  className?: string;
}

/**
 * Photorealistic live laser-engraving impression using studio-photographed blank
 * workshop surfaces, 24 Serif/Sans/Cursive fonts, 37 laser-ready symbols,
 * raised 3D wood lettering appliqué option, and true-to-proportion dimension callouts.
 */
export function EngravingPreview({
  productSlug,
  petName,
  dates,
  message,
  material = "pale-wood",
  shape = "rect",
  dimensions,
  defaultFont = "garamond",
  defaultSymbol = "paw",
  letteringStyle: controlledStyle,
  raisedFinish: controlledRaisedFinish,
  onLetteringChange,
  onFontChange,
  section = "full",
  previewState: externalState,
  note,
  className,
}: Props) {
  const internalState = useEngravingPreviewState(material, defaultFont, defaultSymbol);
  const st = externalState ?? internalState;
  const {
    activeMaterial,
    setActiveMaterial,
    frameWood,
    setFrameWood,
    backerWood,
    setBackerWood,
    symbolId,
    setSymbolId,
    fontId,
    setFontId,
    nameScale,
    setNameScale,
    subScale,
    setSubScale,
    symbolScale,
    setSymbolScale,
    letterSpacingOffset,
    setLetterSpacingOffset,
    subLetterSpacingOffset,
    setSubLetterSpacingOffset,
    lineGapScale,
    setLineGapScale,
    symbolGap,
    setSymbolGap,
    subGap,
    setSubGap,
    strokeThickness,
    setStrokeThickness,
    textCase,
    setTextCase,
    verticalNudge,
    setVerticalNudge,
    burnDarkness,
    setBurnDarkness,
    raisedShadow,
    setRaisedShadow,
  } = st;

  const [internalStyle, setInternalStyle] = useState<LetteringStyle>(
    isRaisedLetteringIncluded(productSlug) ? "raised" : "engraved"
  );
  const [internalRaisedFinish, setInternalRaisedFinish] = useState<RaisedLetterFinishId>(
    material === "walnut" || material === "slate" ? "birch" : "walnut"
  );
  const [showScaleProps, setShowScaleProps] = useState<boolean>(Boolean(dimensions));

  const letteringStyle = controlledStyle ?? internalStyle;
  const raisedFinishId = controlledRaisedFinish ?? internalRaisedFinish;
  const isRaised = letteringStyle === "raised";
  const raisedIncluded = isRaisedLetteringIncluded(productSlug);
  const activeRaisedFinish = getRaisedLetterFinish(raisedFinishId);

  const showStage = section !== "controls";
  const showControls = section !== "stage";

  const updateLettering = (nextStyle: LetteringStyle, nextFinish: RaisedLetterFinishId) => {
    setInternalStyle(nextStyle);
    setInternalRaisedFinish(nextFinish);
    onLetteringChange?.(nextStyle, nextFinish);
  };

  const surface = SURFACES[activeMaterial];
  const isRound = Boolean(dimensions?.isRound) || shape === "round";
  const isCollarBoard = (productSlug ?? "").toLowerCase() === "collar-holder-board";
  const variantLower = (dimensions?.variantLabel ?? "").toLowerCase();
  const isCollarBoardMapleVariant =
    isCollarBoard &&
    variantLower.includes("maple") &&
    !variantLower.startsWith("6×8″ — walnut") &&
    !variantLower.startsWith("8×10″ — large walnut");

  const rawCutout = resolveBlankCutout(
    productSlug,
    dimensions?.variantLabel,
    isRound,
    activeMaterial
  );
  // Collar holder board renders with live composable Back Wood + Inset Frame Wood + isolated Nano Banana brass hook & collar overlay!
  const blankCutout = isCollarBoard ? null : rawCutout;

  const supportsWoodControls =
    isCollarBoard ||
    (!blankCutout &&
      !isRound &&
      (activeMaterial === "pale-wood" || activeMaterial === "walnut"));

  const defaultBackerWood: StudioWoodId = isCollarBoard
    ? isCollarBoardMapleVariant
      ? "maple"
      : "walnut"
    : activeMaterial === "walnut"
      ? "walnut"
      : "birch";
  const defaultFrameWood: StudioFrameWoodId = isCollarBoard
    ? isCollarBoardMapleVariant
      ? "walnut"
      : "birch"
    : activeMaterial === "walnut"
      ? "none"
      : "walnut";

  const activeBackerWood: StudioWoodId = backerWood ?? defaultBackerWood;
  const activeFrameWood: StudioFrameWoodId = frameWood ?? defaultFrameWood;
  const activeBackerMeta =
    STUDIO_WOODS.find((w) => w.id === activeBackerWood) ?? STUDIO_WOODS[0];
  const activeFrameMeta =
    STUDIO_FRAME_WOODS.find((w) => w.id === activeFrameWood) ?? STUDIO_FRAME_WOODS[0];

  const WOOD_CLASS_MAP: Record<StudioWoodId, string> = {
    walnut: styles.woodWalnut,
    birch: styles.woodBirch,
    maple: styles.woodMaple,
    oak: styles.woodOak,
    cherry: styles.woodCherry,
    charcoal: styles.woodCharcoal,
    espresso: styles.woodEspresso,
  };

  const OUTER_FRAME_CLASS_MAP: Partial<Record<StudioWoodId, string>> = {
    walnut: styles.outerFrameWalnut,
    charcoal: styles.outerFrameCharcoal,
    birch: styles.outerFrameBirch,
    maple: styles.outerFrameMaple,
  };

  const woodInkToneClass =
    activeBackerMeta.inkMode === "light"
      ? styles.toneWalnut
      : activeBackerMeta.inkMode === "char"
        ? styles.toneWalnutChar
        : styles.tonePaleWood;

  const displaySurfaceLabel = isCollarBoard
    ? `${activeBackerMeta.label} · ${
        activeFrameWood === "none" ? "No Border" : `${activeFrameMeta.label} Frame`
      } · Brass Hook`
    : supportsWoodControls && (frameWood !== null || backerWood !== null)
      ? `${activeBackerMeta.label} Back · ${
          activeFrameWood === "none" ? "Frameless" : `${activeFrameMeta.label} Frame`
        }`
      : (blankCutout?.surfaceLabel ?? surface.label);

  const activeToneClass = supportsWoodControls
    ? woodInkToneClass
    : (blankCutout?.toneClassOverride ?? surface.toneClass);

  // Raised 1/8" wood lettering applies cleanly to wood & slate plaques/boards/boxes (not tiny metal keychains, suncatchers, or leather straps)
  const canUseRaisedLetters =
    activeMaterial !== "metal" &&
    activeMaterial !== "leather" &&
    productSlug !== "window-suncatcher" &&
    (!dimensions || Math.max(dimensions.widthIn, dimensions.heightIn) >= 3);
  const physicalAspect =
    dimensions && !isRound ? dimensions.widthIn / Math.max(dimensions.heightIn, 0.25) : 4 / 3;
  const isWideStrip = !isRound && !blankCutout && !isCollarBoard && physicalAspect >= 1.65;
  const pieceWMm = dimensions?.widthMm ?? (isRound ? 90 : 203);
  const pieceHMm = dimensions?.heightMm ?? (isRound ? 90 : 152);
  const maxWMm = dimensions?.maxWidthMm ?? pieceWMm;
  const maxHMm = dimensions?.maxHeightMm ?? pieceHMm;
  const topOverhangMm = blankCutout ? pieceWMm * blankCutout.topOverhangRatio : 0;
  const bottomOverhangRatio = isCollarBoard ? 0.27 : (blankCutout?.bottomOverhangRatio ?? 0);
  const bottomOverhangMm = bottomOverhangRatio ? pieceHMm * bottomOverhangRatio : 0;
  const maxTopOverhangMm = blankCutout ? maxWMm * blankCutout.topOverhangRatio : 0;
  const maxBottomOverhangMm = bottomOverhangRatio ? maxHMm * bottomOverhangRatio : 0;
  const topOverhangHeightPct =
    blankCutout && pieceHMm > 0 ? (topOverhangMm / pieceHMm) * 100 : 0;
  const scalePropsActive = Boolean(dimensions) && showScaleProps;
  const scaleLayout = computeStageScaleLayout(
    pieceWMm,
    pieceHMm,
    scalePropsActive,
    maxWMm,
    maxHMm,
    scalePropsActive ? maxTopOverhangMm : topOverhangMm,
    scalePropsActive ? maxBottomOverhangMm : bottomOverhangMm
  );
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
  const isCompactPiece = Boolean(
    blankCutout?.compactText || (dimensions && Math.max(dimensions.widthIn, dimensions.heightIn) <= 2.5)
  );

  const trimmedName = (petName || "").trim();
  const displayName = trimmedName || "Biscuit";
  const isPlaceholder = !trimmedName;
  const dateLine = (dates || "").trim() || (isPlaceholder ? "2011 — 2026" : "");
  const noteLine = (message || "").trim();

  const activeFont = ENGRAVING_FONTS.find((f) => f.id === fontId) ?? ENGRAVING_FONTS[0];
  const activeSymbolMeta = getEngravingSymbol(symbolId);

  const selectFont = (font: EngravingFontOption) => {
    setFontId(font.id);
    onFontChange?.(font);
  };

  // Raised letters are cut from 1/8" stock, and the hairlines of most scripts
  // and book faces snap in it. Move to a face that survives.
  const raisedFont = isRaised ? raisedSafeFont(fontId) : fontId;
  useEffect(() => {
    if (raisedFont !== fontId) setFontId(raisedFont);
  }, [raisedFont, fontId, setFontId]);

  // Base rem size scales automatically for longer names, then multiplies by font balance + Name Size slider.
  // Also auto-fits the longest single word so wide uppercase/tracked fonts (e.g. Cinzel, Montserrat)
  // NEVER break mid-word or clip past the inner engraving zone.
  const baseNameRem = displayName.length > 18 ? 1.6 : displayName.length > 11 ? 2.15 : 2.75;
  const fontMult = activeFont.sizeMultiplier ?? 1;
  const effectiveTransform: "uppercase" | "lowercase" | "none" = activeFont.uppercase
    ? "uppercase"
    : "none";
  const longestWordLen = Math.max(
    1,
    ...displayName.split(/\s+/).filter(Boolean).map((w) => w.length)
  );
  const baseTrackingEm = Number.parseFloat(activeFont.letterSpacing) || 0;
  const totalTrackingEm = Math.max(-0.05, baseTrackingEm + letterSpacingOffset);
  const effectiveLetterSpacing = `${totalTrackingEm.toFixed(3)}em`;
  const effectiveSubLetterSpacing = `${Math.max(-0.04, 0.08 + subLetterSpacingOffset).toFixed(3)}em`;
  const gapMult = lineGapScale / 100;
  const effectiveLineHeight = Number((0.98 * gapMult).toFixed(2));
  const estGlyphEm = Math.max(
    0.42,
    (effectiveTransform === "uppercase" ? 0.8 : 0.63) + totalTrackingEm + strokeThickness * 0.04
  );
  const fitNameCqw = (desiredCqw: number, availableCqw: number) => {
    const maxCqw = availableCqw / (longestWordLen * estGlyphEm);
    return Math.max(4.5, Math.min(desiredCqw, maxCqw)).toFixed(1);
  };
  const wordScaleCap = Math.min(1, 5.8 / (longestWordLen * estGlyphEm));
  const computedNameRem = (baseNameRem * fontMult * (nameScale / 100) * Math.max(0.55, wordScaleCap)).toFixed(2);
  const computedDatesRem = (1.02 * (subScale / 100)).toFixed(2);
  const computedMsgRem = (0.88 * (subScale / 100)).toFixed(2);
  const symCategoryBoost =
    activeSymbolMeta.category === "breed"
      ? 1.8
      : activeSymbolMeta.category === "clipart"
        ? 1.55
        : 1.35;
  const symAspect = Math.max(0.65, Math.min(2.2, activeSymbolMeta.aspect ?? 1));
  const computedSymbolPx = Math.round(42 * symCategoryBoost * (symbolScale / 100));
  const computedSymbolWPx = Math.round(computedSymbolPx * symAspect);

  /* A low, wide piece runs out of height long before it runs out of width, so
   * its lettering is held to a share of the height as well. */
  const onStrap = isWideStrip && isStrap(pieceWMm, pieceHMm);
  const strapSizes = onStrap
    ? strapRow({
        widthMm: pieceWMm,
        heightMm: pieceHMm,
        symbolMm: symbolId !== "none" ? symbolSizeMmFor(symbolId, symbolScale) : 0,
        nameMm:
          nameSizeIn(displayName, { fontId, nameScale, letterSpacingOffset }, pieceWMm / 25.4) * 25.4,
        subMm: dateLine || noteLine ? subSizeIn({ subScale }) * 25.4 : 0,
        nameEm: displayName.length * estGlyphEm,
        subEm: subParagraph(noteLine, dateLine).length * 0.58,
      })
    : null;
  const stripHeightCqw = (100 / Math.max(physicalAspect, 0.1)) * (noteLine ? 0.76 : 1);
  /** Font size on a wide strip: as wanted, but no more than its share of the height. */
  const stripCqw = (wanted: number, share: number) =>
    Math.min(wanted, stripHeightCqw * share).toFixed(1);
  const strapCqw = (sizeMm: number) => `${((sizeMm / pieceWMm) * 100).toFixed(2)}cqw`;

  /* The urn plate is wide too, but its lettering is sized from the width. Its
   * whole stack is brought down together until it stands inside the plate. */
  const wideBlankScale = (() => {
    if (!blankCutout || isRound || isCompactPiece || physicalAspect < 1.65) return 1;
    const nameCqw = Number(fitNameCqw(16.5 * fontMult * (nameScale / 100), 78));
    const stackCqw =
      (symbolId !== "none" ? 17 * symCategoryBoost * (symbolScale / 100) + 4 + symbolGap : 0) +
      nameCqw * effectiveLineHeight +
      (dateLine ? 3.5 + subGap + 7.4 * 1.6 * (subScale / 100) : 0) +
      (noteLine
        ? 5.5 * gapMult + 6.2 * 1.4 * (subScale / 100) * Math.ceil(noteLine.length / 28)
        : 0);
    return Math.min(1, ((100 / physicalAspect) * 0.84) / stackCqw);
  })();

  // Laser burn depth / darkness styling (applies to laser-engraved text & symbol)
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
  const zoneNudgeTransform = verticalNudge !== 0 ? `translateY(${verticalNudge}%)` : undefined;

  // Estimated physical engraved name height in inches & mm based on piece height + Name Size slider
  const estNameHeightIn = dimensions
    ? Math.max(
        0.18,
        Math.round(dimensions.heightIn * 0.135 * (nameScale / 100) * 100) / 100
      )
    : null;
  const estNameHeightMm = estNameHeightIn ? Math.round(estNameHeightIn * 25.4) : null;
  const pieceScale = dimensions?.variantScale ?? 1;

  const isCustomized =
    nameScale !== 100 ||
    subScale !== 100 ||
    symbolScale !== 100 ||
    letterSpacingOffset !== 0 ||
    subLetterSpacingOffset !== 0 ||
    lineGapScale !== 100 ||
    symbolGap !== 0 ||
    subGap !== 0 ||
    strokeThickness !== 0 ||
    textCase !== "auto" ||
    verticalNudge !== 0 ||
    burnDarkness !== 100 ||
    symbolId !== defaultSymbol ||
    fontId !== defaultFont ||
    frameWood !== null ||
    backerWood !== null;

  const resetCustom = () => {
    setNameScale(100);
    setSubScale(100);
    setSymbolScale(100);
    setLetterSpacingOffset(0);
    setSubLetterSpacingOffset(0);
    setLineGapScale(100);
    setSymbolGap(0);
    setSubGap(0);
    setStrokeThickness(0);
    setTextCase("auto");
    setVerticalNudge(0);
    setBurnDarkness(100);
    setSymbolId(defaultSymbol);
    setFontId(defaultFont);
    setActiveMaterial(material);
    setFrameWood(null);
    setBackerWood(null);
  };

  return (
    <figure className={`${styles.frame}${className ? ` ${className}` : ""}`}>
      {showStage && (
        <>
          {/* Studio Header Rail */}
          <div className={styles.topBar}>
        <div className={styles.topLeft}>
          <span className={styles.liveDot} aria-hidden="true" />
          <span className={styles.surfaceTitle}>
            {displaySurfaceLabel}
            {dimensions ? ` · ${dimensions.imperialLabel}` : ""}
          </span>
        </div>
        <div className={styles.topRight}>
          {dimensions && (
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
          <span className={styles.activeSummary}>
            {activeFont.label} · {activeSymbolMeta.label}
          </span>
          {isCustomized && (
            <button type="button" className={styles.resetBtn} onClick={resetCustom}>
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Photorealistic Blank Surface + Optically Blended Laser Engraving */}
      <div
        className={`${styles.stage} ${styles.stageRect} ${activeToneClass}`}
        onDragStart={(e) => e.preventDefault()}
        onContextMenu={(e) => e.preventDefault()}
        role="img"
        aria-label={
          isPlaceholder
            ? `Sample engraving preview on ${displaySurfaceLabel}${dimensions ? ` (${dimensions.imperialLabel} ${dimensions.shapeLabel})` : ""}. Type your pet's name to update live.`
            : `Live engraving preview: ${displayName}${dateLine ? `, ${dateLine}` : ""}${noteLine ? `, ${noteLine}` : ""} on ${displaySurfaceLabel}${dimensions ? ` (${dimensions.imperialLabel} ${dimensions.shapeLabel})` : ""}`
        }
      >
        <div className={styles.pieceScaler}>
          <div className={styles.scaleScene} style={sceneStyle}>
            {/* Real-scale Ballpoint Pen (Left · 5.5″ / 140 mm vertical height reference) */}
            {scalePropsActive && (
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

            {/* Real-scale Credit Card (Below · 3.37″ / 85.6 mm horizontal width reference) */}
            {scalePropsActive && (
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

            {/* Keepsake plaque/disc/tag positioned in exact millimeter proportion to pen & card */}
            <div
              className={styles.scalePieceSlot}
              style={{
                left: `${scaleLayout.piece.leftPct}%`,
                top: `${scaleLayout.piece.topPct}%`,
                width: `${scaleLayout.piece.widthPct}%`,
                height: `${scaleLayout.piece.heightPct}%`,
              }}
            >
              {/* Exact hugging architectural dimension lines */}
              {dimensions && showScaleProps && (
                <>
                  <div
                    className={styles.dimTop}
                    style={
                      topOverhangHeightPct > 0
                        ? { bottom: `calc(100% + ${topOverhangHeightPct.toFixed(1)}% + 10px)` }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    <span className={`${styles.dimLineH} ${styles.dimLineHLeft}`} />
                    <span className={styles.dimPill}>
                      {dimensions.isRound
                        ? `Ø ${dimensions.diameterIn}″ · ${dimensions.diameterMm} mm`
                        : `${dimensions.widthIn}″ · ${dimensions.widthMm} mm`}
                    </span>
                    <span className={`${styles.dimLineH} ${styles.dimLineHRight}`} />
                  </div>
                  {!dimensions.isRound && !blankCutout?.hideRightDim && (
                    <div className={styles.dimRight} aria-hidden="true">
                      <span className={`${styles.dimLineV} ${styles.dimLineVTop}`} />
                      <span className={styles.dimPillV}>
                        {dimensions.heightIn}″ · {dimensions.heightMm} mm
                      </span>
                      <span className={`${styles.dimLineV} ${styles.dimLineVBot}`} />
                    </div>
                  )}
                </>
              )}

              {blankCutout ? (
                <div className={styles.cutoutPlaque}>
                  {/* Real Nano Banana overhead studio cutout matched 1-to-1 to the studio photo */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={blankCutout.src}
                    alt=""
                    className={`${styles.cutoutBlankImg} ${
                      blankCutout.align === "top"
                        ? styles.cutoutBlankTop
                        : blankCutout.align === "fill"
                        ? styles.cutoutBlankFill
                        : styles.cutoutBlankBottom
                    }`}
                    draggable={false}
                  />

                  <div
                    className={`${styles.engraveZone}${
                      isPlaceholder ? ` ${styles.isPlaceholder}` : ""
                    }${isRaised && canUseRaisedLetters ? ` ${styles.zoneRaisedOverride}` : ""}`}
                    style={{
                      padding: blankCutout.engravePadding,
                      transform:
                        [zoneNudgeTransform, wideBlankScale < 1 && `scale(${wideBlankScale.toFixed(3)})`]
                          .filter(Boolean)
                          .join(" ") || undefined,
                    }}
                  >
                    {symbolId !== "none" && (
                      <span
                        className={styles.symbolWrap}
                        style={{
                          width: isCompactPiece
                            ? `clamp(8px, ${(18 * symCategoryBoost * symAspect * (symbolScale / 100)).toFixed(1)}cqw, ${Math.round(computedSymbolWPx * 0.85)}px)`
                            : `clamp(14px, ${(17 * symCategoryBoost * symAspect * (symbolScale / 100)).toFixed(1)}cqw, ${computedSymbolWPx}px)`,
                          height: isCompactPiece
                            ? `clamp(8px, ${(18 * symCategoryBoost * (symbolScale / 100)).toFixed(1)}cqw, ${Math.round(computedSymbolPx * 0.85)}px)`
                            : `clamp(14px, ${(17 * symCategoryBoost * (symbolScale / 100)).toFixed(1)}cqw, ${computedSymbolPx}px)`,
                          marginBottom: `${((isCompactPiece ? 3 : 4) + symbolGap).toFixed(2)}cqw`,
                          opacity: burnOpacity,
                          filter: burnFilter,
                        }}
                      >
                        <EngravingSymbolSvg id={symbolId} className={styles.pawIcon} />
                      </span>
                    )}

                    {isRaised && canUseRaisedLetters ? (
                      <RaisedWoodText
                        text={displayName}
                        finish={activeRaisedFinish}
                        shadowConfig={raisedShadow}
                        strokeThicknessPx={strokeThickness}
                        className={styles.engraveName}
                        textStyle={{
                          fontFamily: activeFont.familyCss,
                          fontWeight: activeFont.weight,
                          textTransform: effectiveTransform,
                          letterSpacing: effectiveLetterSpacing,
                          lineHeight: effectiveLineHeight,
                          maxWidth: blankCutout.maxTextWidthPct
                            ? `${blankCutout.maxTextWidthPct}%`
                            : "100%",
                          fontSize: isCompactPiece
                            ? `clamp(0.42rem, ${fitNameCqw(17.5 * fontMult * (nameScale / 100), blankCutout.maxTextWidthPct ? blankCutout.maxTextWidthPct * 0.84 : 74)}cqw, ${(Number(computedNameRem) * 0.92).toFixed(2)}rem)`
                            : `clamp(0.6rem, ${fitNameCqw(16.5 * fontMult * (nameScale / 100), blankCutout.maxTextWidthPct ? blankCutout.maxTextWidthPct * 0.86 : 78)}cqw, ${computedNameRem}rem)`,
                        }}
                      />
                    ) : (
                      <span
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
                          maxWidth: blankCutout.maxTextWidthPct
                            ? `${blankCutout.maxTextWidthPct}%`
                            : "100%",
                          fontSize: isCompactPiece
                            ? `clamp(0.42rem, ${fitNameCqw(17.5 * fontMult * (nameScale / 100), blankCutout.maxTextWidthPct ? blankCutout.maxTextWidthPct * 0.84 : 74)}cqw, ${(Number(computedNameRem) * 0.92).toFixed(2)}rem)`
                            : `clamp(0.6rem, ${fitNameCqw(16.5 * fontMult * (nameScale / 100), blankCutout.maxTextWidthPct ? blankCutout.maxTextWidthPct * 0.86 : 78)}cqw, ${computedNameRem}rem)`,
                        }}
                      >
                        {displayName}
                      </span>
                    )}

                    {dateLine && (
                      <span
                        className={`${styles.engraveDates}${
                          isCompactPiece ? ` ${styles.engraveDatesCompact}` : ""
                        }`}
                        style={{
                          fontFamily:
                            activeFont.group === "serif" ? activeFont.familyCss : "var(--display)",
                          letterSpacing: effectiveSubLetterSpacing,
                          marginTop: `${((isCompactPiece ? 2.5 : 3.5) + subGap).toFixed(2)}cqw`,
                          opacity: burnOpacity,
                          filter: burnFilter,
                          fontSize: isCompactPiece
                            ? `clamp(0.32rem, ${(7.6 * (subScale / 100)).toFixed(1)}cqw, ${(Number(computedDatesRem) * 0.78).toFixed(2)}rem)`
                            : `clamp(0.48rem, ${(7.4 * (subScale / 100)).toFixed(1)}cqw, ${computedDatesRem}rem)`,
                        }}
                      >
                        {dateLine}
                      </span>
                    )}

                    {noteLine && !isCompactPiece && (
                      <>
                        <span
                          className={styles.engraveDivider}
                          style={{
                            margin: `${(3 * gapMult).toFixed(2)}cqw auto ${(2.5 * gapMult).toFixed(2)}cqw`,
                            width: "22cqw",
                            opacity: burnOpacity,
                          }}
                          aria-hidden="true"
                        />
                        <span
                          className={styles.engraveMessage}
                          style={{
                            fontFamily:
                              activeFont.group === "serif" ? activeFont.familyCss : "var(--sans)",
                            fontStyle: activeFont.group === "serif" ? "italic" : "normal",
                            opacity: burnOpacity,
                            filter: burnFilter,
                            fontSize: `clamp(0.48rem, ${(6.2 * (subScale / 100)).toFixed(1)}cqw, ${computedMsgRem}rem)`,
                          }}
                        >
                          {noteLine}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              ) : isCollarBoard ? (
                <div className={`${styles.collarBoardWrap} ${WOOD_CLASS_MAP[activeBackerWood]}`}>
                  {/* Optional raised thin wooden inset frame strip matching studio photo */}
                  {activeFrameWood !== "none" && (
                    <div
                      className={`${styles.collarBoardInsetFrame} ${WOOD_CLASS_MAP[activeFrameWood]}`}
                      aria-hidden="true"
                    >
                      <div
                        className={`${styles.collarBoardInsetInner} ${WOOD_CLASS_MAP[activeBackerWood]}`}
                      />
                    </div>
                  )}

                  {/* Upper-half laser engraving above the brass collar hook */}
                  <div
                    className={`${styles.engraveZone}${
                      isPlaceholder ? ` ${styles.isPlaceholder}` : ""
                    }${isRaised && canUseRaisedLetters ? ` ${styles.zoneRaisedOverride}` : ""}`}
                    style={{
                      padding: "12% 14% 50%",
                      transform: zoneNudgeTransform,
                    }}
                  >
                    {symbolId !== "none" && (
                      <span
                        className={styles.symbolWrap}
                        style={{
                          width: `clamp(14px, ${(15 * symCategoryBoost * symAspect * (symbolScale / 100)).toFixed(1)}cqw, ${computedSymbolWPx}px)`,
                          height: `clamp(14px, ${(15 * symCategoryBoost * (symbolScale / 100)).toFixed(1)}cqw, ${computedSymbolPx}px)`,
                          marginBottom: `${(3.5 + symbolGap).toFixed(2)}cqw`,
                          opacity: burnOpacity,
                          filter: burnFilter,
                        }}
                      >
                        <EngravingSymbolSvg id={symbolId} className={styles.pawIcon} />
                      </span>
                    )}

                    {isRaised && canUseRaisedLetters ? (
                      <RaisedWoodText
                        text={displayName}
                        finish={activeRaisedFinish}
                        shadowConfig={raisedShadow}
                        strokeThicknessPx={strokeThickness}
                        className={styles.engraveName}
                        textStyle={{
                          fontFamily: activeFont.familyCss,
                          fontWeight: activeFont.weight,
                          textTransform: effectiveTransform,
                          letterSpacing: effectiveLetterSpacing,
                          lineHeight: effectiveLineHeight,
                          fontSize: `clamp(0.6rem, ${fitNameCqw(17 * fontMult * (nameScale / 100), 78)}cqw, ${computedNameRem}rem)`,
                        }}
                      />
                    ) : (
                      <span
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
                          fontSize: `clamp(0.6rem, ${fitNameCqw(17 * fontMult * (nameScale / 100), 78)}cqw, ${computedNameRem}rem)`,
                        }}
                      >
                        {displayName}
                      </span>
                    )}

                    {dateLine && (
                      <span
                        className={styles.engraveDates}
                        style={{
                          fontFamily:
                            activeFont.group === "serif" ? activeFont.familyCss : "var(--display)",
                          letterSpacing: effectiveSubLetterSpacing,
                          marginTop: `${(3 + subGap).toFixed(2)}cqw`,
                          opacity: burnOpacity,
                          filter: burnFilter,
                          fontSize: `clamp(0.55rem, ${(7.2 * (subScale / 100)).toFixed(1)}cqw, ${computedDatesRem}rem)`,
                        }}
                      >
                        {dateLine}
                      </span>
                    )}

                    {noteLine && (
                      <>
                        <span
                          className={styles.engraveDivider}
                          style={{
                            margin: `${(2.5 * gapMult).toFixed(2)}cqw auto ${(2 * gapMult).toFixed(2)}cqw`,
                            width: "20cqw",
                            opacity: burnOpacity,
                          }}
                          aria-hidden="true"
                        />
                        <span
                          className={styles.engraveMessage}
                          style={{
                            fontFamily:
                              activeFont.group === "serif" ? activeFont.familyCss : "var(--sans)",
                            fontStyle: activeFont.group === "serif" ? "italic" : "normal",
                            opacity: burnOpacity,
                            filter: burnFilter,
                            fontSize: `clamp(0.5rem, ${(5.5 * (subScale / 100)).toFixed(1)}cqw, ${computedMsgRem}rem)`,
                          }}
                        >
                          {noteLine}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Isolated Nano Banana aged-brass J-hook + hanging green woven collar + brass tag */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/engraving-blanks/cutouts/collar-hook-hardware.png"
                    alt=""
                    className={styles.collarHookHardwareImg}
                    draggable={false}
                  />
                </div>
              ) : (
                <div
                  className={`${styles.shapedPlaque} ${
                    supportsWoodControls
                      ? activeFrameWood === "none"
                        ? WOOD_CLASS_MAP[activeBackerWood]
                        : `${styles.woodFrameOuter} ${OUTER_FRAME_CLASS_MAP[activeFrameWood] ?? WOOD_CLASS_MAP[activeFrameWood]}`
                      : surface.edgeClass
                  }`}
                  style={
                    supportsWoodControls
                      ? undefined
                      : activeMaterial === "pale-wood"
                        ? undefined
                        : { backgroundImage: `url(${surface.grainImage})` }
                  }
                >
                  <div
                    className={
                      supportsWoodControls
                        ? activeFrameWood === "none"
                          ? undefined
                          : `${styles.woodFrameInner} ${WOOD_CLASS_MAP[activeBackerWood]}`
                        : activeMaterial === "pale-wood"
                          ? styles.edgePaleWoodInner
                          : undefined
                    }
                    style={
                      supportsWoodControls && activeFrameWood !== "none"
                        ? undefined
                        : !supportsWoodControls && activeMaterial === "pale-wood"
                          ? undefined
                          : { width: "100%", height: "100%", position: "relative" }
                    }
                  >
                    <div
                      className={`${styles.engraveZone} ${onStrap ? styles.zoneStrap : isWideStrip ? styles.zoneWide : styles.zoneRect}${
                        isPlaceholder ? ` ${styles.isPlaceholder}` : ""
                      }${isRaised && canUseRaisedLetters ? ` ${styles.zoneRaisedOverride}` : ""}`}
                      style={strapSizes ? { gap: strapCqw(strapSizes.gapMm) } : undefined}
                    >
                      {symbolId !== "none" && (
                        <span
                          className={styles.symbolWrap}
                          style={{
                            width: strapSizes
                              ? strapCqw(strapSizes.symbolMm)
                              : isWideStrip
                              ? `clamp(10px, ${stripCqw(11 * symCategoryBoost * symAspect * (symbolScale / 100), 0.25 * symAspect)}cqw, ${Math.round(computedSymbolWPx * 0.7)}px)`
                              : `clamp(14px, ${(13 * symCategoryBoost * symAspect * (symbolScale / 100)).toFixed(1)}cqw, ${computedSymbolWPx}px)`,
                            height: strapSizes
                              ? strapCqw(strapSizes.symbolMm)
                              : isWideStrip
                              ? `clamp(10px, ${stripCqw(11 * symCategoryBoost * (symbolScale / 100), 0.25)}cqw, ${Math.round(computedSymbolPx * 0.7)}px)`
                              : `clamp(14px, ${(13 * symCategoryBoost * (symbolScale / 100)).toFixed(1)}cqw, ${computedSymbolPx}px)`,
                            marginBottom: onStrap ? 0 : Math.round((isWideStrip ? 2 : 8) + symbolGap * 2.5),
                          }}
                        >
                          <EngravingSymbolSvg id={symbolId} className={styles.pawIcon} />
                        </span>
                      )}

                      {isRaised && canUseRaisedLetters ? (
                        <RaisedWoodText
                          text={displayName}
                          finish={activeRaisedFinish}
                          shadowConfig={raisedShadow}
                          strokeThicknessPx={strokeThickness}
                          className={styles.engraveName}
                          textStyle={{
                            fontFamily: activeFont.familyCss,
                            fontWeight: activeFont.weight,
                            textTransform: effectiveTransform,
                            letterSpacing: effectiveLetterSpacing,
                            lineHeight: effectiveLineHeight,
                            transform: zoneNudgeTransform,
                            fontSize: strapSizes
                              ? strapCqw(strapSizes.nameMm)
                              : isWideStrip
                              ? `clamp(0.55rem, ${stripCqw(Number(fitNameCqw(12 * fontMult * (nameScale / 100), 82)), 0.3)}cqw, ${(Number(computedNameRem) * 0.8).toFixed(2)}rem)`
                              : `clamp(0.65rem, ${fitNameCqw(13 * fontMult * (nameScale / 100), 80)}cqw, ${computedNameRem}rem)`,
                          }}
                        />
                      ) : (
                        <span
                          className={styles.engraveName}
                          style={{
                            fontFamily: activeFont.familyCss,
                            fontWeight: activeFont.weight,
                            textTransform: effectiveTransform,
                            letterSpacing: effectiveLetterSpacing,
                            lineHeight: effectiveLineHeight,
                            opacity: burnOpacity,
                            filter: burnFilter,
                            transform: zoneNudgeTransform,
                            ...engravedStrokeStyle,
                            fontSize: strapSizes
                              ? strapCqw(strapSizes.nameMm)
                              : isWideStrip
                              ? `clamp(0.55rem, ${stripCqw(Number(fitNameCqw(12 * fontMult * (nameScale / 100), 82)), 0.3)}cqw, ${(Number(computedNameRem) * 0.8).toFixed(2)}rem)`
                              : `clamp(0.65rem, ${fitNameCqw(13 * fontMult * (nameScale / 100), 80)}cqw, ${computedNameRem}rem)`,
                          }}
                        >
                          {displayName}
                        </span>
                      )}

                      {(dateLine || (onStrap && noteLine)) && (
                        <span
                          className={`${styles.engraveDates}${
                            isWideStrip ? ` ${styles.engraveDatesCompact}` : ""
                          }`}
                          style={{
                            fontFamily:
                              activeFont.group === "serif" ? activeFont.familyCss : "var(--display)",
                            letterSpacing: effectiveSubLetterSpacing,
                            marginTop: onStrap ? 0 : Math.round((isWideStrip ? 1 : 7) + subGap * 2.5),
                            opacity: burnOpacity,
                            filter: burnFilter,
                            transform: zoneNudgeTransform,
                            fontSize: strapSizes
                              ? strapCqw(strapSizes.subMm)
                              : isWideStrip
                              ? `clamp(0.38rem, ${stripCqw(6.2 * (subScale / 100), 0.14)}cqw, ${(Number(computedDatesRem) * 0.78).toFixed(2)}rem)`
                              : `clamp(0.55rem, ${(6.2 * (subScale / 100)).toFixed(1)}cqw, ${computedDatesRem}rem)`,
                          }}
                        >
                          {onStrap ? subParagraph(noteLine, dateLine) : dateLine}
                        </span>
                      )}

                      {noteLine && !onStrap && (
                        <>
                          <span
                            className={styles.engraveDivider}
                            style={isWideStrip ? { margin: "3px auto 2px" } : undefined}
                            aria-hidden="true"
                          />
                          <span
                            className={styles.engraveMessage}
                            style={{
                              fontFamily:
                                activeFont.group === "serif" ? activeFont.familyCss : "var(--sans)",
                              fontStyle: activeFont.group === "serif" ? "italic" : "normal",
                              fontSize: isWideStrip
                                ? `clamp(0.38rem, ${stripCqw(4.8 * (subScale / 100), 0.12)}cqw, ${(Number(computedMsgRem) * 0.85).toFixed(2)}rem)`
                                : `clamp(0.62rem, ${(5.2 * (subScale / 100)).toFixed(1)}cqw, ${computedMsgRem}rem)`,
                            }}
                          >
                            {noteLine}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {isPlaceholder && (
          <span className={styles.samplePill}>Sample — type their name to preview live</span>
        )}
        {dimensions && (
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
        )}
      </div>

          {/* Exact Selected Measurements Readout */}
          {dimensions && (
            <div className={styles.measureBar}>
              <span>
                <strong>Selected size:</strong> {dimensions.imperialLabel} ({dimensions.metricLabel}) ·{" "}
                {dimensions.shapeLabel}
                {dimensions.clayDiscIn
                  ? ` · Clay recess: ${dimensions.clayDiscIn}″ Ø (${dimensions.clayDiscMm} mm)`
                  : ""}
              </span>
              {estNameHeightIn && estNameHeightMm && (
                <span className={styles.measureBadge}>
                  Name ≈ {estNameHeightIn}″ ({estNameHeightMm} mm) tall
                </span>
              )}
            </div>
          )}
        </>
      )}

      {showControls && (
        <>
          {/* Independent Outer Frame Wood + Interior Back Wood Swatch Pickers */}
          {supportsWoodControls && (
            <div
              className={styles.letteringBar}
              style={section === "controls" ? { borderTop: "none" } : undefined}
            >
              <div className={styles.letteringHead}>
                <span className={styles.bottomLabel}>
                  {isCollarBoard ? "Frame border wood" : "Outer frame wood"}
                </span>
                <span className={styles.letteringHint}>{activeFrameMeta.label}</span>
              </div>
              <div className={styles.swatchRow} role="group" aria-label="Choose outer frame wood">
                {STUDIO_FRAME_WOODS.map((fw) => (
                  <button
                    key={fw.id}
                    type="button"
                    aria-pressed={activeFrameWood === fw.id}
                    className={`${styles.swatchBtn}${
                      activeFrameWood === fw.id ? ` ${styles.swatchBtnActive}` : ""
                    }`}
                    onClick={() => setFrameWood(fw.id)}
                  >
                    <span
                      className={styles.swatchDot}
                      style={{
                        background:
                          fw.id === "none"
                            ? "repeating-linear-gradient(45deg, #2b302e, #2b302e 3px, #474d4a 3px, #474d4a 6px)"
                            : fw.swatch,
                      }}
                      aria-hidden="true"
                    />
                    {fw.label}
                  </button>
                ))}
              </div>

              <div className={styles.letteringHead} style={{ marginTop: 6 }}>
                <span className={styles.bottomLabel}>Back wood (board face)</span>
                <span className={styles.letteringHint}>{activeBackerMeta.label}</span>
              </div>
              <div className={styles.swatchRow} role="group" aria-label="Choose back wood">
                {STUDIO_WOODS.map((bw) => (
                  <button
                    key={bw.id}
                    type="button"
                    aria-pressed={activeBackerWood === bw.id}
                    className={`${styles.swatchBtn}${
                      activeBackerWood === bw.id ? ` ${styles.swatchBtnActive}` : ""
                    }`}
                    onClick={() => setBackerWood(bw.id)}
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
          )}

          {/* Laser-Engravable Symbols + None */}
          <div
            className={styles.symbolBar}
            style={
              section === "controls" && !supportsWoodControls
                ? { borderTop: "none" }
                : undefined
            }
          >
            <EngravingSymbolPicker
              value={symbolId}
              onChange={setSymbolId}
              symbolScale={symbolScale}
              onSymbolScaleChange={setSymbolScale}
              variant="preview"
            />
          </div>

          {/* Engraving Font Switcher (Serif, Sans-Serif, Cursive & Boutique) */}
          <div className={styles.fontBar}>
            {FONT_ROWS.map(({ group, label, pillStyle }) => {
              const fonts = ENGRAVING_FONTS.filter(
                (f) => f.group === group && (!isRaised || isRaisedSafeFont(f.id))
              );
              if (fonts.length === 0) return null;
              return (
                <div className={styles.fontRow} key={group}>
                  <span className={styles.bottomLabel}>{label}</span>
                  <div className={styles.fontPills} role="group" aria-label={`${label} engraving fonts`}>
                    {fonts.map((f) => {
                      const active = fontId === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          className={`${styles.fontPill}${active ? ` ${styles.fontPillActive}` : ""}`}
                          style={{ fontFamily: f.familyCss, ...pillStyle }}
                          aria-pressed={active}
                          onClick={() => selectFont(f)}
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

          {/* Laser Engraved vs Raised 3D Wood Appliqué Toggle */}
          {canUseRaisedLetters && (
            <div className={styles.letteringBar}>
          <div className={styles.letteringHead}>
            <span className={styles.bottomLabel}>Name lettering style</span>
            <span className={styles.letteringHint}>
              {isRaised ? "1/8″ laser-cut layered wood appliqué" : "Incised into the surface"}
            </span>
          </div>
          <div className={styles.letteringRow} role="group" aria-label="Choose lettering style">
            <button
              type="button"
              aria-pressed={!isRaised}
              className={`${styles.letteringBtn}${!isRaised ? ` ${styles.letteringBtnActive}` : ""}`}
              onClick={() => updateLettering("engraved", raisedFinishId)}
            >
              Laser Engraved (Included)
            </button>
            <button
              type="button"
              aria-pressed={isRaised}
              className={`${styles.letteringBtn}${isRaised ? ` ${styles.letteringBtnActive}` : ""}`}
              onClick={() => {
                const defaultFin: RaisedLetterFinishId =
                  activeMaterial === "walnut" || activeMaterial === "slate" ? "birch" : "walnut";
                updateLettering("raised", isRaised ? raisedFinishId : defaultFin);
              }}
            >
              {raisedIncluded
                ? "Raised 3D Wood Letters (Included)"
                : `Raised 3D Wood Letters (+$${RAISED_LETTERING_PRICE})`}
            </button>
          </div>

          {isRaised && (
            <>
              <div className={styles.swatchRow}>
                {RAISED_LETTER_FINISHES.map((fin) => (
                  <button
                    key={fin.id}
                    type="button"
                    aria-pressed={raisedFinishId === fin.id}
                    className={`${styles.swatchBtn}${
                      raisedFinishId === fin.id ? ` ${styles.swatchBtnActive}` : ""
                    }`}
                    onClick={() => updateLettering("raised", fin.id)}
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
              <RaisedShadowControls value={raisedShadow} onChange={setRaisedShadow} />
              <div className={styles.craftTip}>
                <span>
                  <strong>Layered 1/8″ wood cut &amp; glued proud.</strong> Connected script cuts as
                  one continuous piece; dates stay engraved into the backer.
                </span>
                {activeFont.group !== "cursive" && (
                  <button
                    type="button"
                    className={styles.craftTipBtn}
                    onClick={() => {
                      const f = ENGRAVING_FONTS.find((x) => x.id === RAISED_SCRIPT_FONT);
                      if (f) selectFont(f);
                    }}
                  >
                    Use connected script
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Size Controls (Name, Dates/Message, Symbol) */}
      <div className={styles.sizeBar}>
        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Name size</span>
            <span className={styles.sizeVal}>{nameScale}%</span>
          </span>
          <input
            type="range"
            min={65}
            max={170}
            step={5}
            value={nameScale}
            onChange={(e) => setNameScale(Number(e.target.value))}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Dates &amp; line</span>
            <span className={styles.sizeVal}>{subScale}%</span>
          </span>
          <input
            type="range"
            min={70}
            max={145}
            step={5}
            value={subScale}
            onChange={(e) => setSubScale(Number(e.target.value))}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Symbol size</span>
            <span className={styles.sizeVal}>{symbolScale}%</span>
          </span>
          <input
            type="range"
            min={50}
            max={400}
            step={5}
            value={symbolScale}
            disabled={symbolId === "none"}
            onChange={(e) => setSymbolScale(Number(e.target.value))}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Symbol spacing</span>
            <span className={styles.sizeVal}>
              {symbolGap === 0 ? "Auto" : `${symbolGap > 0 ? "+" : ""}${symbolGap.toFixed(1)}`}
            </span>
          </span>
          <input
            type="range"
            min={-50}
            max={100}
            step={5}
            value={Math.round(symbolGap * 10)}
            disabled={symbolId === "none"}
            onChange={(e) => setSymbolGap(Number(e.target.value) / 10)}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Name line height</span>
            <span className={styles.sizeVal}>{lineGapScale}%</span>
          </span>
          <input
            type="range"
            min={60}
            max={160}
            step={5}
            value={lineGapScale}
            onChange={(e) => setLineGapScale(Number(e.target.value))}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Dates &amp; line spacing</span>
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
            onChange={(e) => setSubGap(Number(e.target.value) / 10)}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Name letter spacing</span>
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
            onChange={(e) => setLetterSpacingOffset(Number(e.target.value) / 100)}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Dates letter spacing</span>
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
            onChange={(e) => setSubLetterSpacingOffset(Number(e.target.value) / 100)}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Vertical nudge</span>
            <span className={styles.sizeVal}>
              {verticalNudge === 0 ? "Center" : `${verticalNudge > 0 ? "+" : ""}${verticalNudge}%`}
            </span>
          </span>
          <input
            type="range"
            min={-15}
            max={15}
            step={1}
            value={verticalNudge}
            onChange={(e) => setVerticalNudge(Number(e.target.value))}
          />
        </label>

        <label className={styles.sizeControl}>
          <span className={styles.sizeTop}>
            <span className={styles.bottomLabel}>Burn darkness</span>
            <span className={styles.sizeVal}>{burnDarkness}%</span>
          </span>
          <input
            type="range"
            min={55}
            max={135}
            step={5}
            value={burnDarkness}
            disabled={isRaised && canUseRaisedLetters}
            onChange={(e) => setBurnDarkness(Number(e.target.value))}
          />
        </label>
      </div>

      {/* Interactive Surface Preview Switcher */}
      <div className={styles.bottomBar}>
        <span className={styles.bottomLabel}>Preview surface</span>
        <div className={styles.matPills} role="group" aria-label="Preview engraving surface">
          {MATERIAL_ORDER.map((matId) => {
            const meta = SURFACES[matId];
            const active = activeMaterial === matId;
            return (
              <button
                key={matId}
                type="button"
                className={`${styles.matPill}${active ? ` ${styles.matPillActive}` : ""}`}
                aria-pressed={active}
                onClick={() => setActiveMaterial(matId)}
              >
                {meta.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
        </>
      )}

      {note !== null && (
        <figcaption className={styles.note}>
          {note ?? (
            <>
              <strong>Live studio impression</strong> — before anything is cut, we email a real
              to-scale digital proof with your exact layout, font, symbol, and recess dimensions for
              your approval.
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}
