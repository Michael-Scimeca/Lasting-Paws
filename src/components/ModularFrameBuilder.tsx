"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ENGRAVING_FONTS, type EngravingFontId } from "@/data/engraving-fonts";
import {
  ENGRAVING_SYMBOLS,
  EngravingSymbolSvg,
  type EngravingSymbolId,
} from "./EngravingSymbols";
import { elementsForProduct, optionalElementCount } from "@/data/product-elements";
import {
  computeStageScaleLayout,
  type PhysicalDimensions,
} from "@/lib/dimensions";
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

export type FrameWoodFinish =
  | "walnut"
  | "charcoal"
  | "birch"
  | "oak"
  | "cherry"
  | "espresso";

export type BackerWoodFinish =
  | "birch"
  | "maple"
  | "oak"
  | "cherry"
  | "walnut"
  | "charcoal"
  | "slate";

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
export type CollarStyle = "woven" | "leather";

export interface ModularFrameConfig {
  outerFinish: OuterFrameFinish;
  frameWood: FrameWoodFinish;
  backerWood: BackerWoodFinish;
  showClay: boolean;
  pawMode: PawDisplayMode;
  showPhoto: boolean;
  photoFrameStyle: PhotoFrameStyle;
  photoFrameFinish: PhotoFrameFinish;
  showCollar: boolean;
  collarStyle: CollarStyle;
  showVial: boolean;
  showText: boolean;
  swapSides: boolean;
  fontId: EngravingFontId;
  symbolId: EngravingSymbolId;
  letteringStyle: LetteringStyle;
  raisedFinish: RaisedLetterFinishId;
  raisedShadow?: RaisedShadowConfig;
  nameScale: number;
  subScale: number;
  symbolScale: number;
  customPhotoName?: string;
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
  swatch: string;
}[] = [
  { id: "walnut", label: "American Walnut", swatch: "#5B3B24" },
  { id: "charcoal", label: "Matte Charcoal", swatch: "#242826" },
  { id: "birch", label: "Natural Birch", swatch: "#DFC59B" },
  { id: "oak", label: "Honey Oak", swatch: "#B58145" },
  { id: "cherry", label: "Rich Cherry", swatch: "#7E3C26" },
  { id: "espresso", label: "Dark Espresso", swatch: "#2E1E14" },
];

const BACKER_WOODS: {
  id: BackerWoodFinish;
  label: string;
  swatch: string;
  isDark: boolean;
}[] = [
  { id: "birch", label: "Baltic Birch", swatch: "#E8D2AE", isDark: false },
  { id: "maple", label: "Hard Maple", swatch: "#F0E0C2", isDark: false },
  { id: "oak", label: "Honey Oak", swatch: "#C7965B", isDark: false },
  { id: "cherry", label: "Rich Cherry", swatch: "#8B452A", isDark: true },
  { id: "walnut", label: "American Walnut", swatch: "#573722", isDark: true },
  { id: "charcoal", label: "Charcoal Wood", swatch: "#282C2A", isDark: true },
  { id: "slate", label: "Natural Slate", swatch: "#3D4245", isDark: true },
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
    showPhoto: true,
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
  if (config.showPhoto) {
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
  if (config.showVial) parts.push("Fur vial recess");
  if (config.showCollar) {
    parts.push(config.collarStyle === "leather" ? "Collar slot (leather)" : "Collar slot (woven)");
  }
  if (config.showText) {
    const fontLabel =
      ENGRAVING_FONTS.find((f) => f.id === config.fontId)?.label ?? config.fontId;
    const symLabel =
      config.symbolId !== "none"
        ? ENGRAVING_SYMBOLS.find((s) => s.id === config.symbolId)?.label
        : null;
    if (config.letteringStyle === "raised") {
      const finLabel = getRaisedLetterFinish(config.raisedFinish).label;
      parts.push(
        `Raised 3D ${finLabel} wood name (${fontLabel}${symLabel ? ` · ${symLabel}` : ""}) + engraved dates`
      );
    } else {
      parts.push(symLabel ? `Engraving (${fontLabel} · ${symLabel})` : `Engraving (${fontLabel})`);
    }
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
        <img src={photoSrc} alt="Pet portrait preview" className={styles.photoFramelessImg} />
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
        <img src={photoSrc} alt="Pet portrait preview" className={styles.photoApertureImg} />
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

export interface ModularFrameRuntime {
  uploadedPhotoUrl: string | null;
  setUploadedPhotoUrl: (url: string | null) => void;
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
}

export function useModularFrameRuntime(wrapSignal = 0): ModularFrameRuntime {
  const [uploadedPhotoUrl, setUploadedPhotoUrl] = useState<string | null>(null);
  const [wrapPaperId, setWrapPaperId] = useState<WrapPaperId>("charcoal-woodgrain");
  const [wrapPlaySignal, setWrapPlaySignal] = useState(0);
  const [wrapPauseSignal, setWrapPauseSignal] = useState(0);
  const [wrapUnwrapSignal, setWrapUnwrapSignal] = useState(0);
  const [wrapManual, setWrapManual] = useState<number | null>(null);
  const [wrapProgress, setWrapProgress] = useState(0);
  const [wrapPlaying, setWrapPlaying] = useState(false);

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
}: ModularFrameBuilderProps) {
  const internalRuntime = useModularFrameRuntime(externalRuntime ? 0 : wrapSignal);
  const rt = externalRuntime ?? internalRuntime;
  const {
    uploadedPhotoUrl,
    setUploadedPhotoUrl,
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
  } = rt;

  const fileInputRef = useRef<HTMLInputElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const frameBoxRef = useRef<HTMLDivElement>(null);
  const [boxFraction, setBoxFraction] = useState({ x: 0.25, y: 0.14, w: 0.5, h: 0.72 });
  const [showScaleProps, setShowScaleProps] = useState(true);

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

  const activeSymbolMeta = useMemo(
    () => ENGRAVING_SYMBOLS.find((s) => s.id === config.symbolId) ?? ENGRAVING_SYMBOLS[0],
    [config.symbolId]
  );

  const isRaised = config.letteringStyle === "raised";
  const raisedIncluded = isRaisedLetteringIncluded(productSlug);
  const activeRaisedFinish = useMemo(
    () => getRaisedLetterFinish(config.raisedFinish),
    [config.raisedFinish]
  );
  const activeRaisedShadow = config.raisedShadow ?? DEFAULT_RAISED_SHADOW;

  const displayName = petName.trim() || "Cody";
  const displayDates = dates.trim() || (petName.trim() ? "" : "2008–2025");
  const displayNote =
    engravingNote.trim() || (petName.trim() ? "" : "Forever in our hearts");

  const subParts = [displayNote, displayDates].filter(Boolean);
  const subLine = subParts.join(" · ");

  // Live responsive container-query sizes relative to the true wood frame width
  const baseNameCqw = displayName.length > 16 ? 5.2 : displayName.length > 10 ? 6.2 : 7.4;
  const fontMult = activeFont.sizeMultiplier ?? 1;
  const computedNameCqw = `${(baseNameCqw * fontMult * (config.nameScale / 100)).toFixed(2)}cqw`;
  const computedSubCqw = `${(3.15 * (config.subScale / 100)).toFixed(2)}cqw`;
  const computedSymCqw = `${(5.0 * (config.symbolScale / 100)).toFixed(2)}cqw`;

  // True-to-proportion clay disc scale relative to frame physical width
  const clayScaleFactor = useMemo(() => {
    if (!dimensions?.clayDiscIn || !dimensions.widthIn) return 1;
    const ratio = (dimensions.clayDiscIn / dimensions.widthIn) / (3.75 / 10);
    return Math.max(0.74, Math.min(1.18, ratio));
  }, [dimensions]);

  const estNameHeightIn = dimensions
    ? Math.max(0.25, Math.round(dimensions.heightIn * 0.1 * (config.nameScale / 100) * 100) / 100)
    : null;
  const estNameHeightMm = estNameHeightIn ? Math.round(estNameHeightIn * 25.4) : null;
  const frameW = dimensions?.widthIn ?? 10;
  const frameH = dimensions?.heightIn ?? 8;
  const frameWMm = dimensions?.widthMm ?? Math.round(frameW * 25.4);
  const frameHMm = dimensions?.heightMm ?? Math.round(frameH * 25.4);
  const maxWMm = dimensions?.maxWidthMm ?? frameWMm;
  const maxHMm = dimensions?.maxHeightMm ?? frameHMm;
  const isPortraitOrSquare = frameW / Math.max(frameH, 0.25) < 1.12;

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
    oak: styles.frameWoodOak,
    cherry: styles.frameWoodCherry,
    espresso: styles.frameWoodEspresso,
  };
  const BACKER_WOOD_CLASS_MAP: Record<BackerWoodFinish, string> = {
    birch: styles.surfaceBirch,
    maple: styles.surfaceMaple,
    oak: styles.surfaceOak,
    cherry: styles.surfaceCherry,
    walnut: styles.surfaceWalnut,
    charcoal: styles.surfaceCharcoal,
    slate: styles.surfaceSlate,
  };
  const outerFrameClass = FRAME_WOOD_CLASS_MAP[activeFrameWood.id];
  const backerSurfaceClass = BACKER_WOOD_CLASS_MAP[activeBackerWood.id];

  const photoSrc = uploadedPhotoUrl || "/images/frame-builder/sample-pet-portrait.jpg";

  const topCount =
    (config.showClay ? 1 : 0) + (config.showPhoto ? 1 : 0) + (config.showVial ? 1 : 0);
  const hasAnything = topCount > 0 || config.showText || config.showCollar;

  const update = (patch: Partial<ModularFrameConfig>) => {
    onChange({ ...config, ...patch });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedPhotoUrl) URL.revokeObjectURL(uploadedPhotoUrl);
    const url = URL.createObjectURL(file);
    setUploadedPhotoUrl(url);
    update({ showPhoto: true, customPhotoName: file.name });
  };

  const handleReset = () => {
    if (uploadedPhotoUrl) {
      URL.revokeObjectURL(uploadedPhotoUrl);
      setUploadedPhotoUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange(getModularFrameDefaults(productSlug));
  };

  const collarSrc =
    config.collarStyle === "leather"
      ? "/images/frame-builder/insert-collar-leather.png"
      : "/images/frame-builder/insert-collar-woven.png";

  return (
    <div className={styles.root}>
      {/* Top Studio Switcher Header + Stage (Left Column) */}
      {showStage && (
        <>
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
          style={{ backgroundImage: `url(${activeWrapPaper.image})` }}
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
                }}
              >
                {/* Architectural Dimension Callouts hugging exact physical frame edges */}
                {dimensions && (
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

                {/* True-ratio solid hardwood outer frame + independently selectable interior backer wood */}
                <div ref={frameBoxRef} className={`${styles.frameWoodBox} ${outerFrameClass}`}>
                  <div className={`${styles.frameInteriorSurface} ${backerSurfaceClass}`}>
                    {/* Modular interior backplate */}
                    <div
                      className={`${styles.interior}${!config.showCollar ? ` ${styles.interiorCompact}` : ""}`}
                    >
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
                            className={`${styles.topRow}${config.swapSides ? ` ${styles.topRowSwapped}` : ""}`}
                          >
                            {config.showClay && (
                              <div
                                className={`${styles.slot} ${styles.slotClay}${topCount === 1 ? ` ${styles.slotClaySolo}` : ""
                                  }${topCount === 3 ? ` ${styles.slotClayTriple}` : ""}`}
                              >
                                {config.pawMode === "clay" ? (
                                  <div
                                    className={styles.clayRecess}
                                    style={{
                                      transform:
                                        Math.abs(clayScaleFactor - 1) > 0.02
                                          ? `scale(${clayScaleFactor.toFixed(3)})`
                                          : undefined,
                                      transition: "transform 220ms ease",
                                    }}
                                  >
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src="/images/frame-builder/insert-clay-paw.png"
                                      alt="Clinic clay paw print disc"
                                      className={styles.clayDiscImg}
                                    />
                                    {dimensions?.clayDiscIn && (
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
                                className={`${styles.slot} ${styles.slotVial}${topCount === 1 ? ` ${styles.slotVialSolo}` : ""
                                  }`}
                              >
                                <div className={styles.vialPocket}>
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src="/images/frame-builder/insert-fur-vial.png?v=2"
                                    alt="Corked glass fur keepsake vial nestled in a bottle-shaped recessed wood pocket"
                                    className={styles.vialImg}
                                    draggable={false}
                                  />
                                </div>
                              </div>
                            )}

                            {config.showPhoto && (
                              <div
                                className={`${styles.slot} ${styles.slotPhoto}${topCount === 1 ? ` ${styles.slotPhotoSolo}` : ""
                                  }${topCount === 3 ? ` ${styles.slotPhotoTriple}` : ""}`}
                              >
                                <div
                                  className={`${styles.photoWrap}${config.photoFrameStyle === "oval" ? ` ${styles.photoWrapOval}` : ""
                                    }${config.photoFrameStyle === "arch" ? ` ${styles.photoWrapArch}` : ""}`}
                                >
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

                        {/* MIDDLE LASER-ENGRAVED OR RAISED 3D INSCRIPTION BAND */}
                        {config.showText && (
                          <div
                            className={`${styles.engraveBand} ${isRaised
                              ? styles.engraveBandRaised
                              : isDarkBacker
                                ? styles.engraveWalnut
                                : styles.engraveBirch
                              }${topCount === 0 || isPortraitOrSquare ? ` ${styles.engraveBandStacked}` : ""}`}
                          >
                            {config.symbolId !== "none" && (
                              <span
                                className={`${styles.engraveSymbol} ${isRaised
                                  ? isDarkBacker
                                    ? styles.engraveSubEngravedWalnut
                                    : styles.engraveSubEngravedBirch
                                  : ""
                                  }`}
                                style={{ width: computedSymCqw, height: computedSymCqw }}
                                aria-hidden="true"
                              >
                                <EngravingSymbolSvg id={config.symbolId} />
                              </span>
                            )}
                            {isRaised ? (
                              <RaisedWoodText
                                text={displayName}
                                finish={activeRaisedFinish}
                                shadowConfig={activeRaisedShadow}
                                className={styles.engraveName}
                                textStyle={{
                                  fontFamily: activeFont.familyCss,
                                  fontWeight: activeFont.weight,
                                  textTransform: activeFont.uppercase ? "uppercase" : "none",
                                  letterSpacing: activeFont.letterSpacing,
                                  fontSize: computedNameCqw,
                                }}
                              />
                            ) : (
                              <span
                                className={styles.engraveName}
                                style={{
                                  fontFamily: activeFont.familyCss,
                                  fontWeight: activeFont.weight,
                                  textTransform: activeFont.uppercase ? "uppercase" : "none",
                                  letterSpacing: activeFont.letterSpacing,
                                  fontSize: computedNameCqw,
                                }}
                              >
                                {displayName}
                              </span>
                            )}
                            {subLine && topCount > 0 && !isPortraitOrSquare && (
                              <span
                                className={`${styles.engraveDivider} ${isRaised
                                  ? isDarkBacker
                                    ? styles.engraveSubEngravedWalnut
                                    : styles.engraveSubEngravedBirch
                                  : ""
                                  }`}
                                aria-hidden="true"
                              />
                            )}
                            {subLine && (
                              <span
                                className={`${styles.engraveSub} ${isRaised
                                  ? isDarkBacker
                                    ? styles.engraveSubEngravedWalnut
                                    : styles.engraveSubEngravedBirch
                                  : ""
                                  }`}
                                style={{
                                  fontFamily:
                                    activeFont.group === "serif" ? activeFont.familyCss : "var(--sans)",
                                  fontSize: computedSubCqw,
                                }}
                              >
                                {subLine}
                              </span>
                            )}
                          </div>
                        )}

                        {/* BOTTOM HORIZONTAL SLOTTED COLLAR */}
                        {config.showCollar && (
                          <div className={styles.collarRow}>
                            <div className={styles.collarWrap}>
                              <span className={styles.collarSlotLeft} aria-hidden="true" />
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={collarSrc}
                                alt={
                                  config.collarStyle === "leather"
                                    ? "Mounted leather pet collar"
                                    : "Mounted woven pet collar"
                                }
                                className={styles.collarImg}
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

              <button
                type="button"
                aria-pressed={showScaleProps}
                className={`${styles.stageScaleBtn}${
                  showScaleProps ? ` ${styles.stageScaleBtnActive}` : ""
                }`}
                onClick={() => setShowScaleProps((v) => !v)}
                title="Toggle real-scale 5.5″ pen and 3.37″ credit card"
              >
                {showScaleProps ? "Hide Pen & Card" : "Show Pen & Card"}
              </button>
            </div>
          )}

          {/* Exact Selected Physical Dimensions Bar */}
          {viewMode === "builder" && dimensions && (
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
                  <span className={styles.controlHint}>Layout adjusts automatically</span>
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
                      aria-pressed={config.showPhoto}
                      className={`${styles.toggleChip}${config.showPhoto ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() => update({ showPhoto: !config.showPhoto })}
                    >
                      <span className={styles.chipCheck}>{config.showPhoto ? "✓" : ""}</span>
                      Pet Photo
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
                    <button
                      type="button"
                      aria-pressed={config.showText}
                      className={`${styles.toggleChip}${config.showText ? ` ${styles.toggleChipActive}` : ""}`}
                      onClick={() => update({ showText: !config.showText })}
                    >
                      <span className={styles.chipCheck}>{config.showText ? "✓" : ""}</span>
                      Engraving
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* 2. Picture Frame Style & Finish (when Photo is active) */}
            {config.showPhoto && (
              <div className={styles.controlRow}>
                <div className={styles.controlHead}>
                  <span className={styles.controlLabel}>Picture frame style</span>
                  <span className={styles.controlHint}>Laser-cut hardwood &amp; mat options</span>
                </div>
                <div className={styles.chipRow}>
                  {PHOTO_FRAME_STYLES.map((st) => (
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

                {config.photoFrameStyle !== "frameless" && (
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
                <span className={styles.controlHint}>{activeFrameWood.label}</span>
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

            {/* 3C. Paw / Collar Insert Options */}
            {(config.showClay || config.showCollar) && (
              <div className={styles.controlRow}>
                <div className={styles.controlHead}>
                  <span className={styles.controlLabel}>Insert style options</span>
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

            {/* 4. Lettering Style (Engraved vs Raised 3D Wood), Sizes, Symbols & Fonts */}
            {config.showText && (
              <div className={styles.engraveDividerSection}>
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
                        update({
                          letteringStyle: "raised",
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
                          script cuts as one continuous piece; dates &amp; quote stay laser-engraved
                          into the backer.
                        </span>
                        {activeFont.group !== "cursive" && (
                          <button
                            type="button"
                            className={styles.craftTipBtn}
                            onClick={() => update({ fontId: "dancing" })}
                          >
                            Use connected script
                          </button>
                        )}
                      </div>
                    </>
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
                      min={65}
                      max={155}
                      step={5}
                      value={config.nameScale}
                      onChange={(e) => update({ nameScale: Number(e.target.value) })}
                    />
                  </label>

                  <label className={styles.sizeControl}>
                    <span className={styles.sizeTop}>
                      <span className={styles.controlLabel}>Dates &amp; line</span>
                      <span className={styles.sizeVal}>{config.subScale}%</span>
                    </span>
                    <input
                      type="range"
                      min={70}
                      max={145}
                      step={5}
                      value={config.subScale}
                      onChange={(e) => update({ subScale: Number(e.target.value) })}
                    />
                  </label>

                  <label className={styles.sizeControl}>
                    <span className={styles.sizeTop}>
                      <span className={styles.controlLabel}>Symbol size</span>
                      <span className={styles.sizeVal}>{config.symbolScale}%</span>
                    </span>
                    <input
                      type="range"
                      min={55}
                      max={180}
                      step={5}
                      value={config.symbolScale}
                      disabled={config.symbolId === "none"}
                      onChange={(e) => update({ symbolScale: Number(e.target.value) })}
                    />
                  </label>
                </div>

                {/* Engraving Symbol Grid */}
                <div className={styles.controlRow}>
                  <div className={styles.controlHead}>
                    <span className={styles.controlLabel}>
                      {`Engraving symbol (${ENGRAVING_SYMBOLS.length} options)`}
                    </span>
                    <span className={styles.symbolSelected}>{activeSymbolMeta.label}</span>
                  </div>
                  <div
                    className={styles.symbolGrid}
                    role="group"
                    aria-label="Choose engraving symbol"
                  >
                    {ENGRAVING_SYMBOLS.map((sym) => {
                      const active = config.symbolId === sym.id;
                      return (
                        <button
                          key={sym.id}
                          type="button"
                          className={`${styles.symbolBtn}${active ? ` ${styles.symbolBtnActive}` : ""
                            }`}
                          aria-pressed={active}
                          title={sym.label}
                          aria-label={sym.label}
                          onClick={() => update({ symbolId: sym.id })}
                        >
                          {sym.id === "none" ? (
                            <span className={styles.symbolNoneText}>OFF</span>
                          ) : (
                            <EngravingSymbolSvg id={sym.id} className={styles.symbolBtnSvg} />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Serif, Sans-Serif & Cursive Font Selector */}
                <div className={styles.fontRows}>
                  <div className={styles.fontRow}>
                    <span className={styles.controlLabel}>Serif (8)</span>
                    <div className={styles.fontPills} role="group" aria-label="Serif engraving fonts">
                      {ENGRAVING_FONTS.filter((f) => f.group === "serif").map((f) => {
                        const active = config.fontId === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            className={`${styles.fontPill}${active ? ` ${styles.fontPillActive}` : ""
                              }`}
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

                  <div className={styles.fontRow}>
                    <span className={styles.controlLabel}>Sans-serif (8)</span>
                    <div
                      className={styles.fontPills}
                      role="group"
                      aria-label="Sans-serif engraving fonts"
                    >
                      {ENGRAVING_FONTS.filter((f) => f.group === "sans").map((f) => {
                        const active = config.fontId === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            className={`${styles.fontPill}${active ? ` ${styles.fontPillActive}` : ""
                              }`}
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

                  <div className={styles.fontRow}>
                    <span className={styles.controlLabel}>Cursive &amp; script (8)</span>
                    <div
                      className={styles.fontPills}
                      role="group"
                      aria-label="Cursive engraving fonts"
                    >
                      {ENGRAVING_FONTS.filter((f) => f.group === "cursive").map((f) => {
                        const active = config.fontId === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            className={`${styles.fontPill} ${styles.fontPillCursive}${active ? ` ${styles.fontPillActive}` : ""
                              }`}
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
                </div>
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

            {/* 6. Utility Row: Upload Your Pet Photo, Swap L/R, Reset */}
            <div className={styles.actionRow}>
              <label className={styles.uploadLabel}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className={styles.hiddenInput}
                />
                {uploadedPhotoUrl ? "Change pet photo" : "Try your pet's photo"}
              </label>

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

