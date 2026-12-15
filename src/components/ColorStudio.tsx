"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PawLink, usePawTransition } from "./PawTransitionProvider";
import {
  DEFAULT_PAW_CONFIG,
  PawTransitionConfig,
  SLOW_LOAD_PRESETS,
  SlowLoadStyle,
  savePawConfig,
} from "@/lib/pawTransitionConfig";
import { useSession } from "./SessionProvider";
import {
  PAW_SHAPES,
  PawShapeId,
  PawShapeSvg,
  loadPawShapeId,
  savePawShapeId,
} from "./PawShapes";

const STORAGE_KEY = "lp_theme_colors_v7";

export interface SystemColor {
  name: string;
  hex: string;
  role: string;
  tone: "bright" | "darker";
}

export const COLOR_SYSTEM: SystemColor[] = [
  // Original Pet Promo Palette
  { name: "Sky Blue", hex: "#3A86FE", role: "Primary CTA & Hero", tone: "bright" },
  { name: "Honey Amber", hex: "#E6A93F", role: "Quote & Warm Pop", tone: "bright" },
  { name: "Meadow Green", hex: "#7ABB77", role: "Add-on & Badges", tone: "bright" },
  { name: "Coral Rose", hex: "#E85065", role: "Brand Mark & Clinics", tone: "bright" },
  { name: "Warm Cream", hex: "#FAEAD1", role: "Main Canvas", tone: "bright" },
  { name: "Soft Sand", hex: "#F3DEC0", role: "Hover & Soft Surface", tone: "bright" },
  { name: "Warm Border", hex: "#EAD8BE", role: "Lines & Dividers", tone: "bright" },
  { name: "Cream Input", hex: "#FBF5EB", role: "Form Inputs", tone: "bright" },
  { name: "Pure White", hex: "#FFFFFF", role: "Cards & Light Text", tone: "bright" },
  { name: "Warm Slate", hex: "#5C5248", role: "Muted Copy", tone: "bright" },
  { name: "Espresso Ink", hex: "#231F20", role: "Headings & Body", tone: "bright" },

  // Darker Richer Versions of the Same 4 Color Families
  { name: "Royal Cobalt", hex: "#1E4FD6", role: "Darker Sky Blue", tone: "darker" },
  { name: "Deep Sapphire", hex: "#132F7A", role: "Deep Studio Blue", tone: "darker" },
  { name: "Midnight Navy", hex: "#0D1B3E", role: "Dark Blue Canvas", tone: "darker" },
  { name: "Burnished Ochre", hex: "#B87A14", role: "Darker Honey Amber", tone: "darker" },
  { name: "Spiced Bronze", hex: "#7A4C0D", role: "Deep Amber Accent", tone: "darker" },
  { name: "Dark Umber", hex: "#2A1D0E", role: "Dark Warm Canvas", tone: "darker" },
  { name: "Forest Sage", hex: "#3B7A4A", role: "Darker Meadow Green", tone: "darker" },
  { name: "Deep Pine", hex: "#1C4B30", role: "Deep Green Canvas", tone: "darker" },
  { name: "Dark Moss", hex: "#11281B", role: "Evergreen Canvas", tone: "darker" },
  { name: "Crimson Berry", hex: "#B82942", role: "Darker Coral Rose", tone: "darker" },
  { name: "Deep Wine", hex: "#6B172A", role: "Deep Rose Canvas", tone: "darker" },
  { name: "Dark Espresso", hex: "#1E1916", role: "Warm Charcoal Canvas", tone: "darker" },
];

const DEFAULTS: Record<string, string> = {
  "--bg": "#1F2321",
  "--header-bg": "#1F2321",
  "--surface": "#282D2A",
  "--paper": "#282D2A",
  "--input-bg": "#282D2A",
  "--line-bg": "#343935",
  "--line": "#343935",
  "--on-bg": "#EDE4D6",
  "--on-bg-soft": "#B9B0A2",
  "--ink": "#EDE4D6",
  "--ink-soft": "#B9B0A2",
  "--mint": "#B87A14",
  "--yellow": "#B8924A",
  "--pink": "#B8924A",
  "--purple": "#B8924A",
  "--cyan": "#8FA38E",
  "--orange": "#B8924A",
  "--featured-bg": "#282D2A",
  "--quote-bg": "#B8924A",
  "--btn-bg": "#B8924A",
  "--btn-ink": "#1F2321",
  "--paws-color": "#111111",
  "--card-paws-color": "#B8924A",
  "--paw-btn-color": "#E6A93F",
  "--paw-btn-ink": "#3D4D45",
  "--paw-open-color": "#5C635F",
  "--paw-open-ink": "#EDE4D6",
  "--nav-bg": "#1F2321",
  "--nav-ink": "#EDE4D6",
  "--nav-accent": "#B8924A",
};

const PAW_QUICK_SWATCHES: { name: string; hex: string }[] = [
  { name: "Subtle Charcoal", hex: "#343935" },
  { name: "Soft Slate", hex: "#4E5651" },
  { name: "Warm Gold", hex: "#B8924A" },
  { name: "Sage Green", hex: "#8FA38E" },
  { name: "Warm Cream", hex: "#EDE4D6" },
  { name: "Pure White", hex: "#FFFFFF" },
  { name: "Sky Blue", hex: "#3A86FE" },
  { name: "Royal Blue", hex: "#163E8A" },
  { name: "Honey Amber", hex: "#E6A93F" },
  { name: "Meadow Green", hex: "#7ABB77" },
  { name: "Coral Rose", hex: "#E85065" },
  { name: "Jet Black", hex: "#111111" },
];

const PRESETS: Record<string, Record<string, string>> = {
  "Evening (Default)": { ...DEFAULTS },
  "Electric Violet": {
    "--bg": "#4C0AC7",
    "--header-bg": "#4C0AC7",
    "--surface": "#F3DEC0",
    "--paper": "#FFFFFF",
    "--input-bg": "#FBF5EB",
    "--line-bg": "#E7D2B3",
    "--line": "#EAD8BE",
    "--on-bg": "#FFFFFF",
    "--on-bg-soft": "#FFFFFF",
    "--ink": "#231F20",
    "--ink-soft": "#5C5248",
    "--mint": "#7ABB77",
    "--yellow": "#E6A93F",
    "--pink": "#E85065",
    "--purple": "#E85065",
    "--cyan": "#3A86FE",
    "--orange": "#132F7A",
    "--featured-bg": "#3A86FE",
    "--quote-bg": "#E6A93F",
    "--btn-bg": "#3A86FE",
    "--btn-ink": "#FFFFFF",
    "--paws-color": "#163E8A",
  },
  "Pet Promo Warm": {
    "--bg": "#FAEAD1",
    "--header-bg": "#FAEAD1",
    "--surface": "#F3DEC0",
    "--paper": "#FFFFFF",
    "--input-bg": "#FBF5EB",
    "--line-bg": "#E7D2B3",
    "--line": "#EAD8BE",
    "--on-bg": "#231F20",
    "--on-bg-soft": "#5C5248",
    "--ink": "#231F20",
    "--ink-soft": "#5C5248",
    "--mint": "#7ABB77",
    "--yellow": "#E6A93F",
    "--pink": "#E85065",
    "--purple": "#E85065",
    "--cyan": "#3A86FE",
    "--orange": "#E85065",
    "--featured-bg": "#3A86FE",
    "--quote-bg": "#E6A93F",
    "--btn-bg": "#3A86FE",
    "--btn-ink": "#FFFFFF",
  },
  "Midnight Navy": {
    "--bg": "#0D1B3E",
    "--header-bg": "#0D1B3E",
    "--surface": "#162B5C",
    "--paper": "#13244D",
    "--input-bg": "#152957",
    "--line-bg": "#243E78",
    "--line": "#243E78",
    "--on-bg": "#FAEAD1",
    "--on-bg-soft": "#C3D2F0",
    "--ink": "#FAEAD1",
    "--ink-soft": "#C3D2F0",
    "--mint": "#52A364",
    "--yellow": "#D49226",
    "--pink": "#D93B52",
    "--purple": "#D93B52",
    "--cyan": "#3A86FE",
    "--orange": "#E85065",
    "--featured-bg": "#132F7A",
    "--quote-bg": "#B87A14",
    "--btn-bg": "#E6A93F",
    "--btn-ink": "#0D1B3E",
  },
  "Deep Sapphire": {
    "--bg": "#132F7A",
    "--header-bg": "#132F7A",
    "--surface": "#1B3F9E",
    "--paper": "#18378C",
    "--input-bg": "#0F2663",
    "--line-bg": "#2E52B5",
    "--line": "#2E52B5",
    "--on-bg": "#FFFFFF",
    "--on-bg-soft": "#D4E2FF",
    "--ink": "#FFFFFF",
    "--ink-soft": "#D4E2FF",
    "--mint": "#5CB86E",
    "--yellow": "#E6A93F",
    "--pink": "#E85065",
    "--purple": "#E85065",
    "--cyan": "#FAEAD1",
    "--orange": "#E85065",
    "--featured-bg": "#0D1B3E",
    "--quote-bg": "#B87A14",
    "--btn-bg": "#E85065",
    "--btn-ink": "#FFFFFF",
  },
  "Deep Pine": {
    "--bg": "#153624",
    "--header-bg": "#153624",
    "--surface": "#1E4B32",
    "--paper": "#1B422C",
    "--input-bg": "#102B1C",
    "--line-bg": "#2E6346",
    "--line": "#2E6346",
    "--on-bg": "#FAEAD1",
    "--on-bg-soft": "#C8DEC9",
    "--ink": "#FAEAD1",
    "--ink-soft": "#C8DEC9",
    "--mint": "#53A864",
    "--yellow": "#E6A93F",
    "--pink": "#E85065",
    "--purple": "#E85065",
    "--cyan": "#4D94FF",
    "--orange": "#E85065",
    "--featured-bg": "#1C4B30",
    "--quote-bg": "#B87A14",
    "--btn-bg": "#E6A93F",
    "--btn-ink": "#153624",
  },
  "Deep Wine": {
    "--bg": "#4A1220",
    "--header-bg": "#4A1220",
    "--surface": "#631B2D",
    "--paper": "#571626",
    "--input-bg": "#3A0D18",
    "--line-bg": "#7D293E",
    "--line": "#7D293E",
    "--on-bg": "#FAEAD1",
    "--on-bg-soft": "#F0CBD2",
    "--ink": "#FAEAD1",
    "--ink-soft": "#F0CBD2",
    "--mint": "#65AD6A",
    "--yellow": "#E6A93F",
    "--pink": "#F27385",
    "--purple": "#B82942",
    "--cyan": "#5C9CFF",
    "--orange": "#E6A93F",
    "--featured-bg": "#6B172A",
    "--quote-bg": "#B87A14",
    "--btn-bg": "#E6A93F",
    "--btn-ink": "#2B0E17",
  },
  "Dark Espresso": {
    "--bg": "#1E1916",
    "--header-bg": "#1E1916",
    "--surface": "#2B2420",
    "--paper": "#26201C",
    "--input-bg": "#171311",
    "--line-bg": "#3D332D",
    "--line": "#3D332D",
    "--on-bg": "#FAEAD1",
    "--on-bg-soft": "#C9BBAE",
    "--ink": "#FAEAD1",
    "--ink-soft": "#C9BBAE",
    "--mint": "#4F995B",
    "--yellow": "#CC8C22",
    "--pink": "#CC384E",
    "--purple": "#B82942",
    "--cyan": "#2D73E6",
    "--orange": "#D94358",
    "--featured-bg": "#132F7A",
    "--quote-bg": "#B87A14",
    "--btn-bg": "#2D73E6",
    "--btn-ink": "#FFFFFF",
  },
  "Sky Blue Full": {
    "--bg": "#3A86FE",
    "--header-bg": "#3A86FE",
    "--surface": "#2972E8",
    "--paper": "#FFFFFF",
    "--input-bg": "#F5F8FF",
    "--line-bg": "#5A9BFF",
    "--line": "#DDE6F5",
    "--on-bg": "#FFFFFF",
    "--on-bg-soft": "#E3EEFF",
    "--ink": "#231F20",
    "--ink-soft": "#5C5248",
    "--mint": "#7ABB77",
    "--yellow": "#E6A93F",
    "--pink": "#E85065",
    "--purple": "#E85065",
    "--cyan": "#FAEAD1",
    "--orange": "#E85065",
    "--featured-bg": "#E6A93F",
    "--quote-bg": "#7ABB77",
    "--btn-bg": "#E85065",
    "--btn-ink": "#FFFFFF",
  },
};

const GROUPS: { title: string; items: [string, string][] }[] = [
  {
    title: "Canvas & Surfaces",
    items: [
      ["--bg", "Page & header background"],
      ["--nav-bg", "Nav drawer background"],
      ["--nav-ink", "Nav drawer text"],
      ["--nav-accent", "Nav drawer kicker"],
      ["--surface", "Steps / FAQ panels"],
      ["--paper", "Product cards & form"],
      ["--input-bg", "Form input fields"],
      ["--line-bg", "Page dividers"],
      ["--line", "Card & form borders"],
    ],
  },
  {
    title: "Typography",
    items: [
      ["--on-bg", "Page headings & text"],
      ["--on-bg-soft", "Page muted text"],
      ["--ink", "Card headings & text"],
      ["--ink-soft", "Card muted text"],
    ],
  },
  {
    title: "Buttons & Hero Blocks",
    items: [
      ["--btn-bg", "Primary button fill"],
      ["--btn-ink", "Primary button text"],
      ["--featured-bg", "Featured case panel"],
      ["--quote-bg", "Quote banner panel"],
    ],
  },
  {
    title: "Brand Accent Colors",
    items: [
      ["--cyan", "Sky blue accent"],
      ["--yellow", "Honey amber accent"],
      ["--mint", "Meadow green accent"],
      ["--orange", "Coral rose accent"],
      ["--pink", "Secondary rose accent"],
      ["--purple", "Clinic card fill"],
    ],
  },
];

const LABEL_BY_VAR: Record<string, string> = {};
GROUPS.forEach((g) => {
  g.items.forEach(([k, label]) => {
    LABEL_BY_VAR[k] = label;
  });
});
LABEL_BY_VAR["--paws-color"] = "Background paw prints";
LABEL_BY_VAR["--card-paws-color"] = "Card corner paws";
LABEL_BY_VAR["--paw-btn-color"] = "Dog paw nav button";
LABEL_BY_VAR["--paw-btn-ink"] = "Dog paw menu bars";

function normalizeHex(val: string): string | null {
  let v = val.trim();
  if (!v.startsWith("#")) v = "#" + v;
  if (/^#[0-9a-fA-F]{3}$/.test(v)) {
    v = "#" + v[1] + v[1] + v[2] + v[2] + v[3] + v[3];
  }
  return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
}

function applyAll(vars: Record<string, string>) {
  Object.entries(vars).forEach(([k, v]) => {
    document.documentElement.style.setProperty(k, v);
    if (k === "--bg") {
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", v);
    }
  });
}

const PAW_LAYOUT_KEY = "lp_paw_btn_layout_v7";
const BG_PAWS_KEY = "lp_bg_paws_layout_v3";
const CARD_PAWS_KEY = "lp_card_paws_layout_v2";
const EYEBROW_STYLE_KEY = "lp_eyebrow_style_v3";
const WOOD_BG_KEY = "lp_wood_bg_pattern_v1";
const CARD_SHADOW_KEY = "lp_card_shadow_v1";
const NAV_SHADOW_KEY = "lp_nav_shadow_v2";
const MNAV_TYPE_KEY = "lp_mnav_type_v2";

interface MobileNavTypeState {
  linkSize: number; // 16..56 px
  subSize: number; // 10..24 px
  policySize: number; // 10..22 px
  kickerSize: number; // 10..24 px
  linkPad: number; // 2..28 px
  listGap: number; // 0..28 px
}

const DEFAULT_MNAV_TYPE: MobileNavTypeState = {
  linkSize: 44,
  subSize: 14,
  policySize: 13,
  kickerSize: 17,
  linkPad: 10,
  listGap: 0,
};

function applyMobileNavType(s: MobileNavTypeState) {
  const root = document.documentElement.style;
  root.setProperty("--mnav-link-size", `${s.linkSize}px`);
  root.setProperty("--mnav-sub-size", `${s.subSize}px`);
  root.setProperty("--mnav-policy-size", `${s.policySize}px`);
  root.setProperty("--mnav-kicker-size", `${s.kickerSize}px`);
  root.setProperty("--mnav-link-pad", `${s.linkPad}px`);
  root.setProperty("--mnav-list-gap", `${s.listGap}px`);
}

interface NavShadowState {
  enabled: boolean;
  color: string;
  opacity: number; // 0..100 %
  y: number; // 0..40 px
  blur: number; // 0..90 px
  spread: number; // -15..20 px
}

const DEFAULT_NAV_SHADOW: NavShadowState = {
  enabled: true,
  color: "#000000",
  opacity: 21,
  y: 14,
  blur: 36,
  spread: 0,
};

function buildNavShadowCss(s: NavShadowState): string {
  if (!s.enabled || s.opacity <= 0) return "none";
  const [r, g, b] = hexToRgbTuple(s.color);
  const a = (s.opacity / 100).toFixed(2);
  return `0px ${s.y}px ${s.blur}px ${s.spread}px rgba(${r}, ${g}, ${b}, ${a})`;
}

function applyNavShadow(s: NavShadowState) {
  document.documentElement.style.setProperty("--nav-shadow", buildNavShadowCss(s));
}

interface CardShadowState {
  enabled: boolean;
  x: number; // -40..40 px
  y: number; // -20..60 px
  blur: number; // 0..100 px
  spread: number; // -30..30 px
  opacity: number; // 0..100 %
  color: string; // #RRGGBB
  layered: boolean; // adds tight contact shadow underneath
}

const DEFAULT_CARD_SHADOW: CardShadowState = {
  enabled: true,
  x: 0,
  y: 18,
  blur: 42,
  spread: 4,
  opacity: 9,
  color: "#000000",
  layered: true,
};

const CARD_SHADOW_PRESETS: { label: string; cfg: CardShadowState }[] = [
  {
    label: "Soft Lift",
    cfg: { enabled: true, x: 0, y: 18, blur: 42, spread: -6, opacity: 50, color: "#000000", layered: true },
  },
  {
    label: "Deep Ambient",
    cfg: { enabled: true, x: 0, y: 28, blur: 64, spread: -4, opacity: 70, color: "#000000", layered: true },
  },
  {
    label: "Sharp Offset",
    cfg: { enabled: true, x: 10, y: 10, blur: 0, spread: 0, opacity: 55, color: "#000000", layered: false },
  },
  {
    label: "Subtle Gold",
    cfg: { enabled: true, x: 0, y: 16, blur: 40, spread: -6, opacity: 28, color: "#B8924A", layered: false },
  },
];

const SHADOW_SWATCHES = [
  { label: "Black", hex: "#000000" },
  { label: "Charcoal", hex: "#0B0D0C" },
  { label: "Antique Gold", hex: "#B8924A" },
  { label: "Sage", hex: "#8FA38E" },
  { label: "Warm Cream", hex: "#EDE4D6" },
];

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  return [0, 0, 0];
}

function buildCardShadowCss(s: CardShadowState): string {
  if (!s.enabled || s.opacity <= 0) return "none";
  const [r, g, b] = hexToRgbTuple(s.color);
  const a1 = (s.opacity / 100).toFixed(2);
  const main = `${s.x}px ${s.y}px ${s.blur}px ${s.spread}px rgba(${r}, ${g}, ${b}, ${a1})`;
  if (!s.layered) return main;
  const a2 = Math.min(1, (s.opacity / 100) * 0.6).toFixed(2);
  const contactY = Math.round(s.y * 0.25);
  const contactBlur = Math.max(4, Math.round(s.blur * 0.3));
  return `${main}, ${Math.round(s.x * 0.25)}px ${contactY}px ${contactBlur}px -2px rgba(${r}, ${g}, ${b}, ${a2})`;
}

function applyCardShadow(s: CardShadowState) {
  document.documentElement.style.setProperty("--card-shadow", buildCardShadowCss(s));
}

type WoodBgImageId = "wood1-tile" | "wood2-tile" | "wood1" | "wood2" | "stacked";
type WoodBgRepeat = "repeat" | "repeat-y" | "repeat-x" | "no-repeat";
type WoodBgSizeMode = "px" | "cover" | "contain" | "100%";

interface WoodBgState {
  visible: boolean;
  image: WoodBgImageId;
  color: string;
  opacity: number; // 0..100
  sizeMode: WoodBgSizeMode;
  sizePx: number; // 200..2800
  repeat: WoodBgRepeat;
  fixed: boolean;
}

const WOOD_BG_OPTIONS: { id: WoodBgImageId; label: string; url: string }[] = [
  { id: "wood1-tile", label: "Pattern 1 · Seamless Tile", url: "/images/bg-wood-1-tile.png" },
  { id: "wood2-tile", label: "Pattern 2 · Seamless Tile", url: "/images/bg-wood-2-tile.png" },
  { id: "wood1", label: "Pattern 1 · Vertical (Raw)", url: "/images/bg-wood-1.png" },
  { id: "wood2", label: "Pattern 2 · Horizontal (Raw)", url: "/images/bg-wood-2.png" },
  { id: "stacked", label: "Combined 1 + 2 Stacked", url: "/images/bg-wood-stacked.png" },
];

const WOOD_BG_SWATCHES = [
  { label: "Black", hex: "#000000" },
  { label: "Deep Shadow", hex: "#121513" },
  { label: "Antique Gold", hex: "#B8924A" },
  { label: "Warm Cream", hex: "#EDE4D6" },
  { label: "Sage", hex: "#8FA38E" },
  { label: "Slate", hex: "#2F3632" },
  { label: "White", hex: "#FFFFFF" },
];

const DEFAULT_WOOD_BG: WoodBgState = {
  visible: true,
  image: "wood1-tile",
  color: "#000000",
  opacity: 11,
  sizeMode: "px",
  sizePx: 940,
  repeat: "repeat",
  fixed: true,
};

function applyWoodBg(w: WoodBgState) {
  const root = document.documentElement.style;
  const opt = WOOD_BG_OPTIONS.find((o) => o.id === w.image) ?? WOOD_BG_OPTIONS[0];
  root.setProperty("--wood-bg-display", w.visible ? "block" : "none");
  root.setProperty("--wood-bg-image", `url("${opt.url}")`);
  root.setProperty("--wood-bg-color", w.color);
  root.setProperty("--wood-bg-opacity", (w.opacity / 100).toFixed(2));
  root.setProperty("--wood-bg-repeat", w.repeat);
  root.setProperty("--wood-bg-pos", w.fixed ? "fixed" : "absolute");
  if (w.sizeMode === "px") {
    root.setProperty("--wood-bg-size", `${w.sizePx}px auto`);
  } else if (w.sizeMode === "100%") {
    root.setProperty("--wood-bg-size", "100% auto");
  } else {
    root.setProperty("--wood-bg-size", w.sizeMode);
  }
}

interface EyebrowStyleState {
  size: number; // px
  rot: number; // deg
  x: number; // px
  y: number; // px
  mb: number; // px
  ls: number; // px * 0.01em (e.g., 14 -> 0.14em)
}

const DEFAULT_EYEBROW_STYLE: EyebrowStyleState = {
  size: 16,
  rot: 0,
  x: 0,
  y: 0,
  mb: 14,
  ls: 14,
};

function applyEyebrowStyle(e: EyebrowStyleState) {
  const root = document.documentElement.style;
  root.setProperty("--eyebrow-size", `${e.size}px`);
  root.setProperty("--eyebrow-rot", `${e.rot}deg`);
  root.setProperty("--eyebrow-x", `${e.x}px`);
  root.setProperty("--eyebrow-y", `${e.y}px`);
  root.setProperty("--eyebrow-mb", `${e.mb}px`);
  root.setProperty("--eyebrow-ls", `${(e.ls / 100).toFixed(2)}em`);
}

interface PawLayoutState {
  top: number;
  right: number;
  size: number;
  rot: number;
  opacity: number;
  openOpacity: number;
  burgerX: number;
  burgerY: number;
  burgerRot: number;
  xRot: number;
  burgerScale: number;
}

const DEFAULT_PAW_LAYOUT: PawLayoutState = {
  top: 3,
  right: 16,
  size: 71,
  rot: -26,
  opacity: 100,
  openOpacity: 35,
  burgerX: 4,
  burgerY: 9,
  burgerRot: -29,
  xRot: 10,
  burgerScale: 102,
};

interface BgPawsState {
  visible: boolean;
  opacity: number; // 0..100
  tile: number; // px
  width: number; // px
  height: number; // px
  top: number; // px
  right: number; // px
  rot: number; // deg
  fade: number; // 0..100 (100 = no radial fade)
  repeat: boolean;
}

const DEFAULT_BG_PAWS: BgPawsState = {
  visible: true,
  opacity: 23,
  tile: 990,
  width: 860,
  height: 560,
  top: 0,
  right: 0,
  rot: 0,
  fade: 45,
  repeat: true,
};

interface CardPawsState {
  visible: boolean;
  opacity: number;
  tile: number;
  width: number;
  height: number;
  top: number;
  right: number;
  rot: number;
  fade: number;
}

const DEFAULT_CARD_PAWS: CardPawsState = {
  visible: true,
  opacity: 14,
  tile: 420,
  width: 760,
  height: 250,
  top: 0,
  right: 1,
  rot: 0,
  fade: 42,
};

function applyCardPaws(c: CardPawsState) {
  const root = document.documentElement.style;
  root.setProperty("--card-paws-display", c.visible ? "block" : "none");
  root.setProperty("--card-paws-opacity", (c.opacity / 100).toFixed(2));
  root.setProperty("--card-paws-tile", `${c.tile}px`);
  root.setProperty("--card-paws-width", `${c.width}px`);
  root.setProperty("--card-paws-height", `${c.height}px`);
  root.setProperty("--card-paws-top", `${c.top}px`);
  root.setProperty("--card-paws-right", `${c.right}px`);
  root.setProperty("--card-paws-rot", `${c.rot}deg`);
  if (c.fade >= 99) {
    root.setProperty("--card-paws-fade-mask", "none");
  } else {
    const outerStop = Math.min(100, Math.max(c.fade + 38, 72));
    root.setProperty(
      "--card-paws-fade-mask",
      `radial-gradient(ellipse 92% 92% at 88% 16%, #000 ${c.fade}%, transparent ${outerStop}%)`
    );
  }
}

function applyPawLayout(p: PawLayoutState) {
  const root = document.documentElement.style;
  root.setProperty("--paw-top", `${p.top}px`);
  root.setProperty("--paw-right", `${p.right}px`);
  root.setProperty("--paw-size", `${p.size}px`);
  root.setProperty("--paw-rot", `${p.rot}deg`);
  root.setProperty("--paw-btn-opacity", ((p.opacity ?? 100) / 100).toFixed(2));
  root.setProperty("--paw-open-opacity", ((p.openOpacity ?? 35) / 100).toFixed(2));
  root.setProperty("--paw-burger-x", `${p.burgerX ?? 4}px`);
  root.setProperty("--paw-burger-y", `${p.burgerY ?? 22}px`);
  root.setProperty("--paw-burger-rot", `${p.burgerRot ?? p.rot}deg`);
  root.setProperty("--paw-x-rot", `${p.xRot ?? 0}deg`);
  root.setProperty("--paw-burger-scale", ((p.burgerScale ?? 100) / 100).toFixed(2));
}

function applyBgPaws(b: BgPawsState) {
  const root = document.documentElement.style;
  root.setProperty("--paws-display", b.visible ? "block" : "none");
  root.setProperty("--paws-opacity", (b.opacity / 100).toFixed(2));
  root.setProperty("--paws-tile", `${b.tile}px`);
  root.setProperty("--paws-width", `${b.width}px`);
  root.setProperty("--paws-height", `${b.height}px`);
  root.setProperty("--paws-top", `${b.top}px`);
  root.setProperty("--paws-left", `${b.right}px`);
  root.setProperty("--paws-rot", `${b.rot}deg`);
  root.setProperty("--paws-repeat", b.repeat ? "repeat" : "no-repeat");
  if (b.fade >= 99) {
    root.setProperty("--paws-fade-mask", "none");
  } else {
    const outerStop = Math.min(100, Math.max(b.fade + 38, 72));
    root.setProperty(
      "--paws-fade-mask",
      `radial-gradient(ellipse 90% 90% at 12% 16%, #000 ${b.fade}%, transparent ${outerStop}%)`
    );
  }
}

const ENGRAVED_SWIRL_KEY = "lp_engraved_swirl_v1";

interface EngravedSwirlState {
  opacity: number; // 0..100
  width: number; // px
  top: number; // px
  left: number; // px
}

const DEFAULT_ENGRAVED_SWIRL: EngravedSwirlState = {
  opacity: 22,
  width: 760,
  top: 0,
  left: 0,
};

function applyEngravedSwirl(s: EngravedSwirlState) {
  const root = document.documentElement;
  root.style.setProperty("--engraved-swirl-opacity", (s.opacity / 100).toFixed(2));
  root.style.setProperty("--engraved-swirl-width", `${s.width}px`);
  root.style.setProperty("--engraved-swirl-top", `${s.top}px`);
  root.style.setProperty("--engraved-swirl-left", `${s.left}px`);
}

const SAMPLE_PRODUCT_SLUG = "the-keepsake-case";
const SAMPLE_PRODUCT_NAME = "The Keepsake Case";

export function ColorStudio() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    enabled: pawEnabled,
    setEnabled: setPawEnabled,
    config: pawConfig,
    navigateWithPaw,
    previewSlowLoad,
    cancelTransition,
  } = usePawTransition();
  const { session, signIn, signOut } = useSession();
  const [panelMode, setPanelMode] = useState<null | "colors" | "wood" | "shadow" | "navShadow" | "pawMenu" | "mnavType" | "paws" | "swirl" | "slowPaw" | "dev">(null);
  const [slowTestSec, setSlowTestSec] = useState<number>(2.2);
  const [slowCopied, setSlowCopied] = useState<boolean>(false);
  const [paletteTab, setPaletteTab] = useState<"darker" | "bright">("darker");
  const [activeVar, setActiveVar] = useState<string>("--bg");
  const [colors, setColors] = useState<Record<string, string>>(DEFAULTS);
  const [textDrafts, setTextDrafts] = useState<Record<string, string>>(DEFAULTS);
  const [pawLayout, setPawLayout] = useState<PawLayoutState>(DEFAULT_PAW_LAYOUT);
  const [pawShape, setPawShape] = useState<PawShapeId>("classic");
  const [bgPaws, setBgPaws] = useState<BgPawsState>(DEFAULT_BG_PAWS);
  const [cardPaws, setCardPaws] = useState<CardPawsState>(DEFAULT_CARD_PAWS);
  const [eyebrowStyle, setEyebrowStyle] = useState<EyebrowStyleState>(DEFAULT_EYEBROW_STYLE);
  const [woodBg, setWoodBg] = useState<WoodBgState>(DEFAULT_WOOD_BG);
  const [cardShadow, setCardShadow] = useState<CardShadowState>(DEFAULT_CARD_SHADOW);
  const [navShadow, setNavShadow] = useState<NavShadowState>(DEFAULT_NAV_SHADOW);
  const [mnavType, setMnavType] = useState<MobileNavTypeState>(DEFAULT_MNAV_TYPE);
  const [swirl, setSwirl] = useState<EngravedSwirlState>(DEFAULT_ENGRAVED_SWIRL);
  const [swirlCopied, setSwirlCopied] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = { ...DEFAULTS, ...JSON.parse(raw) };
        parsed["--header-bg"] = parsed["--bg"];
        setColors(parsed);
        setTextDrafts(parsed);
        applyAll(parsed);
      } else {
        applyAll(DEFAULTS);
      }
      const rawPaw = localStorage.getItem(PAW_LAYOUT_KEY);
      if (rawPaw) {
        const parsedPaw = { ...DEFAULT_PAW_LAYOUT, ...JSON.parse(rawPaw) };
        setPawLayout(parsedPaw);
        applyPawLayout(parsedPaw);
      } else {
        applyPawLayout(DEFAULT_PAW_LAYOUT);
      }
      setPawShape(loadPawShapeId());
      const rawBgPaws = localStorage.getItem(BG_PAWS_KEY);
      if (rawBgPaws) {
        const parsedBgPaws = { ...DEFAULT_BG_PAWS, ...JSON.parse(rawBgPaws) };
        setBgPaws(parsedBgPaws);
        applyBgPaws(parsedBgPaws);
      } else {
        applyBgPaws(DEFAULT_BG_PAWS);
      }
      const rawCardPaws = localStorage.getItem(CARD_PAWS_KEY);
      if (rawCardPaws) {
        const parsedCardPaws = { ...DEFAULT_CARD_PAWS, ...JSON.parse(rawCardPaws) };
        setCardPaws(parsedCardPaws);
        applyCardPaws(parsedCardPaws);
      } else {
        applyCardPaws(DEFAULT_CARD_PAWS);
      }
      const rawEyebrow = localStorage.getItem(EYEBROW_STYLE_KEY);
      if (rawEyebrow) {
        const parsedEyebrow = { ...DEFAULT_EYEBROW_STYLE, ...JSON.parse(rawEyebrow) };
        setEyebrowStyle(parsedEyebrow);
        applyEyebrowStyle(parsedEyebrow);
      } else {
        applyEyebrowStyle(DEFAULT_EYEBROW_STYLE);
      }
      const rawWood = localStorage.getItem(WOOD_BG_KEY);
      if (rawWood) {
        const parsedWood = { ...DEFAULT_WOOD_BG, ...JSON.parse(rawWood) };
        setWoodBg(parsedWood);
        applyWoodBg(parsedWood);
      } else {
        applyWoodBg(DEFAULT_WOOD_BG);
      }
      const rawSwirl = localStorage.getItem(ENGRAVED_SWIRL_KEY);
      if (rawSwirl) {
        const parsedSwirl = { ...DEFAULT_ENGRAVED_SWIRL, ...JSON.parse(rawSwirl) };
        setSwirl(parsedSwirl);
        applyEngravedSwirl(parsedSwirl);
      } else {
        applyEngravedSwirl(DEFAULT_ENGRAVED_SWIRL);
      }
      const rawShadow = localStorage.getItem(CARD_SHADOW_KEY);
      if (rawShadow) {
        const parsedShadow = { ...DEFAULT_CARD_SHADOW, ...JSON.parse(rawShadow) };
        setCardShadow(parsedShadow);
        applyCardShadow(parsedShadow);
      } else {
        applyCardShadow(DEFAULT_CARD_SHADOW);
      }
      const rawNavShadow = localStorage.getItem(NAV_SHADOW_KEY);
      if (rawNavShadow) {
        const parsedNavShadow = { ...DEFAULT_NAV_SHADOW, ...JSON.parse(rawNavShadow) };
        setNavShadow(parsedNavShadow);
        applyNavShadow(parsedNavShadow);
      } else {
        applyNavShadow(DEFAULT_NAV_SHADOW);
      }
      const rawMnav = localStorage.getItem(MNAV_TYPE_KEY);
      if (rawMnav) {
        const parsedMnav = { ...DEFAULT_MNAV_TYPE, ...JSON.parse(rawMnav) };
        setMnavType(parsedMnav);
        applyMobileNavType(parsedMnav);
      } else {
        applyMobileNavType(DEFAULT_MNAV_TYPE);
      }
    } catch {
      applyAll(DEFAULTS);
      applyPawLayout(DEFAULT_PAW_LAYOUT);
      applyBgPaws(DEFAULT_BG_PAWS);
      applyCardPaws(DEFAULT_CARD_PAWS);
      applyEyebrowStyle(DEFAULT_EYEBROW_STYLE);
      applyWoodBg(DEFAULT_WOOD_BG);
      applyCardShadow(DEFAULT_CARD_SHADOW);
      applyNavShadow(DEFAULT_NAV_SHADOW);
      applyMobileNavType(DEFAULT_MNAV_TYPE);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && panelMode !== null) setPanelMode(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelMode]);

  const updateVar = (varName: string, hex: string) => {
    const normalized = hex.toUpperCase();
    setTextDrafts((d) => ({
      ...d,
      [varName]: normalized,
      ...(varName === "--bg" ? { "--header-bg": normalized } : {}),
    }));
    setColors((prev) => {
      const next = {
        ...prev,
        [varName]: normalized,
        ...(varName === "--bg" ? { "--header-bg": normalized } : {}),
      };
      document.documentElement.style.setProperty(varName, normalized);
      if (varName === "--bg") {
        document.documentElement.style.setProperty("--header-bg", normalized);
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", normalized);
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const applyPreset = (name: string) => {
    const preset = {
      ...DEFAULTS,
      ...PRESETS[name],
      "--paws-color": colors["--paws-color"] || DEFAULTS["--paws-color"],
      "--paw-btn-color": colors["--paw-btn-color"] || DEFAULTS["--paw-btn-color"],
    };
    setColors(preset);
    setTextDrafts(preset);
    applyAll(preset);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preset));
    } catch { }
  };

  const updatePawLayout = <K extends keyof PawLayoutState>(key: K, val: number) => {
    setPawLayout((prev) => {
      const next = { ...prev, [key]: val };
      applyPawLayout(next);
      try {
        localStorage.setItem(PAW_LAYOUT_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const updateBgPaws = <K extends keyof BgPawsState>(key: K, val: BgPawsState[K]) => {
    setBgPaws((prev) => {
      const next = { ...prev, [key]: val };
      applyBgPaws(next);
      try {
        localStorage.setItem(BG_PAWS_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const updateCardPaws = <K extends keyof CardPawsState>(key: K, val: CardPawsState[K]) => {
    setCardPaws((prev) => {
      const next = { ...prev, [key]: val };
      applyCardPaws(next);
      try {
        localStorage.setItem(CARD_PAWS_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const updateEyebrowStyle = <K extends keyof EyebrowStyleState>(key: K, val: number) => {
    setEyebrowStyle((prev) => {
      const next = { ...prev, [key]: val };
      applyEyebrowStyle(next);
      try {
        localStorage.setItem(EYEBROW_STYLE_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const handleCopy = () => {
    const lines = [":root {"];
    Object.keys(DEFAULTS).forEach((k) => {
      lines.push(`  ${k}: ${colors[k]};`);
    });
    lines.push(`  --paw-top: ${pawLayout.top}px;`);
    lines.push(`  --paw-right: ${pawLayout.right}px;`);
    lines.push(`  --paw-size: ${pawLayout.size}px;`);
    lines.push(`  --paw-rot: ${pawLayout.rot}deg;`);
    lines.push(`  --paw-btn-opacity: ${((pawLayout.opacity ?? 100) / 100).toFixed(2)};`);
    lines.push(`  --paw-open-opacity: ${((pawLayout.openOpacity ?? 35) / 100).toFixed(2)};`);
    lines.push(`  --paw-burger-x: ${pawLayout.burgerX ?? 4}px;`);
    lines.push(`  --paw-burger-y: ${pawLayout.burgerY ?? 22}px;`);
    lines.push(`  --paw-burger-rot: ${pawLayout.burgerRot ?? pawLayout.rot}deg;`);
    lines.push(`  --paw-x-rot: ${pawLayout.xRot ?? 0}deg;`);
    lines.push(`  --paw-burger-scale: ${((pawLayout.burgerScale ?? 100) / 100).toFixed(2)};`);
    lines.push(`  --paws-display: ${bgPaws.visible ? "block" : "none"};`);
    lines.push(`  --paws-opacity: ${(bgPaws.opacity / 100).toFixed(2)};`);
    lines.push(`  --paws-tile: ${bgPaws.tile}px;`);
    lines.push(`  --paws-width: ${bgPaws.width}px;`);
    lines.push(`  --paws-height: ${bgPaws.height}px;`);
    lines.push(`  --paws-top: ${bgPaws.top}px;`);
    lines.push(`  --paws-left: ${bgPaws.right}px;`);
    lines.push(`  --paws-rot: ${bgPaws.rot}deg;`);
    lines.push(`  --paws-repeat: ${bgPaws.repeat ? "repeat" : "no-repeat"};`);
    lines.push(`  --card-paws-display: ${cardPaws.visible ? "block" : "none"};`);
    lines.push(`  --card-paws-opacity: ${(cardPaws.opacity / 100).toFixed(2)};`);
    lines.push(`  --card-paws-tile: ${cardPaws.tile}px;`);
    lines.push(`  --card-paws-width: ${cardPaws.width}px;`);
    lines.push(`  --card-paws-height: ${cardPaws.height}px;`);
    lines.push(`  --card-paws-top: ${cardPaws.top}px;`);
    lines.push(`  --card-paws-right: ${cardPaws.right}px;`);
    lines.push(`  --card-paws-rot: ${cardPaws.rot}deg;`);
    lines.push(`  --eyebrow-size: ${eyebrowStyle.size}px;`);
    lines.push(`  --eyebrow-rot: ${eyebrowStyle.rot}deg;`);
    lines.push(`  --eyebrow-x: ${eyebrowStyle.x}px;`);
    lines.push(`  --eyebrow-y: ${eyebrowStyle.y}px;`);
    lines.push(`  --eyebrow-mb: ${eyebrowStyle.mb}px;`);
    lines.push(`  --eyebrow-ls: ${(eyebrowStyle.ls / 100).toFixed(2)}em;`);
    const woodOpt = WOOD_BG_OPTIONS.find((o) => o.id === woodBg.image) ?? WOOD_BG_OPTIONS[0];
    lines.push(`  --wood-bg-display: ${woodBg.visible ? "block" : "none"};`);
    lines.push(`  --wood-bg-image: url("${woodOpt.url}");`);
    lines.push(`  --wood-bg-color: ${woodBg.color};`);
    lines.push(`  --wood-bg-opacity: ${(woodBg.opacity / 100).toFixed(2)};`);
    lines.push(`  --wood-bg-repeat: ${woodBg.repeat};`);
    lines.push(
      `  --wood-bg-size: ${woodBg.sizeMode === "px"
        ? `${woodBg.sizePx}px auto`
        : woodBg.sizeMode === "100%"
          ? "100% auto"
          : woodBg.sizeMode
      };`
    );
    lines.push(`  --wood-bg-pos: ${woodBg.fixed ? "fixed" : "absolute"};`);
    lines.push(`  --card-shadow: ${buildCardShadowCss(cardShadow)};`);
    lines.push(`  --nav-shadow: ${buildNavShadowCss(navShadow)};`);
    lines.push(`  --mnav-link-size: ${mnavType.linkSize}px;`);
    lines.push(`  --mnav-sub-size: ${mnavType.subSize}px;`);
    lines.push(`  --mnav-policy-size: ${mnavType.policySize}px;`);
    lines.push(`  --mnav-kicker-size: ${mnavType.kickerSize}px;`);
    lines.push(`  --mnav-link-pad: ${mnavType.linkPad}px;`);
    lines.push(`  --mnav-list-gap: ${mnavType.listGap}px;`);
    lines.push("}");
    const css = lines.join("\n");
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(css).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      });
    } else {
      window.prompt("Copy your CSS palette:", css);
    }
  };

  const handleReset = () => {
    setColors({ ...DEFAULTS });
    setTextDrafts({ ...DEFAULTS });
    setPawLayout({ ...DEFAULT_PAW_LAYOUT });
    setPawShape("classic");
    savePawShapeId("classic");
    setBgPaws({ ...DEFAULT_BG_PAWS });
    setCardPaws({ ...DEFAULT_CARD_PAWS });
    setEyebrowStyle({ ...DEFAULT_EYEBROW_STYLE });
    setWoodBg({ ...DEFAULT_WOOD_BG });
    setCardShadow({ ...DEFAULT_CARD_SHADOW });
    setNavShadow({ ...DEFAULT_NAV_SHADOW });
    setMnavType({ ...DEFAULT_MNAV_TYPE });
    applyAll(DEFAULTS);
    applyPawLayout(DEFAULT_PAW_LAYOUT);
    applyBgPaws(DEFAULT_BG_PAWS);
    applyCardPaws(DEFAULT_CARD_PAWS);
    applyEyebrowStyle(DEFAULT_EYEBROW_STYLE);
    applyWoodBg(DEFAULT_WOOD_BG);
    applyCardShadow(DEFAULT_CARD_SHADOW);
    applyNavShadow(DEFAULT_NAV_SHADOW);
    applyMobileNavType(DEFAULT_MNAV_TYPE);
    try {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(PAW_LAYOUT_KEY);
      localStorage.removeItem(BG_PAWS_KEY);
      localStorage.removeItem(CARD_PAWS_KEY);
      localStorage.removeItem(EYEBROW_STYLE_KEY);
      localStorage.removeItem(WOOD_BG_KEY);
      localStorage.removeItem(CARD_SHADOW_KEY);
      localStorage.removeItem(NAV_SHADOW_KEY);
      localStorage.removeItem(MNAV_TYPE_KEY);
    } catch { }
  };

  const updateMnavType = <K extends keyof MobileNavTypeState>(key: K, val: MobileNavTypeState[K]) => {
    setMnavType((prev) => {
      const next = { ...prev, [key]: val };
      applyMobileNavType(next);
      try {
        localStorage.setItem(MNAV_TYPE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const updateNavShadow = <K extends keyof NavShadowState>(key: K, val: NavShadowState[K]) => {
    setNavShadow((prev) => {
      const next = { ...prev, [key]: val };
      applyNavShadow(next);
      try {
        localStorage.setItem(NAV_SHADOW_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const updateCardShadow = <K extends keyof CardShadowState>(
    key: K,
    val: CardShadowState[K]
  ) => {
    setCardShadow((prev) => {
      const next = { ...prev, [key]: val };
      applyCardShadow(next);
      try {
        localStorage.setItem(CARD_SHADOW_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const applyShadowPreset = (preset: CardShadowState) => {
    setCardShadow(preset);
    applyCardShadow(preset);
    try {
      localStorage.setItem(CARD_SHADOW_KEY, JSON.stringify(preset));
    } catch { }
  };

  const updateWoodBg = <K extends keyof WoodBgState>(key: K, val: WoodBgState[K]) => {
    setWoodBg((prev) => {
      const next = { ...prev, [key]: val };
      applyWoodBg(next);
      try {
        localStorage.setItem(WOOD_BG_KEY, JSON.stringify(next));
      } catch { }
      return next;
    });
  };

  const updateSwirl = <K extends keyof EngravedSwirlState>(
    key: K,
    val: EngravedSwirlState[K]
  ) => {
    setSwirl((prev) => {
      const next = { ...prev, [key]: val };
      applyEngravedSwirl(next);
      try {
        localStorage.setItem(ENGRAVED_SWIRL_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const resetSwirl = () => {
    setSwirl(DEFAULT_ENGRAVED_SWIRL);
    applyEngravedSwirl(DEFAULT_ENGRAVED_SWIRL);
    try {
      localStorage.setItem(ENGRAVED_SWIRL_KEY, JSON.stringify(DEFAULT_ENGRAVED_SWIRL));
    } catch {}
  };

  const copySwirlCss = async () => {
    const css = `:root {\n  --engraved-swirl-opacity: ${(swirl.opacity / 100).toFixed(2)};\n  --engraved-swirl-width: ${swirl.width}px;\n  --engraved-swirl-top: ${swirl.top}px;\n  --engraved-swirl-left: ${swirl.left}px;\n}`;
    try {
      await navigator.clipboard.writeText(css);
      setSwirlCopied(true);
      window.setTimeout(() => setSwirlCopied(false), 1800);
    } catch {}
  };

  const patchSlowPaw = <K extends keyof PawTransitionConfig>(
    key: K,
    val: PawTransitionConfig[K]
  ) => {
    savePawConfig({ ...pawConfig, [key]: val });
  };

  const patchSlowPawMulti = (patch: Partial<PawTransitionConfig>) => {
    savePawConfig({ ...pawConfig, ...patch });
  };

  const resetSlowPaw = () => {
    savePawConfig({
      ...pawConfig,
      slowLoadEnabled: DEFAULT_PAW_CONFIG.slowLoadEnabled,
      slowLoadStyle: DEFAULT_PAW_CONFIG.slowLoadStyle,
      slowLoadMaxBats: DEFAULT_PAW_CONFIG.slowLoadMaxBats,
      slowLoadDelayMs: DEFAULT_PAW_CONFIG.slowLoadDelayMs,
      slowLoadBatMs: DEFAULT_PAW_CONFIG.slowLoadBatMs,
      slowLoadPauseMs: DEFAULT_PAW_CONFIG.slowLoadPauseMs,
      slowLoadLungeRatio: DEFAULT_PAW_CONFIG.slowLoadLungeRatio,
      slowLoadRecoilRatio: DEFAULT_PAW_CONFIG.slowLoadRecoilRatio,
      slowLoadStartX: DEFAULT_PAW_CONFIG.slowLoadStartX,
      slowLoadPeekVw: DEFAULT_PAW_CONFIG.slowLoadPeekVw,
      slowLoadYOffset: DEFAULT_PAW_CONFIG.slowLoadYOffset,
      slowLoadArcY: DEFAULT_PAW_CONFIG.slowLoadArcY,
      slowLoadAngleBoost: DEFAULT_PAW_CONFIG.slowLoadAngleBoost,
      slowLoadWindupAngle: DEFAULT_PAW_CONFIG.slowLoadWindupAngle,
      slowLoadScaleBoost: DEFAULT_PAW_CONFIG.slowLoadScaleBoost,
      slowLoadPawBlur: DEFAULT_PAW_CONFIG.slowLoadPawBlur,
      slowLoadContactAt: DEFAULT_PAW_CONFIG.slowLoadContactAt,
      slowLoadNudgeVw: DEFAULT_PAW_CONFIG.slowLoadNudgeVw,
      slowLoadNudgeY: DEFAULT_PAW_CONFIG.slowLoadNudgeY,
      slowLoadTiltDeg: DEFAULT_PAW_CONFIG.slowLoadTiltDeg,
      slowLoadBounce: DEFAULT_PAW_CONFIG.slowLoadBounce,
      slowLoadPageBlur: DEFAULT_PAW_CONFIG.slowLoadPageBlur,
      slowLoadEscalation: DEFAULT_PAW_CONFIG.slowLoadEscalation,
      slowLoadForceDelayMs: DEFAULT_PAW_CONFIG.slowLoadForceDelayMs,
    });
  };

  const copySlowPawJson = async () => {
    const out = {
      slowLoadEnabled: pawConfig.slowLoadEnabled,
      slowLoadStyle: pawConfig.slowLoadStyle,
      slowLoadMaxBats: pawConfig.slowLoadMaxBats,
      slowLoadDelayMs: pawConfig.slowLoadDelayMs,
      slowLoadBatMs: pawConfig.slowLoadBatMs,
      slowLoadPauseMs: pawConfig.slowLoadPauseMs,
      slowLoadLungeRatio: pawConfig.slowLoadLungeRatio,
      slowLoadRecoilRatio: pawConfig.slowLoadRecoilRatio,
      slowLoadStartX: pawConfig.slowLoadStartX,
      slowLoadPeekVw: pawConfig.slowLoadPeekVw,
      slowLoadYOffset: pawConfig.slowLoadYOffset,
      slowLoadArcY: pawConfig.slowLoadArcY,
      slowLoadAngleBoost: pawConfig.slowLoadAngleBoost,
      slowLoadNudgeVw: pawConfig.slowLoadNudgeVw,
      slowLoadTiltDeg: pawConfig.slowLoadTiltDeg,
      slowLoadBounce: pawConfig.slowLoadBounce,
      slowLoadEscalation: pawConfig.slowLoadEscalation,
      slowLoadForceDelayMs: pawConfig.slowLoadForceDelayMs,
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(out, null, 2));
      setSlowCopied(true);
      window.setTimeout(() => setSlowCopied(false), 1800);
    } catch {}
  };

  const activeHex = (normalizeHex(colors[activeVar]) || DEFAULTS[activeVar]).toUpperCase();
  const visibleSwatches = COLOR_SYSTEM.filter((s) => s.tone === paletteTab);
  const pawsHex = (normalizeHex(colors["--paws-color"]) || DEFAULTS["--paws-color"]).toUpperCase();
  const cardPawsHex = (normalizeHex(colors["--card-paws-color"]) || DEFAULTS["--card-paws-color"]).toUpperCase();
  const pawBtnHex = (normalizeHex(colors["--paw-btn-color"]) || DEFAULTS["--paw-btn-color"]).toUpperCase();
  const pawInkHex = (normalizeHex(colors["--paw-btn-ink"]) || DEFAULTS["--paw-btn-ink"]).toUpperCase();
  const pawOpenHex = (normalizeHex(colors["--paw-open-color"]) || DEFAULTS["--paw-open-color"]).toUpperCase();
  const pawOpenInkHex = (normalizeHex(colors["--paw-open-ink"]) || DEFAULTS["--paw-open-ink"]).toUpperCase();
  const navBgHex = (normalizeHex(colors["--nav-bg"]) || DEFAULTS["--nav-bg"]).toUpperCase();
  const navInkHex = (normalizeHex(colors["--nav-ink"]) || DEFAULTS["--nav-ink"]).toUpperCase();

  return (
    <>
      <div className="lp-ce-fab-bar">
        <button
          type="button"
          className={`lp-ce-fab${panelMode === "swirl" ? " is-active" : ""}`}
          aria-expanded={panelMode === "swirl"}
          aria-controls="lp-ce-panel"
          onClick={() => setPanelMode((m) => (m === "swirl" ? null : "swirl"))}
        >
          <span>Swirl</span>
        </button>
        <button
          type="button"
          className={`lp-ce-fab${panelMode === "slowPaw" ? " is-active" : ""}`}
          aria-expanded={panelMode === "slowPaw"}
          aria-controls="lp-ce-panel"
          onClick={() => setPanelMode((m) => (m === "slowPaw" ? null : "slowPaw"))}
        >
          <span>Slow Paw</span>
        </button>
        <button
          type="button"
          className={`lp-ce-fab${panelMode === "dev" ? " is-active" : ""}`}
          aria-expanded={panelMode === "dev"}
          aria-controls="lp-ce-panel"
          onClick={() => setPanelMode((m) => (m === "dev" ? null : "dev"))}
        >
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 12, fontWeight: 900, lineHeight: 1 }}>&lt;/&gt;</span>
          <span>Dev</span>
        </button>
      </div>

      {panelMode !== null && (
        <aside id="lp-ce-panel" className="lp-ce-panel" aria-label="Studio controls">
          <div className="lp-ce-head">
            <strong>
              {panelMode === "wood"
                ? "Woodgrain Background"
                : panelMode === "shadow"
                  ? "Card Shadow Controls"
                  : panelMode === "navShadow"
                    ? "Nav Bar Shadow"
                    : panelMode === "pawMenu"
                      ? "Paw Menu Button (≡ / ×)"
                      : panelMode === "mnavType"
                        ? "Mobile Nav Font Sizes"
                        : panelMode === "paws"
                          ? "Paw Color & Opacity"
                          : panelMode === "swirl"
                            ? "Top-Left Engraved Swirl"
                            : panelMode === "slowPaw"
                              ? "Slow Page Transition"
                              : panelMode === "dev"
                                ? "Dev Pages & Tools"
                                : "Color Studio"}
            </strong>
            <button
              type="button"
              className="lp-ce-x"
              aria-label="Close studio panel"
              onClick={() => setPanelMode(null)}
            >
              &times;
            </button>
          </div>

          {/* Sticky Brand Color System Swatch Picker (shown in Color Studio mode) */}
          {panelMode === "colors" && (
            <div className="lp-ce-sys">
              <div className="lp-ce-sys-top">
                <div className="lp-ce-tabs" role="tablist" aria-label="Palette shade family">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paletteTab === "darker"}
                    className={`lp-ce-tab${paletteTab === "darker" ? " is-active" : ""}`}
                    onClick={() => setPaletteTab("darker")}
                  >
                    Darker Tones (12)
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={paletteTab === "bright"}
                    className={`lp-ce-tab${paletteTab === "bright" ? " is-active" : ""}`}
                    onClick={() => setPaletteTab("bright")}
                  >
                    Original (11)
                  </button>
                </div>
                <span className="lp-ce-target">
                  Target: <strong>{LABEL_BY_VAR[activeVar] || activeVar}</strong>
                </span>
              </div>
              <div className="lp-ce-sys-grid">
                {visibleSwatches.map((sw) => {
                  const isSelected = activeHex === sw.hex;
                  return (
                    <button
                      key={sw.hex}
                      type="button"
                      className={`lp-ce-sw-card${isSelected ? " is-active" : ""}`}
                      title={`${sw.name} (${sw.hex}) — ${sw.role}`}
                      onClick={() => updateVar(activeVar, sw.hex)}
                    >
                      <span className="lp-ce-sw-chip" style={{ background: sw.hex }} />
                      <span className="lp-ce-sw-name">{sw.name}</span>
                      <span className="lp-ce-sw-hex">{sw.hex}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="lp-ce-body">
            {panelMode === "wood" && (
              <div className="lp-ce-grp">
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    background: "#1F2321",
                    color: "#EDE4D6",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    marginBottom: 14,
                  }}
                >
                  <span>Show Woodgrain Background</span>
                  <input
                    type="checkbox"
                    checked={woodBg.visible}
                    onChange={(e) => updateWoodBg("visible", e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: "#B8924A" }}
                  />
                </label>

                <h4>Pattern Image</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 16 }}>
                  {WOOD_BG_OPTIONS.map((opt) => {
                    const active = woodBg.image === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => updateWoodBg("image", opt.id)}
                        style={{
                          padding: "8px 11px",
                          textAlign: "left",
                          background: active ? "#B8924A" : "#1F2321",
                          color: active ? "#1F2321" : "#EDE4D6",
                          border: active ? "1px solid #B8924A" : "1px solid rgba(255,255,255,0.14)",
                          fontFamily: "var(--display)",
                          fontSize: "0.88rem",
                          fontWeight: 800,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <h4>Pattern Color</h4>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(woodBg.color) ? woodBg.color : "#000000"}
                    onChange={(e) => updateWoodBg("color", e.target.value.toUpperCase())}
                    aria-label="Woodgrain pattern color"
                    style={{ width: 34, height: 30, border: "1px solid rgba(255,255,255,0.2)", padding: 0, cursor: "pointer", background: "transparent" }}
                  />
                  <input
                    type="text"
                    value={woodBg.color}
                    onChange={(e) => updateWoodBg("color", e.target.value.toUpperCase())}
                    aria-label="Woodgrain pattern hex"
                    style={{
                      flex: 1,
                      padding: "6px 8px",
                      background: "#1F2321",
                      color: "#EDE4D6",
                      border: "1px solid rgba(255,255,255,0.16)",
                      fontFamily: "ui-monospace, monospace",
                      fontSize: "0.82rem",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
                  {WOOD_BG_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      title={`${sw.label} (${sw.hex})`}
                      onClick={() => updateWoodBg("color", sw.hex)}
                      style={{
                        width: 24,
                        height: 24,
                        background: sw.hex,
                        border: woodBg.color.toUpperCase() === sw.hex ? "2px solid #B8924A" : "1px solid rgba(255,255,255,0.28)",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    />
                  ))}
                </div>

                <h4>Opacity &amp; Size</h4>
                <div className="lp-ce-sliders" style={{ marginBottom: 14 }}>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-wood-op">Opacity</label>
                      <output>{woodBg.opacity}%</output>
                    </div>
                    <input
                      id="lp-wood-op"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={woodBg.opacity}
                      onChange={(e) => updateWoodBg("opacity", Number(e.target.value))}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5, marginTop: 4 }}>
                    {(
                      [
                        { id: "px", label: "Custom" },
                        { id: "cover", label: "Cover" },
                        { id: "contain", label: "Contain" },
                        { id: "100%", label: "100% W" },
                      ] as { id: WoodBgSizeMode; label: string }[]
                    ).map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => updateWoodBg("sizeMode", m.id)}
                        style={{
                          padding: "6px 4px",
                          background: woodBg.sizeMode === m.id ? "#B8924A" : "#1F2321",
                          color: woodBg.sizeMode === m.id ? "#1F2321" : "#EDE4D6",
                          border: "1px solid rgba(255,255,255,0.16)",
                          fontFamily: "var(--display)",
                          fontSize: "0.75rem",
                          fontWeight: 800,
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {woodBg.sizeMode === "px" && (
                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-wood-size">Tile Width</label>
                        <output>{woodBg.sizePx}px</output>
                      </div>
                      <input
                        id="lp-wood-size"
                        type="range"
                        min={200}
                        max={2800}
                        step={20}
                        value={woodBg.sizePx}
                        onChange={(e) => updateWoodBg("sizePx", Number(e.target.value))}
                      />
                    </div>
                  )}
                </div>

                <h4>Repeat</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6, marginBottom: 14 }}>
                  {(
                    [
                      { id: "repeat", label: "Repeat (Tile)" },
                      { id: "repeat-y", label: "Repeat Vertical" },
                      { id: "repeat-x", label: "Repeat Horizontal" },
                      { id: "no-repeat", label: "No Repeat" },
                    ] as { id: WoodBgRepeat; label: string }[]
                  ).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => updateWoodBg("repeat", r.id)}
                      style={{
                        padding: "7px 8px",
                        background: woodBg.repeat === r.id ? "#B8924A" : "#1F2321",
                        color: woodBg.repeat === r.id ? "#1F2321" : "#EDE4D6",
                        border: "1px solid rgba(255,255,255,0.16)",
                        fontFamily: "var(--display)",
                        fontSize: "0.78rem",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    background: "#1F2321",
                    color: "#EDE4D6",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <span>Fixed to Viewport (vs Scrolls)</span>
                  <input
                    type="checkbox"
                    checked={woodBg.fixed}
                    onChange={(e) => updateWoodBg("fixed", e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: "#B8924A" }}
                  />
                </label>
              </div>
            )}

            {panelMode === "shadow" && (
              <div className="lp-ce-grp">
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 12px",
                    background: "#1F2321",
                    color: "#EDE4D6",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    marginBottom: 14,
                  }}
                >
                  <span>Enable Card Shadow</span>
                  <input
                    type="checkbox"
                    checked={cardShadow.enabled}
                    onChange={(e) => updateCardShadow("enabled", e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: "#B8924A" }}
                  />
                </label>

                <h4>Presets</h4>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 6, marginBottom: 16 }}>
                  {CARD_SHADOW_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => applyShadowPreset(p.cfg)}
                      style={{
                        padding: "7px 8px",
                        background: "#1F2321",
                        color: "#EDE4D6",
                        border: "1px solid rgba(184,146,74,0.45)",
                        fontFamily: "var(--display)",
                        fontSize: "0.82rem",
                        fontWeight: 800,
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <h4>Offset, Blur &amp; Opacity</h4>
                <div className="lp-ce-sliders" style={{ marginBottom: 14 }}>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-sh-x">Horizontal Offset (X)</label>
                      <output>{cardShadow.x}px</output>
                    </div>
                    <input
                      id="lp-sh-x"
                      type="range"
                      min={-40}
                      max={40}
                      step={1}
                      value={cardShadow.x}
                      onChange={(e) => updateCardShadow("x", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-sh-y">Vertical Offset (Y)</label>
                      <output>{cardShadow.y}px</output>
                    </div>
                    <input
                      id="lp-sh-y"
                      type="range"
                      min={-20}
                      max={60}
                      step={1}
                      value={cardShadow.y}
                      onChange={(e) => updateCardShadow("y", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-sh-blur">Blur Radius</label>
                      <output>{cardShadow.blur}px</output>
                    </div>
                    <input
                      id="lp-sh-blur"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={cardShadow.blur}
                      onChange={(e) => updateCardShadow("blur", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-sh-spread">Spread</label>
                      <output>{cardShadow.spread}px</output>
                    </div>
                    <input
                      id="lp-sh-spread"
                      type="range"
                      min={-30}
                      max={30}
                      step={1}
                      value={cardShadow.spread}
                      onChange={(e) => updateCardShadow("spread", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-sh-op">Opacity</label>
                      <output>{cardShadow.opacity}%</output>
                    </div>
                    <input
                      id="lp-sh-op"
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={cardShadow.opacity}
                      onChange={(e) => updateCardShadow("opacity", Number(e.target.value))}
                    />
                  </div>
                </div>

                <h4>Shadow Color</h4>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(cardShadow.color) ? cardShadow.color : "#000000"}
                    onChange={(e) => updateCardShadow("color", e.target.value.toUpperCase())}
                    aria-label="Card shadow color"
                    style={{ width: 34, height: 30, border: "1px solid rgba(255,255,255,0.2)", padding: 0, cursor: "pointer", background: "transparent" }}
                  />
                  <input
                    type="text"
                    value={cardShadow.color}
                    onChange={(e) => updateCardShadow("color", e.target.value.toUpperCase())}
                    aria-label="Card shadow hex"
                    style={{
                      flex: 1,
                      padding: "6px 8px",
                      background: "#1F2321",
                      color: "#EDE4D6",
                      border: "1px solid rgba(255,255,255,0.16)",
                      fontFamily: "ui-monospace, monospace",
                      fontSize: "0.82rem",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
                  {SHADOW_SWATCHES.map((sw) => (
                    <button
                      key={sw.hex}
                      type="button"
                      title={`${sw.label} (${sw.hex})`}
                      onClick={() => updateCardShadow("color", sw.hex)}
                      style={{
                        width: 24,
                        height: 24,
                        background: sw.hex,
                        border: cardShadow.color.toUpperCase() === sw.hex ? "2px solid #B8924A" : "1px solid rgba(255,255,255,0.28)",
                        cursor: "pointer",
                        padding: 0,
                      }}
                    />
                  ))}
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "9px 12px",
                    background: "#1F2321",
                    color: "#EDE4D6",
                    fontSize: "0.82rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <span>Dual-Layer Contact Depth</span>
                  <input
                    type="checkbox"
                    checked={cardShadow.layered}
                    onChange={(e) => updateCardShadow("layered", e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: "#B8924A" }}
                  />
                </label>

                <code
                  style={{
                    display: "block",
                    marginTop: 12,
                    padding: "8px 10px",
                    background: "#161918",
                    color: "#B9B0A2",
                    fontSize: "0.72rem",
                    wordBreak: "break-word",
                  }}
                >
                  box-shadow: {buildCardShadowCss(cardShadow)};
                </code>
              </div>
            )}

            {panelMode === "swirl" && (
              <div className="lp-ce-grp">
                <h4>Top-Left Engraved Swirl</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.78rem",
                        color: "#EDE4D6",
                      }}
                    >
                      <strong>Opacity</strong>
                      <span style={{ fontFamily: "var(--display)", fontWeight: 700, letterSpacing: "0.05em", color: "#B8924A" }}>
                        {swirl.opacity}% ({(swirl.opacity / 100).toFixed(2)})
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={swirl.opacity}
                      onChange={(e) => updateSwirl("opacity", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "#B8924A" }}
                    />
                  </label>

                  <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.78rem",
                        color: "#EDE4D6",
                      }}
                    >
                      <strong>Size (Width)</strong>
                      <span style={{ fontFamily: "var(--display)", fontWeight: 700, letterSpacing: "0.05em", color: "#B8924A" }}>{swirl.width}px</span>
                    </span>
                    <input
                      type="range"
                      min={320}
                      max={1400}
                      step={10}
                      value={swirl.width}
                      onChange={(e) => updateSwirl("width", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "#B8924A" }}
                    />
                  </label>

                  <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.78rem",
                        color: "#EDE4D6",
                      }}
                    >
                      <strong>Top Offset</strong>
                      <span style={{ fontFamily: "var(--display)", fontWeight: 700, letterSpacing: "0.05em", color: "#B8924A" }}>{swirl.top}px</span>
                    </span>
                    <input
                      type="range"
                      min={-240}
                      max={240}
                      step={4}
                      value={swirl.top}
                      onChange={(e) => updateSwirl("top", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "#B8924A" }}
                    />
                  </label>

                  <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "0.78rem",
                        color: "#EDE4D6",
                      }}
                    >
                      <strong>Left Offset</strong>
                      <span style={{ fontFamily: "var(--display)", fontWeight: 700, letterSpacing: "0.05em", color: "#B8924A" }}>{swirl.left}px</span>
                    </span>
                    <input
                      type="range"
                      min={-240}
                      max={240}
                      step={4}
                      value={swirl.left}
                      onChange={(e) => updateSwirl("left", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "#B8924A" }}
                    />
                  </label>

                  <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                    <button
                      type="button"
                      onClick={copySwirlCss}
                      style={{
                        flex: 1,
                        padding: "9px 12px",
                        background: "#B8924A",
                        border: "1px solid #B8924A",
                        color: "#1F2321",
                        fontFamily: "var(--display)",
                        fontSize: "0.82rem",
                        fontWeight: 900,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {swirlCopied ? "Copied CSS!" : "Copy CSS"}
                    </button>
                    <button
                      type="button"
                      onClick={resetSwirl}
                      style={{
                        padding: "9px 12px",
                        background: "#282D2A",
                        border: "1px solid #343935",
                        color: "#EDE4D6",
                        fontFamily: "var(--display)",
                        fontSize: "0.82rem",
                        fontWeight: 800,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Reset
                    </button>
                  </div>
                </div>
              </div>
            )}

            {panelMode === "slowPaw" && (
              <div className="lp-ce-grp">
                <h4>Live Slow-Load Paw Control</h4>
                <p style={{ margin: "0 0 12px", fontSize: "0.78rem", color: "#B9B0A2", lineHeight: 1.45 }}>
                  Changes apply instantly across the live site. Use Test below to watch the paw
                  swipe right on this page while adjusting sliders.
                </p>

                {/* Live Test Trigger Box */}
                <div
                  style={{
                    background: "#1F2321",
                    borderLeft: "3px solid #B8924A",
                    padding: "12px",
                    marginBottom: 14,
                    display: "flex",
                    flexDirection: "column",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() =>
                        previewSlowLoad({
                          durationMs: Math.round(slowTestSec * 1000),
                          reverse: false,
                          finishWithSwipe: true,
                        })
                      }
                      style={{
                        padding: "9px 8px",
                        background: "#B8924A",
                        border: "1px solid #B8924A",
                        color: "#1F2321",
                        fontFamily: "var(--display)",
                        fontSize: "0.8rem",
                        fontWeight: 900,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Test Swipe L-R
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        previewSlowLoad({
                          durationMs: Math.round(slowTestSec * 1000),
                          reverse: true,
                          finishWithSwipe: true,
                        })
                      }
                      style={{
                        padding: "9px 8px",
                        background: "#282D2A",
                        border: "1px solid #B8924A",
                        color: "#EDE4D6",
                        fontFamily: "var(--display)",
                        fontSize: "0.8rem",
                        fontWeight: 900,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Test Swipe R-L
                    </button>
                  </div>

                  <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#EDE4D6" }}>
                      <strong>Preview wait length</strong>
                      <span style={{ fontFamily: "var(--display)", fontWeight: 700, color: "#B8924A" }}>
                        {slowTestSec.toFixed(1)}s
                      </span>
                    </span>
                    <input
                      type="range"
                      min={0.8}
                      max={4.5}
                      step={0.1}
                      value={slowTestSec}
                      onChange={(e) => setSlowTestSec(Number(e.target.value))}
                      style={{ width: "100%", accentColor: "#B8924A" }}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => cancelTransition()}
                    style={{
                      padding: "7px 10px",
                      background: "transparent",
                      border: "1px solid #343935",
                      color: "#B9B0A2",
                      fontFamily: "var(--display)",
                      fontSize: "0.74rem",
                      fontWeight: 800,
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Stop / Reset Stuck Paw
                  </button>
                </div>

                {/* Master Toggles */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 11px",
                      background: "#1F2321",
                      color: "#EDE4D6",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <span>Slow-Load Paw Animation</span>
                    <input
                      type="checkbox"
                      checked={pawConfig.slowLoadEnabled !== false}
                      onChange={(e) => patchSlowPaw("slowLoadEnabled", e.target.checked)}
                      style={{ width: 16, height: 16, accentColor: "#B8924A" }}
                    />
                  </label>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      padding: "9px 11px",
                      background: "#1F2321",
                      color: "#EDE4D6",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    <span>All Page Transitions</span>
                    <input
                      type="checkbox"
                      checked={pawEnabled}
                      onChange={(e) => setPawEnabled(e.target.checked)}
                      style={{ width: 16, height: 16, accentColor: "#B8924A" }}
                    />
                  </label>
                </div>

                {/* Motion Mode */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "#EDE4D6", marginBottom: 6 }}>
                    <strong>Motion Style</strong>
                    <span style={{ fontFamily: "var(--display)", fontWeight: 700, color: "#B8924A", textTransform: "uppercase" }}>
                      {(pawConfig.slowLoadStyle ?? "swipeLoop") === "swipeLoop"
                        ? "Repeated Swipes"
                        : pawConfig.slowLoadStyle === "fluidPush"
                          ? "Rhythmic Push"
                          : "Edge Hold"}
                    </span>
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 5 }}>
                    {(
                      [
                        { id: "swipeLoop", label: "Swipes" },
                        { id: "fluidPush", label: "Push Wave" },
                        { id: "hold", label: "Edge Hold" },
                      ] as { id: SlowLoadStyle; label: string }[]
                    ).map((m) => {
                      const active = (pawConfig.slowLoadStyle ?? "swipeLoop") === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => patchSlowPaw("slowLoadStyle", m.id)}
                          style={{
                            padding: "7px 6px",
                            background: active ? "#B8924A" : "#1F2321",
                            color: active ? "#1F2321" : "#EDE4D6",
                            border: active ? "1px solid #B8924A" : "1px solid #343935",
                            fontFamily: "var(--display)",
                            fontSize: "0.74rem",
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            cursor: "pointer",
                          }}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Swipes per slow load */}
                {(pawConfig.slowLoadStyle ?? "swipeLoop") === "swipeLoop" && (
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "#EDE4D6", marginBottom: 6 }}>
                      <strong>Swipes while waiting</strong>
                      <span style={{ fontFamily: "var(--display)", fontWeight: 700, color: "#B8924A" }}>
                        {(pawConfig.slowLoadMaxBats ?? 0) === 0 ? "LOOP" : `${pawConfig.slowLoadMaxBats}×`}
                      </span>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 5 }}>
                      {[
                        { val: 0, label: "Loop" },
                        { val: 1, label: "1×" },
                        { val: 2, label: "2×" },
                        { val: 3, label: "3×" },
                      ].map((opt) => {
                        const active = (pawConfig.slowLoadMaxBats ?? 0) === opt.val;
                        return (
                          <button
                            key={opt.val}
                            type="button"
                            onClick={() => patchSlowPaw("slowLoadMaxBats", opt.val)}
                            style={{
                              padding: "6px 4px",
                              background: active ? "#B8924A" : "#1F2321",
                              color: active ? "#1F2321" : "#EDE4D6",
                              border: active ? "1px solid #B8924A" : "1px solid #343935",
                              fontFamily: "var(--display)",
                              fontSize: "0.74rem",
                              fontWeight: 800,
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              cursor: "pointer",
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Presets */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: "0.76rem", color: "#EDE4D6", fontWeight: 700, marginBottom: 6 }}>
                    Quick Presets
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5 }}>
                    {SLOW_LOAD_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        title={preset.desc}
                        onClick={() => patchSlowPawMulti(preset.patch)}
                        style={{
                          padding: "7px 8px",
                          background: "#1F2321",
                          color: "#EDE4D6",
                          border: "1px solid #343935",
                          fontFamily: "var(--display)",
                          fontSize: "0.74rem",
                          fontWeight: 800,
                          letterSpacing: "0.05em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Sliders */}
                <div style={{ display: "flex", flexDirection: "column", gap: 11 }}>
                  {(
                    [
                      { key: "slowLoadDelayMs", label: "Wait before starting", min: 0, max: 1000, step: 20, unit: "ms" },
                      { key: "slowLoadBatMs", label: "Swipe speed", min: 240, max: 1400, step: 20, unit: "ms" },
                      { key: "slowLoadPauseMs", label: "Pause between swipes", min: 0, max: 600, step: 20, unit: "ms" },
                      { key: "slowLoadLungeRatio", label: "Forward strike speed", min: 16, max: 60, step: 1, unit: "%" },
                      { key: "slowLoadRecoilRatio", label: "Pull-back hover", min: 0, max: 70, step: 2, unit: "%" },
                      { key: "slowLoadStartX", label: "Start edge X", min: -60, max: 20, step: 1, unit: "%" },
                      { key: "slowLoadPeekVw", label: "Swipe reach X", min: -10, max: 65, step: 1, unit: "%" },
                      { key: "slowLoadYOffset", label: "Vertical height offset", min: -35, max: 35, step: 1, unit: "%" },
                      { key: "slowLoadArcY", label: "Swipe lift arc", min: -20, max: 25, step: 1, unit: "%" },
                      { key: "slowLoadAngleBoost", label: "Wrist flick angle", min: -35, max: 45, step: 1, unit: "°" },
                      { key: "slowLoadNudgeVw", label: "Page push nudge", min: 0, max: 24, step: 0.5, unit: "%" },
                      { key: "slowLoadTiltDeg", label: "Page rock tilt", min: 0, max: 8, step: 0.1, unit: "°" },
                      { key: "slowLoadBounce", label: "Spring bounce", min: 0, max: 45, step: 1, unit: "%" },
                      { key: "slowLoadEscalation", label: "Escalation per swipe", min: 0, max: 25, step: 1, unit: "%" },
                      { key: "slowLoadForceDelayMs", label: "Force delay on real clicks", min: 0, max: 5000, step: 250, unit: "ms" },
                    ] as const
                  ).map((s) => {
                    const rawVal = Number(pawConfig[s.key] ?? DEFAULT_PAW_CONFIG[s.key]);
                    const displayVal =
                      s.key === "slowLoadForceDelayMs"
                        ? rawVal === 0
                          ? "OFF"
                          : `${(rawVal / 1000).toFixed(2)}s`
                        : `${s.step < 1 ? rawVal.toFixed(1) : rawVal}${s.unit}`;
                    return (
                      <label key={s.key} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                        <span style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#EDE4D6" }}>
                          <strong>{s.label}</strong>
                          <span style={{ fontFamily: "var(--display)", fontWeight: 700, letterSpacing: "0.04em", color: "#B8924A" }}>
                            {displayVal}
                          </span>
                        </span>
                        <input
                          type="range"
                          min={s.min}
                          max={s.max}
                          step={s.step}
                          value={rawVal}
                          onChange={(e) => patchSlowPaw(s.key, Number(e.target.value))}
                          style={{ width: "100%", accentColor: "#B8924A" }}
                        />
                      </label>
                    );
                  })}
                </div>

                {/* Footer Actions */}
                <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 14 }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={copySlowPawJson}
                      style={{
                        flex: 1,
                        padding: "9px 10px",
                        background: "#B8924A",
                        border: "1px solid #B8924A",
                        color: "#1F2321",
                        fontFamily: "var(--display)",
                        fontSize: "0.8rem",
                        fontWeight: 900,
                        letterSpacing: "0.07em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      {slowCopied ? "Copied JSON!" : "Copy Config"}
                    </button>
                    <button
                      type="button"
                      onClick={resetSlowPaw}
                      style={{
                        padding: "9px 12px",
                        background: "#282D2A",
                        border: "1px solid #343935",
                        color: "#EDE4D6",
                        fontFamily: "var(--display)",
                        fontSize: "0.8rem",
                        fontWeight: 800,
                        letterSpacing: "0.07em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Reset
                    </button>
                  </div>
                  <PawLink
                    href="/paw-transition?tab=slow"
                    onClick={() => setPanelMode(null)}
                    style={{
                      display: "block",
                      textAlign: "center",
                      padding: "9px 10px",
                      background: "#1F2321",
                      border: "1px solid #343935",
                      color: "#EDE4D6",
                      textDecoration: "none",
                      fontFamily: "var(--display)",
                      fontSize: "0.8rem",
                      fontWeight: 800,
                      letterSpacing: "0.07em",
                      textTransform: "uppercase",
                    }}
                  >
                    Open Full Paw Swipe Studio
                  </PawLink>
                </div>
              </div>
            )}

            {panelMode === "dev" && (
              <div className="lp-ce-grp">
                <h4>God Mode &mdash; Auth Control</h4>
                <div
                  style={{
                    background: "#1F2321",
                    borderLeft: session ? "3px solid #8FA38E" : "3px solid #B8924A",
                    padding: "12px 14px",
                    marginBottom: 16,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--display)",
                        fontSize: "0.86rem",
                        fontWeight: 900,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                        color: session ? "#8FA38E" : "#B9B0A2",
                      }}
                    >
                      {session ? `Signed in (${session.customer.email})` : "Signed out"}
                    </span>
                    <span
                      style={{
                        padding: "2px 7px",
                        background: session ? "#8FA38E" : "#282D2A",
                        color: session ? "#1F2321" : "#EDE4D6",
                        fontFamily: "var(--display)",
                        fontSize: "0.72rem",
                        fontWeight: 900,
                        letterSpacing: "0.08em",
                        textTransform: "uppercase",
                      }}
                    >
                      {session ? "ACTIVE" : "GUEST"}
                    </span>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {!session ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            signIn();
                            setPanelMode(null);
                            if (pathname === "/account") {
                              router.refresh();
                            } else {
                              navigateWithPaw("/account");
                              setTimeout(() => router.refresh(), 120);
                            }
                          }}
                          style={{
                            width: "100%",
                            padding: "10px 12px",
                            background: "#B8924A",
                            color: "#1F2321",
                            border: 0,
                            fontFamily: "var(--display)",
                            fontSize: "0.94rem",
                            fontWeight: 900,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            cursor: "pointer",
                          }}
                        >
                          God Mode Sign In &amp; Open Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            signIn();
                            router.refresh();
                          }}
                          style={{
                            width: "100%",
                            padding: "8px 12px",
                            background: "#282D2A",
                            color: "#EDE4D6",
                            border: "1px solid #343935",
                            fontFamily: "var(--display)",
                            fontSize: "0.84rem",
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            cursor: "pointer",
                          }}
                        >
                          Sign In (Stay on Page)
                        </button>
                      </>
                    ) : (
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <button
                          type="button"
                          onClick={() => {
                            setPanelMode(null);
                            navigateWithPaw("/account");
                          }}
                          style={{
                            padding: "9px 10px",
                            background: "#B8924A",
                            color: "#1F2321",
                            border: 0,
                            fontFamily: "var(--display)",
                            fontSize: "0.86rem",
                            fontWeight: 900,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            cursor: "pointer",
                          }}
                        >
                          Open Profile
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPanelMode(null);
                            if (pathname.startsWith("/account")) {
                              navigateWithPaw("/");
                            }
                            signOut();
                            router.refresh();
                          }}
                          style={{
                            padding: "9px 10px",
                            background: "#282D2A",
                            color: "#EDE4D6",
                            border: "1px solid #343935",
                            fontFamily: "var(--display)",
                            fontSize: "0.86rem",
                            fontWeight: 800,
                            letterSpacing: "0.06em",
                            textTransform: "uppercase",
                            cursor: "pointer",
                          }}
                        >
                          Sign Out
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                <h4>Internal Dev &amp; Design Pages</h4>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {[
                    { group: "Workshop admin" },
                    { href: "/admin", title: "Workshop Admin Control Center", desc: "Purchases, uploaded files & proofs, deposit %, catalog & store controls" },
                    { href: "/admin/login", title: "Admin Login", desc: "Workshop password sign-in gate" },
                    { href: "/admin/inventory", title: "Inventory", desc: "Materials, costs, reorder alerts and what you can still build" },
                    { href: "/admin/laser", title: "Laser Bench (Ray5 10W)", desc: "Speed/power test grid calibration & photo dither burn preview" },
                    { href: "/admin/layout-tool", title: "Layout & Cut List Tool", desc: "Real-millimetre recess planner from the Ray5 bottom-left origin" },
                    { href: "/admin/wrapping-paper", title: "Wrapping Paper Print Studio (16)", desc: "Print-ready dog, cat, horse, bird, small-pet & universal gift wrap sheets" },

                    { group: "Customer pages" },
                    { href: "/", title: "Home", desc: "Hero, Keeping Them guide, catalogue, three steps" },
                    { href: "/shop", title: "Shop", desc: "Full product grid with filters" },
                    { href: `/shop/${SAMPLE_PRODUCT_SLUG}`, title: "Product Detail", desc: `Single product page — ${SAMPLE_PRODUCT_NAME}` },
                    { href: "/keeping-them", title: "Keeping Something of Them", desc: "Free guide on prints, fur, whiskers, photos & pet loss support" },
                    { href: "/keepsakes/dogs", title: "Keepsakes · Dogs", desc: "Dog memorial catalog — collars, clay prints & frames" },
                    { href: "/keepsakes/cats", title: "Keepsakes · Cats", desc: "Cat memorials — whisker boxes, nose prints & frames" },
                    { href: "/keepsakes/horses", title: "Keepsakes · Horses", desc: "Horse memorials — halters, shoes & tail-hair keepsakes" },
                    { href: "/keepsakes/small-pets", title: "Keepsakes · Small Pets", desc: "Rabbits, birds, guinea pigs, rats & ferrets" },
                    { href: "/clinics", title: "For Clinics", desc: "The veterinary referral pitch" },
                    { href: "/c/DEMO", title: "Clinic Referral Welcome", desc: "Family landing page from a clinic card (/c/[code])" },
                    { href: "/order", title: "Start an Order", desc: "The main order form and proof request" },
                    { href: "/faq", title: "FAQ", desc: "The things people ask before ordering" },

                    { group: "Account & checkout" },
                    { href: "/signin", title: "Customer Sign In", desc: "Email verification code login screen" },
                    { href: "/account", title: "Your Profile", desc: "Profile details, active order tracker & past orders" },
                    { href: "/account/profile", title: "Edit Profile", desc: "Name, shipping details and pet avatar" },
                    { href: "/account/orders/LP-2614", title: "Sample Order & Proof", desc: "Live proof review screen for Biscuit (LP-2614)" },
                    { href: "/bag", title: "Bag", desc: "Cart contents and add-ons before checkout" },
                    { href: "/checkout", title: "Checkout", desc: "Final step — details, totals and place order" },

                    { group: "Internal & design" },
                    { href: "/playbook", title: "Clinic Playbook", desc: "How to approach clinics — internal, noindex" },
                    { href: "/style-guide", title: "Style Guide", desc: "Color tokens, story cards, typography & form preview" },
                    { href: "/depth-lab", title: "Depth & Shadow Lab", desc: "Compare 8 lighting, bevel, stepped-layer & recessed depth systems live" },
                    { href: "/shop/wrap-preview", title: "Wrap Preview Canvas", desc: "Compare 6 workshop wrapping paper textures & live wrap canvas" },
                    { href: "/shop/wrap-styles", title: "38 Wrapping Canvas Versions", desc: "8 Workshop Reference 3×3 folds, 10 True Sheet Folds & 20 wrap styles" },
                    { href: "/ideas", title: "24 Laser Concepts Lookbook", desc: "Full 10W diode laser product concepts & laser notes" },
                    { href: "/paw-transition", title: "Paw Swipe Studio", desc: "Slide-over transitions, scrub timeline & paw controls" },
                    { href: "/404-preview", title: "404 Not Found Page", desc: "Any missing route renders the branded 404" },

                    { group: "The small print" },
                    { href: "/privacy", title: "Privacy Policy", desc: "What's collected, who sees it, how to delete it" },
                    { href: "/terms", title: "Terms of Sale", desc: "19 sections — custom work, proofs, liability" },
                    { href: "/refunds", title: "Refunds & Remakes", desc: "Before and after proof approval, damage in transit" },
                    { href: "/shipping", title: "Shipping & Production", desc: "Timeline, pickup, fragile items, running late" },
                    { href: "/accessibility", title: "Accessibility", desc: "WCAG 2.2 AA commitments and known gaps" },
                  ].map((item) => {
                    if (!item.href) {
                      return (
                        <h5
                          key={item.group}
                          style={{
                            margin: "14px 0 2px",
                            fontFamily: "var(--display)",
                            fontSize: "0.76rem",
                            fontWeight: 900,
                            letterSpacing: "0.12em",
                            textTransform: "uppercase",
                            color: "#B8924A",
                          }}
                        >
                          {item.group}
                        </h5>
                      );
                    }
                    const isCurrent = pathname === item.href;
                    return (
                      <PawLink
                        key={item.href}
                        href={item.href}
                        onClick={() => setPanelMode(null)}
                        style={{
                          display: "block",
                          padding: "10px 12px",
                          background: isCurrent ? "#B8924A" : "#1F2321",
                          color: isCurrent ? "#1F2321" : "#EDE4D6",
                          textDecoration: "none",
                          borderLeft: isCurrent ? "3px solid #1F2321" : "3px solid #B8924A",
                        }}
                      >
                        <strong
                          style={{
                            display: "block",
                            fontFamily: "var(--display)",
                            fontSize: "0.98rem",
                            letterSpacing: "0.04em",
                            textTransform: "uppercase",
                          }}
                        >
                          {item.title}
                        </strong>
                        <span
                          style={{
                            display: "block",
                            fontSize: "0.78rem",
                            opacity: isCurrent ? 0.85 : 0.72,
                            marginTop: 2,
                          }}
                        >
                          {item.desc}
                        </span>
                      </PawLink>
                    );
                  })}
                </div>

                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    marginTop: 14,
                    padding: "10px 12px",
                    background: "#1F2321",
                    color: "#EDE4D6",
                    fontSize: "0.84rem",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  <span>Live Paw Page Transition</span>
                  <input
                    type="checkbox"
                    checked={pawEnabled}
                    onChange={(e) => setPawEnabled(e.target.checked)}
                    style={{ width: 17, height: 17, accentColor: "#B8924A" }}
                  />
                </label>
              </div>
            )}

            {panelMode === "navShadow" && (
              <div className="lp-ce-grp">
                <h4>Scrolled Nav Bar Shadow</h4>
                <label className="lp-ce-toggle" style={{ marginBottom: 12 }}>
                  <span>Show Shadow on Scroll</span>
                  <input
                    type="checkbox"
                    checked={navShadow.enabled}
                    onChange={(e) => updateNavShadow("enabled", e.target.checked)}
                  />
                </label>

                <div className="lp-ce-sliders">
                  <div className="lp-ce-item">
                    <div className="lp-ce-row">
                      <label htmlFor="lp-ns-color">Shadow Color</label>
                      <input
                        id="lp-ns-color"
                        type="color"
                        value={navShadow.color}
                        onChange={(e) => updateNavShadow("color", e.target.value)}
                      />
                      <input
                        type="text"
                        value={navShadow.color.toUpperCase()}
                        aria-label="Nav shadow color hex"
                        onChange={(e) => {
                          const hex = normalizeHex(e.target.value);
                          if (hex) updateNavShadow("color", hex);
                        }}
                      />
                    </div>
                    <div className="lp-ce-mini-sws" aria-label="Quick nav shadow colors">
                      {SHADOW_SWATCHES.map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          className={`lp-ce-mini-dot${
                            navShadow.color.toUpperCase() === sw.hex ? " is-active" : ""
                          }`}
                          style={{ background: sw.hex }}
                          title={`${sw.label} (${sw.hex})`}
                          onClick={() => updateNavShadow("color", sw.hex)}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-ns-opacity">Shadow Opacity</label>
                      <output>{navShadow.opacity}%</output>
                    </div>
                    <input
                      id="lp-ns-opacity"
                      type="range"
                      min={0}
                      max={100}
                      value={navShadow.opacity}
                      onChange={(e) => updateNavShadow("opacity", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-ns-y">Vertical Offset (Y)</label>
                      <output>{navShadow.y}px</output>
                    </div>
                    <input
                      id="lp-ns-y"
                      type="range"
                      min={0}
                      max={40}
                      value={navShadow.y}
                      onChange={(e) => updateNavShadow("y", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-ns-blur">Blur Radius</label>
                      <output>{navShadow.blur}px</output>
                    </div>
                    <input
                      id="lp-ns-blur"
                      type="range"
                      min={0}
                      max={90}
                      value={navShadow.blur}
                      onChange={(e) => updateNavShadow("blur", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-ns-spread">Spread</label>
                      <output>{navShadow.spread}px</output>
                    </div>
                    <input
                      id="lp-ns-spread"
                      type="range"
                      min={-15}
                      max={20}
                      value={navShadow.spread}
                      onChange={(e) => updateNavShadow("spread", Number(e.target.value))}
                    />
                  </div>
                </div>

                <code
                  style={{
                    display: "block",
                    marginTop: 12,
                    padding: "8px 10px",
                    background: "#161918",
                    color: "#B9B0A2",
                    fontSize: "0.72rem",
                    wordBreak: "break-word",
                  }}
                >
                  --nav-shadow: {buildNavShadowCss(navShadow)};
                </code>
              </div>
            )}

            {panelMode === "mnavType" && (
              <div className="lp-ce-grp">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <h4 style={{ margin: 0 }}>Mobile Drawer Text</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const btn = document.querySelector<HTMLButtonElement>(".hm-paw-trigger");
                      btn?.click();
                    }}
                    style={{
                      padding: "6px 12px",
                      background: "#B8924A",
                      color: "#1F2321",
                      border: 0,
                      fontFamily: "var(--display)",
                      fontSize: "0.78rem",
                      fontWeight: 900,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Open / Close Nav
                  </button>
                </div>

                <label className="lp-ce-slider">
                  <span>
                    Main Link Size <b>{mnavType.linkSize}px</b>
                  </span>
                  <input
                    type="range"
                    min={16}
                    max={56}
                    step={1}
                    value={mnavType.linkSize}
                    onChange={(e) => updateMnavType("linkSize", Number(e.target.value))}
                  />
                </label>

                <label className="lp-ce-slider">
                  <span>
                    Subtitle Size <b>{mnavType.subSize}px</b>
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={24}
                    step={1}
                    value={mnavType.subSize}
                    onChange={(e) => updateMnavType("subSize", Number(e.target.value))}
                  />
                </label>

                <label className="lp-ce-slider">
                  <span>
                    Policy Links Size <b>{mnavType.policySize}px</b>
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={22}
                    step={1}
                    value={mnavType.policySize}
                    onChange={(e) => updateMnavType("policySize", Number(e.target.value))}
                  />
                </label>

                <label className="lp-ce-slider">
                  <span>
                    Top Kicker Size <b>{mnavType.kickerSize}px</b>
                  </span>
                  <input
                    type="range"
                    min={10}
                    max={24}
                    step={1}
                    value={mnavType.kickerSize}
                    onChange={(e) => updateMnavType("kickerSize", Number(e.target.value))}
                  />
                </label>

                <label className="lp-ce-slider">
                  <span>
                    Link Vertical Padding <b>{mnavType.linkPad}px</b>
                  </span>
                  <input
                    type="range"
                    min={2}
                    max={28}
                    step={1}
                    value={mnavType.linkPad}
                    onChange={(e) => updateMnavType("linkPad", Number(e.target.value))}
                  />
                </label>

                <label className="lp-ce-slider">
                  <span>
                    List Gap <b>{mnavType.listGap}px</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={28}
                    step={1}
                    value={mnavType.listGap}
                    onChange={(e) => updateMnavType("listGap", Number(e.target.value))}
                  />
                </label>

                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button
                    type="button"
                    className="lp-ce-btn"
                    onClick={handleCopy}
                    style={{ flex: 1 }}
                  >
                    {copied ? "Copied CSS!" : "Copy CSS"}
                  </button>
                  <button
                    type="button"
                    className="lp-ce-btn lp-ce-btn-ghost"
                    onClick={() => {
                      setMnavType({ ...DEFAULT_MNAV_TYPE });
                      applyMobileNavType(DEFAULT_MNAV_TYPE);
                      try {
                        localStorage.removeItem(MNAV_TYPE_KEY);
                      } catch {}
                    }}
                  >
                    Reset
                  </button>
                </div>

                <code
                  style={{
                    display: "block",
                    marginTop: 10,
                    padding: "8px 10px",
                    background: "#161918",
                    color: "#B9B0A2",
                    fontSize: "0.72rem",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {`--mnav-link-size: ${mnavType.linkSize}px;\n--mnav-sub-size: ${mnavType.subSize}px;\n--mnav-policy-size: ${mnavType.policySize}px;\n--mnav-kicker-size: ${mnavType.kickerSize}px;\n--mnav-link-pad: ${mnavType.linkPad}px;\n--mnav-list-gap: ${mnavType.listGap}px;`}
                </code>
              </div>
            )}

            {panelMode === "pawMenu" && (
              <div className="lp-ce-grp">
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 8,
                    marginBottom: 12,
                  }}
                >
                  <h4 style={{ margin: 0 }}>Synced &equiv; / &times; Icon</h4>
                  <button
                    type="button"
                    onClick={() => {
                      const btn = document.querySelector<HTMLButtonElement>(".hm-paw-trigger");
                      btn?.click();
                    }}
                    style={{
                      padding: "6px 12px",
                      background: "#B8924A",
                      color: "#1F2321",
                      border: 0,
                      fontFamily: "var(--display)",
                      fontSize: "0.78rem",
                      fontWeight: 900,
                      letterSpacing: "0.06em",
                      textTransform: "uppercase",
                      cursor: "pointer",
                    }}
                  >
                    Toggle &equiv; / &times;
                  </button>
                </div>

                <div className="lp-ce-sliders">
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-burger-x">Icon X Offset (Shared &equiv; &amp; &times;)</label>
                      <output>{pawLayout.burgerX ?? 8}px</output>
                    </div>
                    <input
                      id="lp-pm-burger-x"
                      type="range"
                      min={-40}
                      max={40}
                      value={pawLayout.burgerX ?? 8}
                      onChange={(e) => updatePawLayout("burgerX", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-burger-y">Icon Y Offset (Shared &equiv; &amp; &times;)</label>
                      <output>{pawLayout.burgerY ?? 17}px</output>
                    </div>
                    <input
                      id="lp-pm-burger-y"
                      type="range"
                      min={-40}
                      max={50}
                      value={pawLayout.burgerY ?? 17}
                      onChange={(e) => updatePawLayout("burgerY", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-burger-rot">Hamburger (&equiv;) Rotation</label>
                      <output>{pawLayout.burgerRot ?? pawLayout.rot}&deg;</output>
                    </div>
                    <input
                      id="lp-pm-burger-rot"
                      type="range"
                      min={-180}
                      max={180}
                      value={pawLayout.burgerRot ?? pawLayout.rot}
                      onChange={(e) => updatePawLayout("burgerRot", Number(e.target.value))}
                    />
                    <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                      <button
                        type="button"
                        onClick={() => updatePawLayout("burgerRot", pawLayout.rot)}
                        style={{
                          flex: 1,
                          padding: "5px 8px",
                          background: "#1F2321",
                          color: "#EDE4D6",
                          border: "1px solid #343935",
                          fontFamily: "var(--display)",
                          fontSize: "0.72rem",
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        Match Paw ({pawLayout.rot}&deg;)
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePawLayout("burgerRot", 0)}
                        style={{
                          flex: 1,
                          padding: "5px 8px",
                          background: "#1F2321",
                          color: "#EDE4D6",
                          border: "1px solid #343935",
                          fontFamily: "var(--display)",
                          fontSize: "0.72rem",
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        Level (0&deg;)
                      </button>
                    </div>
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-x-rot">Close (&times;) Rotation</label>
                      <output>{pawLayout.xRot ?? 0}&deg;</output>
                    </div>
                    <input
                      id="lp-pm-x-rot"
                      type="range"
                      min={-90}
                      max={90}
                      value={pawLayout.xRot ?? 0}
                      onChange={(e) => updatePawLayout("xRot", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-burger-scale">Icon Scale (&equiv; &amp; &times;)</label>
                      <output>{pawLayout.burgerScale ?? 100}%</output>
                    </div>
                    <input
                      id="lp-pm-burger-scale"
                      type="range"
                      min={60}
                      max={180}
                      value={pawLayout.burgerScale ?? 100}
                      onChange={(e) => updatePawLayout("burgerScale", Number(e.target.value))}
                    />
                  </div>
                </div>

                <h4 style={{ marginTop: 18 }}>Paw Button Position, Size &amp; Rotation</h4>
                <div className="lp-ce-sliders">
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-top">Top Offset</label>
                      <output>{pawLayout.top}px</output>
                    </div>
                    <input
                      id="lp-pm-top"
                      type="range"
                      min={-60}
                      max={200}
                      value={pawLayout.top}
                      onChange={(e) => updatePawLayout("top", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-right">Right Offset</label>
                      <output>{pawLayout.right}px</output>
                    </div>
                    <input
                      id="lp-pm-right"
                      type="range"
                      min={-60}
                      max={200}
                      value={pawLayout.right}
                      onChange={(e) => updatePawLayout("right", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-size">Paw Size</label>
                      <output>{pawLayout.size}px</output>
                    </div>
                    <input
                      id="lp-pm-size"
                      type="range"
                      min={48}
                      max={180}
                      value={pawLayout.size}
                      onChange={(e) => updatePawLayout("size", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-rot">Paw Rotation</label>
                      <output>{pawLayout.rot}&deg;</output>
                    </div>
                    <input
                      id="lp-pm-rot"
                      type="range"
                      min={-180}
                      max={180}
                      value={pawLayout.rot}
                      onChange={(e) => updatePawLayout("rot", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-opacity">Closed Paw Opacity</label>
                      <output>{pawLayout.opacity ?? 100}%</output>
                    </div>
                    <input
                      id="lp-pm-opacity"
                      type="range"
                      min={10}
                      max={100}
                      value={pawLayout.opacity ?? 100}
                      onChange={(e) => updatePawLayout("opacity", Number(e.target.value))}
                    />
                  </div>
                </div>

                <h4 style={{ marginTop: 18 }}>Open State (Gray Paw Behind &times;)</h4>
                <div className="lp-ce-sliders">
                  <div
                    className={`lp-ce-item${activeVar === "--paw-open-color" ? " is-selected" : ""}`}
                    onClick={() => setActiveVar("--paw-open-color")}
                  >
                    <div className="lp-ce-row">
                      <label htmlFor="lp-pm-open-color">Open Paw Color</label>
                      <input
                        id="lp-pm-open-color"
                        type="color"
                        value={pawOpenHex}
                        onFocus={() => setActiveVar("--paw-open-color")}
                        onChange={(e) => updateVar("--paw-open-color", e.target.value)}
                      />
                      <input
                        type="text"
                        value={textDrafts["--paw-open-color"] ?? pawOpenHex}
                        aria-label="Open paw color hex"
                        onFocus={() => setActiveVar("--paw-open-color")}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setTextDrafts((d) => ({ ...d, "--paw-open-color": raw }));
                          const hex = normalizeHex(raw);
                          if (hex) updateVar("--paw-open-color", hex);
                        }}
                        onBlur={() =>
                          setTextDrafts((d) => ({ ...d, "--paw-open-color": pawOpenHex }))
                        }
                      />
                    </div>
                    <div className="lp-ce-mini-sws" aria-label="Quick open paw gray colors">
                      {[
                        { name: "Warm Charcoal Gray", hex: "#5C635F" },
                        { name: "Slate Gray", hex: "#767D79" },
                        { name: "Soft Ash", hex: "#9A9F9C" },
                        { name: "Deep Slate", hex: "#3D4440" },
                        { name: "Warm Stone", hex: "#B9B0A2" },
                        { name: "Antique Gold", hex: "#B8924A" },
                      ].map((sw) => (
                        <button
                          key={sw.hex}
                          type="button"
                          className={`lp-ce-mini-dot${pawOpenHex === sw.hex ? " is-active" : ""}`}
                          style={{ background: sw.hex }}
                          title={`${sw.name} (${sw.hex})`}
                          onClick={(e) => {
                            e.stopPropagation();
                            updateVar("--paw-open-color", sw.hex);
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-pm-open-opacity">Open Paw Opacity</label>
                      <output>{pawLayout.openOpacity ?? 35}%</output>
                    </div>
                    <input
                      id="lp-pm-open-opacity"
                      type="range"
                      min={0}
                      max={100}
                      value={pawLayout.openOpacity ?? 35}
                      onChange={(e) => updatePawLayout("openOpacity", Number(e.target.value))}
                    />
                  </div>

                  <div
                    className={`lp-ce-item${activeVar === "--paw-open-ink" ? " is-selected" : ""}`}
                    onClick={() => setActiveVar("--paw-open-ink")}
                  >
                    <div className="lp-ce-row">
                      <label htmlFor="lp-pm-open-ink">Close (&times;) Lines Color</label>
                      <input
                        id="lp-pm-open-ink"
                        type="color"
                        value={pawOpenInkHex}
                        onFocus={() => setActiveVar("--paw-open-ink")}
                        onChange={(e) => updateVar("--paw-open-ink", e.target.value)}
                      />
                      <input
                        type="text"
                        value={textDrafts["--paw-open-ink"] ?? pawOpenInkHex}
                        aria-label="Close X lines color hex"
                        onFocus={() => setActiveVar("--paw-open-ink")}
                        onChange={(e) => {
                          const raw = e.target.value;
                          setTextDrafts((d) => ({ ...d, "--paw-open-ink": raw }));
                          const hex = normalizeHex(raw);
                          if (hex) updateVar("--paw-open-ink", hex);
                        }}
                        onBlur={() =>
                          setTextDrafts((d) => ({ ...d, "--paw-open-ink": pawOpenInkHex }))
                        }
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {panelMode === "colors" && (
              <div className="lp-ce-grp">
                <h4>Global Eyebrow Script — Size, Rotation &amp; Position</h4>
                <div className="lp-ce-sliders">
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-eb-size">Font Size</label>
                      <output>{eyebrowStyle.size}px</output>
                    </div>
                    <input
                      id="lp-eb-size"
                      type="range"
                      min={10}
                      max={48}
                      step={1}
                      value={eyebrowStyle.size}
                      onChange={(e) => updateEyebrowStyle("size", Number(e.target.value))}
                    />
                  </div>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-eb-rot">Rotation</label>
                      <output>{eyebrowStyle.rot}&deg;</output>
                    </div>
                    <input
                      id="lp-eb-rot"
                      type="range"
                      min={-25}
                      max={25}
                      step={0.2}
                      value={eyebrowStyle.rot}
                      onChange={(e) => updateEyebrowStyle("rot", Number(e.target.value))}
                    />
                  </div>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-eb-x">Horizontal Position (X)</label>
                      <output>{eyebrowStyle.x}px</output>
                    </div>
                    <input
                      id="lp-eb-x"
                      type="range"
                      min={-120}
                      max={200}
                      step={1}
                      value={eyebrowStyle.x}
                      onChange={(e) => updateEyebrowStyle("x", Number(e.target.value))}
                    />
                  </div>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-eb-y">Vertical Position (Y)</label>
                      <output>{eyebrowStyle.y}px</output>
                    </div>
                    <input
                      id="lp-eb-y"
                      type="range"
                      min={-60}
                      max={60}
                      step={1}
                      value={eyebrowStyle.y}
                      onChange={(e) => updateEyebrowStyle("y", Number(e.target.value))}
                    />
                  </div>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-eb-mb">Bottom Spacing</label>
                      <output>{eyebrowStyle.mb}px</output>
                    </div>
                    <input
                      id="lp-eb-mb"
                      type="range"
                      min={-16}
                      max={48}
                      step={1}
                      value={eyebrowStyle.mb}
                      onChange={(e) => updateEyebrowStyle("mb", Number(e.target.value))}
                    />
                  </div>
                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-eb-ls">Letter Spacing</label>
                      <output>{(eyebrowStyle.ls / 100).toFixed(2)}em</output>
                    </div>
                    <input
                      id="lp-eb-ls"
                      type="range"
                      min={-4}
                      max={30}
                      step={1}
                      value={eyebrowStyle.ls}
                      onChange={(e) => updateEyebrowStyle("ls", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            )}

            {(panelMode === "colors" || panelMode === "paws") && (
              <>
            {panelMode === "colors" && (
                  <div className="lp-ce-grp">
                    <h4>Quick Presets (Click to Preview Full Site)</h4>
                    <div className="lp-ce-presets">
                      {Object.keys(PRESETS).map((name) => (
                        <button
                          key={name}
                          type="button"
                          className="lp-ce-pre"
                          onClick={() => applyPreset(name)}
                        >
                          {name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="lp-ce-grp">
                  <h4>Card Corner Paws — Color, Opacity, Size &amp; Position</h4>
                  <div className="lp-ce-sliders">
                    <label className="lp-ce-toggle">
                      <span>Show Card Corner Paws</span>
                      <input
                        type="checkbox"
                        checked={cardPaws.visible}
                        onChange={(e) => updateCardPaws("visible", e.target.checked)}
                      />
                    </label>

                    <div
                      className={`lp-ce-item${activeVar === "--card-paws-color" ? " is-selected" : ""}`}
                      onClick={() => setActiveVar("--card-paws-color")}
                    >
                      <div className="lp-ce-row">
                        <label htmlFor="lp-card-paws-color">Card Paws Color</label>
                        <input
                          id="lp-card-paws-color"
                          type="color"
                          value={cardPawsHex}
                          onFocus={() => setActiveVar("--card-paws-color")}
                          onChange={(e) => updateVar("--card-paws-color", e.target.value)}
                        />
                        <input
                          type="text"
                          value={textDrafts["--card-paws-color"] ?? cardPawsHex}
                          aria-label="Card corner paws color hex"
                          onFocus={() => setActiveVar("--card-paws-color")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setTextDrafts((d) => ({ ...d, "--card-paws-color": raw }));
                            const hex = normalizeHex(raw);
                            if (hex) updateVar("--card-paws-color", hex);
                          }}
                          onBlur={() =>
                            setTextDrafts((d) => ({ ...d, "--card-paws-color": cardPawsHex }))
                          }
                        />
                      </div>
                      <div className="lp-ce-mini-sws" aria-label="Quick card paws colors">
                        {PAW_QUICK_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            className={`lp-ce-mini-dot${cardPawsHex === sw.hex ? " is-active" : ""}`}
                            style={{ background: sw.hex }}
                            title={`${sw.name} (${sw.hex})`}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateVar("--card-paws-color", sw.hex);
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-opacity">Opacity</label>
                        <output>{cardPaws.opacity}%</output>
                      </div>
                      <input
                        id="lp-cp-opacity"
                        type="range"
                        min={0}
                        max={100}
                        value={cardPaws.opacity}
                        onChange={(e) => updateCardPaws("opacity", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-tile">Paw Print Scale</label>
                        <output>{cardPaws.tile}px</output>
                      </div>
                      <input
                        id="lp-cp-tile"
                        type="range"
                        min={140}
                        max={900}
                        step={10}
                        value={cardPaws.tile}
                        onChange={(e) => updateCardPaws("tile", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-width">Area Width</label>
                        <output>{cardPaws.width}px</output>
                      </div>
                      <input
                        id="lp-cp-width"
                        type="range"
                        min={100}
                        max={760}
                        step={10}
                        value={cardPaws.width}
                        onChange={(e) => updateCardPaws("width", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-height">Area Height</label>
                        <output>{cardPaws.height}px</output>
                      </div>
                      <input
                        id="lp-cp-height"
                        type="range"
                        min={80}
                        max={520}
                        step={10}
                        value={cardPaws.height}
                        onChange={(e) => updateCardPaws("height", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-top">Top Offset</label>
                        <output>{cardPaws.top}px</output>
                      </div>
                      <input
                        id="lp-cp-top"
                        type="range"
                        min={-140}
                        max={200}
                        value={cardPaws.top}
                        onChange={(e) => updateCardPaws("top", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-right">Right Offset</label>
                        <output>{cardPaws.right}px</output>
                      </div>
                      <input
                        id="lp-cp-right"
                        type="range"
                        min={-140}
                        max={260}
                        value={cardPaws.right}
                        onChange={(e) => updateCardPaws("right", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-rot">Rotation</label>
                        <output>{cardPaws.rot}&deg;</output>
                      </div>
                      <input
                        id="lp-cp-rot"
                        type="range"
                        min={-180}
                        max={180}
                        value={cardPaws.rot}
                        onChange={(e) => updateCardPaws("rot", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-cp-fade">Edge Fade (100% = Sharp)</label>
                        <output>{cardPaws.fade}%</output>
                      </div>
                      <input
                        id="lp-cp-fade"
                        type="range"
                        min={0}
                        max={100}
                        value={cardPaws.fade}
                        onChange={(e) => updateCardPaws("fade", Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                <div className="lp-ce-grp">
                  <h4>Nav Drawer — Background &amp; Text Color</h4>
                  <div className="lp-ce-sliders">
                    <div
                      className={`lp-ce-item${activeVar === "--nav-bg" ? " is-selected" : ""}`}
                      onClick={() => setActiveVar("--nav-bg")}
                    >
                      <div className="lp-ce-row">
                        <label htmlFor="lp-nav-bg">Nav Drawer Background</label>
                        <input
                          id="lp-nav-bg"
                          type="color"
                          value={navBgHex}
                          onFocus={() => setActiveVar("--nav-bg")}
                          onChange={(e) => updateVar("--nav-bg", e.target.value)}
                        />
                        <input
                          type="text"
                          value={textDrafts["--nav-bg"] ?? navBgHex}
                          aria-label="Nav drawer background hex"
                          onFocus={() => setActiveVar("--nav-bg")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setTextDrafts((d) => ({ ...d, "--nav-bg": raw }));
                            const hex = normalizeHex(raw);
                            if (hex) updateVar("--nav-bg", hex);
                          }}
                          onBlur={() =>
                            setTextDrafts((d) => ({ ...d, "--nav-bg": navBgHex }))
                          }
                        />
                      </div>
                      <div className="lp-ce-mini-sws" aria-label="Quick nav drawer backgrounds">
                        {PAW_QUICK_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            className={`lp-ce-mini-dot${navBgHex === sw.hex ? " is-active" : ""}`}
                            style={{ background: sw.hex }}
                            title={`${sw.name} (${sw.hex})`}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateVar("--nav-bg", sw.hex);
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div
                      className={`lp-ce-item${activeVar === "--nav-ink" ? " is-selected" : ""}`}
                      onClick={() => setActiveVar("--nav-ink")}
                    >
                      <div className="lp-ce-row">
                        <label htmlFor="lp-nav-ink">Nav Drawer Text &amp; &times;</label>
                        <input
                          id="lp-nav-ink"
                          type="color"
                          value={navInkHex}
                          onFocus={() => setActiveVar("--nav-ink")}
                          onChange={(e) => updateVar("--nav-ink", e.target.value)}
                        />
                        <input
                          type="text"
                          value={textDrafts["--nav-ink"] ?? navInkHex}
                          aria-label="Nav drawer text hex"
                          onFocus={() => setActiveVar("--nav-ink")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setTextDrafts((d) => ({ ...d, "--nav-ink": raw }));
                            const hex = normalizeHex(raw);
                            if (hex) updateVar("--nav-ink", hex);
                          }}
                          onBlur={() =>
                            setTextDrafts((d) => ({ ...d, "--nav-ink": navInkHex }))
                          }
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lp-ce-grp">
                  <h4>Choose Paw Shape (12 Options — Live Preview)</h4>
                  <div className="lp-paw-shape-grid">
                    {PAW_SHAPES.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        className={`lp-paw-shape-card${pawShape === s.id ? " is-active" : ""}`}
                        onClick={() => {
                          setPawShape(s.id);
                          savePawShapeId(s.id);
                        }}
                      >
                        <PawShapeSvg
                          shapeId={s.id}
                          fill={pawBtnHex}
                          ink={pawInkHex}
                          className="lp-paw-shape-thumb"
                        />
                        <span>{s.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="lp-ce-grp">
                  <h4>Background Paws — Color, Opacity, Size &amp; Location</h4>
                  <div className="lp-ce-sliders">
                    <label className="lp-ce-toggle">
                      <span>Show Background Paws</span>
                      <input
                        type="checkbox"
                        checked={bgPaws.visible}
                        onChange={(e) => updateBgPaws("visible", e.target.checked)}
                      />
                    </label>

                    <div
                      className={`lp-ce-item${activeVar === "--paws-color" ? " is-selected" : ""}`}
                      onClick={() => setActiveVar("--paws-color")}
                    >
                      <div className="lp-ce-row">
                        <label htmlFor="lp-bg-paws-color">Paw Pattern Color</label>
                        <input
                          id="lp-bg-paws-color"
                          type="color"
                          value={pawsHex}
                          onFocus={() => setActiveVar("--paws-color")}
                          onChange={(e) => updateVar("--paws-color", e.target.value)}
                        />
                        <input
                          type="text"
                          value={textDrafts["--paws-color"] ?? pawsHex}
                          aria-label="Paw pattern color hex"
                          onFocus={() => setActiveVar("--paws-color")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setTextDrafts((d) => ({ ...d, "--paws-color": raw }));
                            const hex = normalizeHex(raw);
                            if (hex) updateVar("--paws-color", hex);
                          }}
                          onBlur={() =>
                            setTextDrafts((d) => ({ ...d, "--paws-color": pawsHex }))
                          }
                        />
                      </div>
                      <div className="lp-ce-mini-sws" aria-label="Quick paw pattern colors">
                        {PAW_QUICK_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            className={`lp-ce-mini-dot${pawsHex === sw.hex ? " is-active" : ""}`}
                            style={{ background: sw.hex }}
                            title={`${sw.name} (${sw.hex})`}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateVar("--paws-color", sw.hex);
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-opacity">Paw Pattern Opacity</label>
                        <output>{bgPaws.opacity}%</output>
                      </div>
                      <input
                        id="lp-paws-opacity"
                        type="range"
                        min={0}
                        max={100}
                        value={bgPaws.opacity}
                        onChange={(e) => updateBgPaws("opacity", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-tile">Paw Print Scale</label>
                        <output>{bgPaws.tile}px</output>
                      </div>
                      <input
                        id="lp-paws-tile"
                        type="range"
                        min={200}
                        max={1600}
                        step={10}
                        value={bgPaws.tile}
                        onChange={(e) => updateBgPaws("tile", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-width">Area Width</label>
                        <output>{bgPaws.width}px</output>
                      </div>
                      <input
                        id="lp-paws-width"
                        type="range"
                        min={200}
                        max={1800}
                        step={10}
                        value={bgPaws.width}
                        onChange={(e) => updateBgPaws("width", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-height">Area Height</label>
                        <output>{bgPaws.height}px</output>
                      </div>
                      <input
                        id="lp-paws-height"
                        type="range"
                        min={150}
                        max={1400}
                        step={10}
                        value={bgPaws.height}
                        onChange={(e) => updateBgPaws("height", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-top">Top Offset</label>
                        <output>{bgPaws.top}px</output>
                      </div>
                      <input
                        id="lp-paws-top"
                        type="range"
                        min={-300}
                        max={500}
                        value={bgPaws.top}
                        onChange={(e) => updateBgPaws("top", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-right">Left Offset</label>
                        <output>{bgPaws.right}px</output>
                      </div>
                      <input
                        id="lp-paws-right"
                        type="range"
                        min={-300}
                        max={700}
                        value={bgPaws.right}
                        onChange={(e) => updateBgPaws("right", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-rot">Rotation</label>
                        <output>{bgPaws.rot}&deg;</output>
                      </div>
                      <input
                        id="lp-paws-rot"
                        type="range"
                        min={-180}
                        max={180}
                        value={bgPaws.rot}
                        onChange={(e) => updateBgPaws("rot", Number(e.target.value))}
                      />
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paws-fade">Edge Fade (100% = Sharp)</label>
                        <output>{bgPaws.fade}%</output>
                      </div>
                      <input
                        id="lp-paws-fade"
                        type="range"
                        min={0}
                        max={100}
                        value={bgPaws.fade}
                        onChange={(e) => updateBgPaws("fade", Number(e.target.value))}
                      />
                    </div>

                    <label className="lp-ce-toggle">
                      <span>Repeat Tile Pattern</span>
                      <input
                        type="checkbox"
                        checked={bgPaws.repeat}
                        onChange={(e) => updateBgPaws("repeat", e.target.checked)}
                      />
                    </label>
                  </div>
                </div>

                <div className="lp-ce-grp">
                  <h4>Dog Paw Nav — Color, Opacity, Size &amp; Location</h4>
                  <div className="lp-ce-sliders">
                    <div
                      className={`lp-ce-item${activeVar === "--paw-btn-color" ? " is-selected" : ""}`}
                      onClick={() => setActiveVar("--paw-btn-color")}
                    >
                      <div className="lp-ce-row">
                        <label htmlFor="lp-paw-btn-color">Paw Button Color</label>
                        <input
                          id="lp-paw-btn-color"
                          type="color"
                          value={pawBtnHex}
                          onFocus={() => setActiveVar("--paw-btn-color")}
                          onChange={(e) => updateVar("--paw-btn-color", e.target.value)}
                        />
                        <input
                          type="text"
                          value={textDrafts["--paw-btn-color"] ?? pawBtnHex}
                          aria-label="Dog paw button color hex"
                          onFocus={() => setActiveVar("--paw-btn-color")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setTextDrafts((d) => ({ ...d, "--paw-btn-color": raw }));
                            const hex = normalizeHex(raw);
                            if (hex) updateVar("--paw-btn-color", hex);
                          }}
                          onBlur={() =>
                            setTextDrafts((d) => ({ ...d, "--paw-btn-color": pawBtnHex }))
                          }
                        />
                      </div>
                      <div className="lp-ce-mini-sws" aria-label="Quick dog paw button colors">
                        {PAW_QUICK_SWATCHES.map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            className={`lp-ce-mini-dot${pawBtnHex === sw.hex ? " is-active" : ""}`}
                            style={{ background: sw.hex }}
                            title={`${sw.name} (${sw.hex})`}
                            onClick={(e) => {
                              e.stopPropagation();
                              updateVar("--paw-btn-color", sw.hex);
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div
                      className={`lp-ce-item${activeVar === "--paw-btn-ink" ? " is-selected" : ""}`}
                      onClick={() => setActiveVar("--paw-btn-ink")}
                    >
                      <div className="lp-ce-row">
                        <label htmlFor="lp-paw-btn-ink">Menu Lines (&equiv;) Color</label>
                        <input
                          id="lp-paw-btn-ink"
                          type="color"
                          value={pawInkHex}
                          onFocus={() => setActiveVar("--paw-btn-ink")}
                          onChange={(e) => updateVar("--paw-btn-ink", e.target.value)}
                        />
                        <input
                          type="text"
                          value={textDrafts["--paw-btn-ink"] ?? pawInkHex}
                          aria-label="Dog paw menu lines color hex"
                          onFocus={() => setActiveVar("--paw-btn-ink")}
                          onChange={(e) => {
                            const raw = e.target.value;
                            setTextDrafts((d) => ({ ...d, "--paw-btn-ink": raw }));
                            const hex = normalizeHex(raw);
                            if (hex) updateVar("--paw-btn-ink", hex);
                          }}
                          onBlur={() =>
                            setTextDrafts((d) => ({ ...d, "--paw-btn-ink": pawInkHex }))
                          }
                        />
                      </div>
                    </div>

                    <div className="lp-ce-slider">
                      <div className="lp-ce-slider-top">
                        <label htmlFor="lp-paw-btn-opacity">Paw Button Opacity</label>
                    <output>{pawLayout.opacity ?? 100}%</output>
                  </div>
                  <input
                    id="lp-paw-btn-opacity"
                    type="range"
                    min={10}
                    max={100}
                    value={pawLayout.opacity ?? 100}
                    onChange={(e) => updatePawLayout("opacity", Number(e.target.value))}
                  />
                </div>
                <div className="lp-ce-slider">
                  <div className="lp-ce-slider-top">
                    <label htmlFor="lp-paw-top">Top Offset</label>
                    <output>{pawLayout.top}px</output>
                  </div>
                  <input
                    id="lp-paw-top"
                    type="range"
                    min={-60}
                    max={400}
                    value={pawLayout.top}
                    onChange={(e) => updatePawLayout("top", Number(e.target.value))}
                  />
                </div>
                <div className="lp-ce-slider">
                  <div className="lp-ce-slider-top">
                    <label htmlFor="lp-paw-right">Right Offset</label>
                    <output>{pawLayout.right}px</output>
                  </div>
                  <input
                    id="lp-paw-right"
                    type="range"
                    min={-60}
                    max={400}
                    value={pawLayout.right}
                    onChange={(e) => updatePawLayout("right", Number(e.target.value))}
                  />
                </div>
                <div className="lp-ce-slider">
                  <div className="lp-ce-slider-top">
                    <label htmlFor="lp-paw-size">Paw Size</label>
                    <output>{pawLayout.size}px</output>
                  </div>
                  <input
                    id="lp-paw-size"
                    type="range"
                    min={48}
                    max={260}
                    value={pawLayout.size}
                    onChange={(e) => updatePawLayout("size", Number(e.target.value))}
                  />
                </div>
                <div className="lp-ce-slider">
                  <div className="lp-ce-slider-top">
                    <label htmlFor="lp-paw-rot">Paw Rotation</label>
                    <output>{pawLayout.rot}&deg;</output>
                  </div>
                  <input
                    id="lp-paw-rot"
                    type="range"
                    min={-180}
                    max={180}
                    value={pawLayout.rot}
                    onChange={(e) => updatePawLayout("rot", Number(e.target.value))}
                  />
                </div>

                <div
                  style={{
                    marginTop: 14,
                    paddingTop: 12,
                    borderTop: "1px solid #343935",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 10,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "var(--display)",
                        fontSize: "0.78rem",
                        fontWeight: 900,
                        letterSpacing: "0.1em",
                        textTransform: "uppercase",
                        color: "#B8924A",
                      }}
                    >
                      Synced &equiv; / &times; Icon Position &amp; Angle
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const btn = document.querySelector<HTMLButtonElement>(".hm-paw-trigger");
                        btn?.click();
                      }}
                      style={{
                        padding: "4px 9px",
                        background: "#B8924A",
                        color: "#1F2321",
                        border: 0,
                        fontFamily: "var(--display)",
                        fontSize: "0.72rem",
                        fontWeight: 900,
                        letterSpacing: "0.06em",
                        textTransform: "uppercase",
                        cursor: "pointer",
                      }}
                    >
                      Toggle &equiv; / &times;
                    </button>
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-paw-burger-x">Icon X Offset (Shared &equiv; &amp; &times;)</label>
                      <output>{pawLayout.burgerX ?? 10}px</output>
                    </div>
                    <input
                      id="lp-paw-burger-x"
                      type="range"
                      min={-40}
                      max={40}
                      value={pawLayout.burgerX ?? 10}
                      onChange={(e) => updatePawLayout("burgerX", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-paw-burger-y">Icon Y Offset (Shared &equiv; &amp; &times;)</label>
                      <output>{pawLayout.burgerY ?? 22}px</output>
                    </div>
                    <input
                      id="lp-paw-burger-y"
                      type="range"
                      min={-40}
                      max={50}
                      value={pawLayout.burgerY ?? 22}
                      onChange={(e) => updatePawLayout("burgerY", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-paw-burger-rot">Hamburger (&equiv;) Rotation</label>
                      <output>{pawLayout.burgerRot ?? pawLayout.rot}&deg;</output>
                    </div>
                    <input
                      id="lp-paw-burger-rot"
                      type="range"
                      min={-180}
                      max={180}
                      value={pawLayout.burgerRot ?? pawLayout.rot}
                      onChange={(e) => updatePawLayout("burgerRot", Number(e.target.value))}
                    />
                    <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                      <button
                        type="button"
                        onClick={() => updatePawLayout("burgerRot", pawLayout.rot)}
                        style={{
                          flex: 1,
                          padding: "4px 6px",
                          background: "#1F2321",
                          color: "#EDE4D6",
                          border: "1px solid #343935",
                          fontFamily: "var(--display)",
                          fontSize: "0.7rem",
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        Match Paw ({pawLayout.rot}&deg;)
                      </button>
                      <button
                        type="button"
                        onClick={() => updatePawLayout("burgerRot", 0)}
                        style={{
                          flex: 1,
                          padding: "4px 6px",
                          background: "#1F2321",
                          color: "#EDE4D6",
                          border: "1px solid #343935",
                          fontFamily: "var(--display)",
                          fontSize: "0.7rem",
                          fontWeight: 800,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          cursor: "pointer",
                        }}
                      >
                        Level (0&deg;)
                      </button>
                    </div>
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-paw-x-rot">Close (&times;) Rotation</label>
                      <output>{pawLayout.xRot ?? 0}&deg;</output>
                    </div>
                    <input
                      id="lp-paw-x-rot"
                      type="range"
                      min={-90}
                      max={90}
                      value={pawLayout.xRot ?? 0}
                      onChange={(e) => updatePawLayout("xRot", Number(e.target.value))}
                    />
                  </div>

                  <div className="lp-ce-slider">
                    <div className="lp-ce-slider-top">
                      <label htmlFor="lp-paw-burger-scale">Icon Scale (&equiv; &amp; &times;)</label>
                      <output>{pawLayout.burgerScale ?? 100}%</output>
                    </div>
                    <input
                      id="lp-paw-burger-scale"
                      type="range"
                      min={60}
                      max={180}
                      value={pawLayout.burgerScale ?? 100}
                      onChange={(e) => updatePawLayout("burgerScale", Number(e.target.value))}
                    />
                  </div>
                </div>
              </div>
            </div>

            {panelMode === "colors" && (
            <>
            <div className="lp-ce-grp">
              <h4>Page Navigation FX</h4>
              <label className="lp-ce-toggle">
                <span>Page Transitions (Gooey / Paw)</span>
                <input
                  type="checkbox"
                  checked={pawEnabled}
                  onChange={(e) => setPawEnabled(e.target.checked)}
                />
              </label>
            </div>

            {GROUPS.map((g) => (
              <div key={g.title} className="lp-ce-grp">
                <h4>{g.title}</h4>
                <div className="lp-ce-list">
                  {g.items.map(([varName, labelText]) => {
                    const id = `lp-ce-${varName.slice(2)}`;
                    const val = (normalizeHex(colors[varName]) || DEFAULTS[varName]).toUpperCase();
                    const isFocused = activeVar === varName;
                    return (
                      <div
                        key={varName}
                        className={`lp-ce-item${isFocused ? " is-selected" : ""}`}
                        onClick={() => setActiveVar(varName)}
                      >
                        <div className="lp-ce-row">
                          <label htmlFor={id}>{labelText}</label>
                          <input
                            id={id}
                            type="color"
                            value={val}
                            onFocus={() => setActiveVar(varName)}
                            onChange={(e) => updateVar(varName, e.target.value)}
                          />
                          <input
                            type="text"
                            value={textDrafts[varName] ?? val}
                            aria-label={`${labelText} hex value`}
                            onFocus={() => setActiveVar(varName)}
                            onChange={(e) => {
                              const raw = e.target.value;
                              setTextDrafts((d) => ({ ...d, [varName]: raw }));
                              const hex = normalizeHex(raw);
                              if (hex) updateVar(varName, hex);
                            }}
                            onBlur={() =>
                              setTextDrafts((d) => ({ ...d, [varName]: val }))
                            }
                          />
                        </div>
                        {isFocused && (
                          <div className="lp-ce-mini-sws" aria-label={`Pick a color for ${labelText}`}>
                            {visibleSwatches.map((sw) => (
                              <button
                                key={sw.hex}
                                type="button"
                                className={`lp-ce-mini-dot${val === sw.hex ? " is-active" : ""}`}
                                style={{ background: sw.hex }}
                                title={`${sw.name} (${sw.hex})`}
                                aria-label={`Set ${labelText} to ${sw.name} ${sw.hex}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateVar(varName, sw.hex);
                                }}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            </>
            )}
            </>
            )}
          </div>

          <div className="lp-ce-foot">
            <button type="button" className="lp-ce-btn lp-ce-copy" onClick={handleCopy}>
              {copied ? "Copied!" : "Copy CSS"}
            </button>
            <button type="button" className="lp-ce-btn lp-ce-reset" onClick={handleReset}>
              Reset
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
