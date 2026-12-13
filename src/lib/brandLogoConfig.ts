import type { WoodTagStyle } from "@/components/WoodTagMark";

export interface CustomBrandLogoConfig {
  // Left mark (collar tag)
  tagStyle: WoodTagStyle;
  iconHeight: number; // px in navbar (e.g. 58)
  iconTilt: number; // deg (-25..25), default -10 matching screenshot
  iconOffsetX: number; // px (-20..20)
  iconOffsetY: number; // px (-20..20)
  pawScale: number; // 0.65..1.25
  grainWeight: number; // 0.5..3.0
  grainOpacity: number; // 0..100
  showRing: boolean;
  tagColor: string;
  ringColor: string;
  pawColor: string;
  grainColor: string;
  secondaryWoodColor: string;

  // Gap between left icon and right text
  gap: number; // px (2..40)

  // Right text (LASTING PAWS)
  layout: "stacked" | "single";
  topText: string;
  bottomText: string;
  topSize: number; // px in navbar
  bottomSize: number; // px in navbar
  topColor: string;
  bottomColor: string;
  lineHeight: number; // 0.72..1.15
  letterSpacing: number; // em (-0.02..0.24)
  textOffsetY: number; // px (-20..20)
  showSubline: boolean;
  sublineText: string;
  sublineSize: number; // px
  sublineColor: string;
}

export const DEFAULT_CUSTOM_LOGO_CONFIG: CustomBrandLogoConfig = {
  tagStyle: "tiltedWood",
  iconHeight: 58,
  iconTilt: -10,
  iconOffsetX: 0,
  iconOffsetY: 4,
  pawScale: 1.06,
  grainWeight: 1.55,
  grainOpacity: 100,
  showRing: true,
  tagColor: "#B8924A",
  ringColor: "#B8924A",
  pawColor: "#1F2321",
  grainColor: "#1F2321",
  secondaryWoodColor: "#EDE4D6",

  gap: 10,

  layout: "stacked",
  topText: "LASTING",
  bottomText: "PAWS",
  topSize: 27,
  bottomSize: 27,
  topColor: "#EDE4D6",
  bottomColor: "#B8924A",
  lineHeight: 0.84,
  letterSpacing: 0.025,
  textOffsetY: 5,
  showSubline: false,
  sublineText: "HAND-ENGRAVED",
  sublineSize: 9,
  sublineColor: "#B3B0A8",
};

export const CUSTOM_LOGO_STORAGE_KEY = "lp_custom_brand_logo_v5";
export const CUSTOM_LOGO_EVENT = "lp-custom-brand-logo-change";

export function loadCustomLogoConfig(): CustomBrandLogoConfig {
  if (typeof window === "undefined") return DEFAULT_CUSTOM_LOGO_CONFIG;
  try {
    const raw = localStorage.getItem(CUSTOM_LOGO_STORAGE_KEY);
    if (!raw) return DEFAULT_CUSTOM_LOGO_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CustomBrandLogoConfig>;
    return { ...DEFAULT_CUSTOM_LOGO_CONFIG, ...parsed };
  } catch {
    return DEFAULT_CUSTOM_LOGO_CONFIG;
  }
}

export function saveCustomLogoConfig(cfg: CustomBrandLogoConfig) {
  try {
    localStorage.setItem(CUSTOM_LOGO_STORAGE_KEY, JSON.stringify(cfg));
  } catch {}
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<CustomBrandLogoConfig>(CUSTOM_LOGO_EVENT, { detail: cfg }));
  }
}
