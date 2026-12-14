export type HeroLayoutId = "m1" | "m2" | "m3" | "m4" | "m5" | "m6";

export const HERO_LAYOUT_OPTIONS: { id: HeroLayoutId; label: string; desc: string }[] = [
  { id: "m1", label: "01 · Center Material Spine", desc: "Left charcoal + engraved swirl · Center vertical 4-material spine · Right video" },
  { id: "m2", label: "02 · Swatch Strip Under Copy", desc: "4-across interactive material swatches tucked cleanly inside the left panel" },
  { id: "m3", label: "03 · Full-Width Bottom Bar", desc: "Generous 44/56 split anchored by a full-width 4-column material showcase bar" },
  { id: "m4", label: "04 · Far-Right Material Spine", desc: "Left charcoal · Wide center video · Vertical 4-material spine on the far right" },
  { id: "m5", label: "05 · Seam Sample Tray (2×2)", desc: "2×2 architectural wood & slate sample tray bridging across the lower seam" },
  { id: "m6", label: "06 · Slim Expandable Ribbon", desc: "Sleek 76px vertical material ribbon that expands on hover — maximum video space" },
];

export type VideoWidthMode = "full" | "contained" | "custom";
export type VideoHeightMode = "vh" | "px" | "aspect";
export type VideoAspect = "16/9" | "21/9" | "4/3" | "2/1" | "3/1";
export type VideoFit = "cover" | "contain" | "fill" | "none" | "scale-down";
export type VideoBlendMode =
  | "normal"
  | "multiply"
  | "screen"
  | "overlay"
  | "darken"
  | "lighten"
  | "soft-light"
  | "luminosity";
export type TintBlendMode = "normal" | "multiply" | "overlay" | "soft-light" | "color";
export type ContentVAlign = "flex-start" | "center" | "flex-end";
export type ContentHAlign = "left" | "center" | "right";

export interface ShopVideoConfig {
  // Hero layout structure
  heroLayout: HeroLayoutId;

  // Size & container
  splitLeftVw: number;
  widthMode: VideoWidthMode;
  customWidthPct: number;
  heightMode: VideoHeightMode;
  heightVh: number;
  heightPx: number;
  aspectRatio: VideoAspect;
  bleedBehindHeader: boolean;
  paddingTop: number;
  paddingBottom: number;
  borderRadius: number;
  showBottomBorder: boolean;
  bottomBorderColor: string;

  // Background & video blend
  bgColor: string;
  syncBgFilter: boolean;
  videoOpacity: number;
  videoBlendMode: VideoBlendMode;

  // Video framing & transform
  objectFit: VideoFit;
  focalX: number;
  focalY: number;
  scale: number;
  offsetX: number;
  offsetY: number;
  flipX: boolean;
  rotateDeg: number;
  featherLeft: number;
  featherRight: number;
  featherTop: number;
  featherBottom: number;

  // Color & filter grading
  brightness: number;
  contrast: number;
  saturate: number;
  blurPx: number;
  sepia: number;
  grayscale: number;
  hueRotateDeg: number;

  // Scrim, tint & vignette
  scrimColor: string;
  scrimTopOpacity: number;
  scrimMidOpacity: number;
  scrimBottomOpacity: number;
  fadeToPageBg: boolean;
  tintColor: string;
  tintOpacity: number;
  tintBlendMode: TintBlendMode;
  vignetteOpacity: number;

  // Playback
  playbackRate: number;
  loop: boolean;
  muted: boolean;
  showPauseButton: boolean;

  // Overlay text & layout
  showOverlayText: boolean;
  contentVAlign: ContentVAlign;
  contentHAlign: ContentHAlign;
  headlineSizeRem: number;
  headlineColor: string;
  accentColor: string;
  subtitleOpacity: number;
  showTrustBadges: boolean;
}

export const VIDEO_WALL_HEX = "#CAC5B4";

export const SHOP_VIDEO_STORAGE_KEY = "lp_shop_video_cfg_v2";

export const DEFAULT_SHOP_VIDEO_CONFIG: ShopVideoConfig = {
  heroLayout: "m2",

  splitLeftVw: 40,
  widthMode: "full",
  customWidthPct: 100,
  heightMode: "vh",
  heightVh: 88,
  heightPx: 560,
  aspectRatio: "16/9",
  bleedBehindHeader: true,
  paddingTop: 132,
  paddingBottom: 44,
  borderRadius: 0,
  showBottomBorder: true,
  bottomBorderColor: "#343935",

  bgColor: VIDEO_WALL_HEX,
  syncBgFilter: true,
  videoOpacity: 100,
  videoBlendMode: "normal",

  objectFit: "fill",
  focalX: 40,
  focalY: 41,
  scale: 1,
  offsetX: -16,
  offsetY: 2,
  flipX: false,
  rotateDeg: 0,
  featherLeft: 0,
  featherRight: 0,
  featherTop: 0,
  featherBottom: 0,

  brightness: 100,
  contrast: 100,
  saturate: 100,
  blurPx: 0,
  sepia: 0,
  grayscale: 0,
  hueRotateDeg: 0,

  scrimColor: "#1F2321",
  scrimTopOpacity: 72,
  scrimMidOpacity: 24,
  scrimBottomOpacity: 88,
  fadeToPageBg: true,
  tintColor: "#B8924A",
  tintOpacity: 0,
  tintBlendMode: "soft-light",
  vignetteOpacity: 0,

  playbackRate: 1,
  loop: true,
  muted: true,
  showPauseButton: true,

  showOverlayText: true,
  contentVAlign: "flex-end",
  contentHAlign: "left",
  headlineSizeRem: 4.0,
  headlineColor: "#EDE4D6",
  accentColor: "#B8924A",
  subtitleOpacity: 95,
  showTrustBadges: true,
};

export const SHOP_VIDEO_PRESETS: { name: string; patch: Partial<ShopVideoConfig> }[] = [
  {
    name: "Seamless Left Wall",
    patch: {
      ...DEFAULT_SHOP_VIDEO_CONFIG,
      objectFit: "contain",
      focalX: 0,
      focalY: 50,
      bgColor: VIDEO_WALL_HEX,
      syncBgFilter: true,
      featherLeft: 0,
      featherRight: 18,
      featherTop: 0,
      featherBottom: 0,
    },
  },
  {
    name: "Editorial Default",
    patch: { ...DEFAULT_SHOP_VIDEO_CONFIG },
  },
  {
    name: "Cinema Fullscreen",
    patch: {
      ...DEFAULT_SHOP_VIDEO_CONFIG,
      heightMode: "vh",
      heightVh: 88,
      playbackRate: 0.75,
      scrimTopOpacity: 65,
      scrimMidOpacity: 16,
      scrimBottomOpacity: 92,
      vignetteOpacity: 35,
      brightness: 95,
      contrast: 106,
    },
  },
  {
    name: "Compact Banner",
    patch: {
      ...DEFAULT_SHOP_VIDEO_CONFIG,
      heightMode: "px",
      heightPx: 400,
      paddingTop: 112,
      paddingBottom: 28,
      headlineSizeRem: 3.3,
    },
  },
  {
    name: "Bright Studio",
    patch: {
      ...DEFAULT_SHOP_VIDEO_CONFIG,
      scrimTopOpacity: 50,
      scrimMidOpacity: 8,
      scrimBottomOpacity: 68,
      brightness: 108,
      contrast: 103,
      saturate: 106,
    },
  },
  {
    name: "Warm Gold Film",
    patch: {
      ...DEFAULT_SHOP_VIDEO_CONFIG,
      bgColor: "#1A1814",
      tintColor: "#B8924A",
      tintOpacity: 18,
      tintBlendMode: "soft-light",
      sepia: 14,
      contrast: 108,
      vignetteOpacity: 32,
      playbackRate: 0.85,
    },
  },
  {
    name: "Pure Video (No Text)",
    patch: {
      ...DEFAULT_SHOP_VIDEO_CONFIG,
      showOverlayText: false,
      scrimTopOpacity: 55,
      scrimMidOpacity: 0,
      scrimBottomOpacity: 20,
      fadeToPageBg: false,
      heightMode: "vh",
      heightVh: 72,
    },
  },
];

export function hexToRgba(hex: string, alphaPct: number): string {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
        .split("")
        .map((c) => c + c)
        .join("")
      : clean.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16) || 0;
  const g = parseInt(full.slice(2, 4), 16) || 0;
  const b = parseInt(full.slice(4, 6), 16) || 0;
  const a = Math.max(0, Math.min(1, alphaPct / 100));
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(2)})`;
}

export function loadShopVideoConfig(): ShopVideoConfig {
  if (typeof window === "undefined") return DEFAULT_SHOP_VIDEO_CONFIG;
  try {
    const raw = window.localStorage.getItem(SHOP_VIDEO_STORAGE_KEY);
    if (!raw) return DEFAULT_SHOP_VIDEO_CONFIG;
    const parsed = JSON.parse(raw) as Partial<ShopVideoConfig>;
    // Upgrade legacy dark default #141715 to seamless video wall color automatically
    if (parsed.bgColor === "#141715") {
      parsed.bgColor = VIDEO_WALL_HEX;
    }
    const validLayouts = new Set(HERO_LAYOUT_OPTIONS.map((o) => o.id));
    if (!parsed.heroLayout || !validLayouts.has(parsed.heroLayout)) {
      parsed.heroLayout = "m2";
    }
    return { ...DEFAULT_SHOP_VIDEO_CONFIG, ...parsed };
  } catch {
    return DEFAULT_SHOP_VIDEO_CONFIG;
  }
}

export function saveShopVideoConfig(cfg: ShopVideoConfig): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SHOP_VIDEO_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}
