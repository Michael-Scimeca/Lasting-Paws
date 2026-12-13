"use client";

import { useEffect, useState } from "react";
import { WoodTagMark, WoodTagStyle } from "./WoodTagMark";
import {
  CUSTOM_LOGO_EVENT,
  CustomBrandLogoConfig,
  DEFAULT_CUSTOM_LOGO_CONFIG,
  loadCustomLogoConfig,
} from "@/lib/brandLogoConfig";

export type LogoVariantId =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 61
  | 62
  | 63
  | 64
  | 65
  | 66
  | 67
  | 68
  | 69
  | 70
  | 71
  | 72
  | 99;

export interface LogoVariantMeta {
  id: LogoVariantId;
  name: string;
  vibe: string;
}

export const WOOD_TAG_LIVE_VARIANTS: LogoVariantMeta[] = [
  { id: 61, name: "61 · Classic Horizontal Woodgrain Tag", vibe: "Faithful live SVG of #33 — arched gold tag, split ring, horizontal woodgrain & paw" },
  { id: 62, name: "62 · Vertical Cathedral Woodgrain Tag", vibe: "Flowing vertical cathedral woodgrain & oval knots curving around the paw cutout" },
  { id: 63, name: "63 · Bold Woodblock Swirl Tag", vibe: "High-contrast chunky wood-knot swirls built to stay razor-sharp at navbar & favicon size" },
  { id: 64, name: "64 · Live-Edge Bark Collar Tag", vibe: "Hand-hewn undulating live-edge silhouette with fine horizontal grain & split ring" },
  { id: 65, name: "65 · Engraved-Border Woodgrain Tag", vibe: "Arched woodgrain collar tag with a crisp carved inner groove border & paw cutout" },
  { id: 66, name: "66 · Two-Tone Birch & Walnut Tag", vibe: "Alternating gold & cream wood-swirl inlay layers inside the hanging collar tag" },
  { id: 67, name: "67 · Tilted Swing Woodgrain Tag", vibe: "Horizontal woodgrain tag hanging at a gentle -10° swing from its top split ring" },
  { id: 68, name: "68 · Tree-Ring Slice Collar Tag", vibe: "Round cross-section wood slice tag with concentric growth rings & centered paw" },
  { id: 69, name: "69 · Woodgrain Tag + Single-Line", vibe: "Compact woodgrain collar tag beside single-line LASTING PAWS — made for slim navbars" },
  { id: 70, name: "70 · Dark Walnut Inlay Collar Tag", vibe: "Inverted dark charcoal tag outlined in gold with etched gold woodgrain & solid gold paw" },
  { id: 71, name: "71 · Layered Wood-Slab Collar Tag", vibe: "Double-layer woodgrain tag with an offset warm-cream back slab showing real wood depth" },
  { id: 72, name: "72 · Woodgrain Tag + Hand-Engraved", vibe: "Classic woodgrain collar tag beside stacked LASTING PAWS & HAND-ENGRAVED subline" },
];

const WOOD_TAG_STYLE_MAP: Record<number, { style: WoodTagStyle; layout: "stacked" | "single" | "subline" }> = {
  61: { style: "horizontal", layout: "stacked" },
  62: { style: "vertical", layout: "stacked" },
  63: { style: "woodblock", layout: "stacked" },
  64: { style: "liveEdge", layout: "stacked" },
  65: { style: "bordered", layout: "stacked" },
  66: { style: "twoTone", layout: "stacked" },
  67: { style: "tilted", layout: "stacked" },
  68: { style: "treeRing", layout: "stacked" },
  69: { style: "singleLine", layout: "single" },
  70: { style: "darkWalnut", layout: "stacked" },
  71: { style: "layeredSlab", layout: "stacked" },
  72: { style: "subline", layout: "subline" },
};

function isValidLogoVariant(n: number): n is LogoVariantId {
  return (n >= 1 && n <= 12) || (n >= 61 && n <= 72) || n === 99;
}

export function useCustomLogoConfig(): CustomBrandLogoConfig {
  const [cfg, setCfg] = useState<CustomBrandLogoConfig>(DEFAULT_CUSTOM_LOGO_CONFIG);

  useEffect(() => {
    setCfg(loadCustomLogoConfig());
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<CustomBrandLogoConfig>).detail;
      if (detail) setCfg(detail);
    };
    window.addEventListener(CUSTOM_LOGO_EVENT, onChange);
    return () => window.removeEventListener(CUSTOM_LOGO_EVENT, onChange);
  }, []);

  return cfg;
}

export function CustomBrandLogo({
  config,
  scaleMultiplier = 1,
}: {
  config: CustomBrandLogoConfig;
  scaleMultiplier?: number;
}) {
  const s = scaleMultiplier;
  return (
    <span
      className="lp-logo lp-logo-woodtag lp-logo-custom"
      translate="no"
      style={{
        gap: `${Math.round(config.gap * s)}px`,
        alignItems: "center",
      }}
    >
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          transform: `translate(${Math.round(config.iconOffsetX * s)}px, ${Math.round(config.iconOffsetY * s)}px)`,
          flexShrink: 0,
        }}
      >
        <WoodTagMark
          style={config.tagStyle}
          heightPx={Math.round(config.iconHeight * s)}
          tilt={config.iconTilt}
          pawScale={config.pawScale}
          grainWeight={config.grainWeight}
          grainOpacity={config.grainOpacity}
          showRing={config.showRing}
          tagColor={config.tagColor}
          ringColor={config.ringColor}
          pawColor={config.pawColor}
          grainColor={config.grainColor}
          secondaryWoodColor={config.secondaryWoodColor}
        />
      </span>
      {config.layout === "single" ? (
        <span
          className="lp-custom-single"
          style={{
            display: "inline-flex",
            alignItems: "baseline",
            gap: `${Math.round(config.topSize * 0.22 * s)}px`,
            letterSpacing: `${config.letterSpacing}em`,
            lineHeight: config.lineHeight,
            transform: `translateY(${Math.round(config.textOffsetY * s)}px)`,
          }}
        >
          <span
            style={{
              fontSize: `${Math.round(config.topSize * s)}px`,
              color: config.topColor,
              fontWeight: 900,
            }}
          >
            {config.topText}
          </span>
          <span
            style={{
              fontSize: `${Math.round(config.bottomSize * s)}px`,
              color: config.bottomColor,
              fontWeight: 900,
            }}
          >
            {config.bottomText}
          </span>
        </span>
      ) : (
        <span
          className="lp-wt-stack"
          style={{
            lineHeight: config.lineHeight,
            letterSpacing: `${config.letterSpacing}em`,
            transform: `translateY(${Math.round(config.textOffsetY * s)}px)`,
          }}
        >
          <span
            style={{
              fontSize: `${Math.round(config.topSize * s)}px`,
              color: config.topColor,
              fontWeight: 900,
            }}
          >
            {config.topText}
          </span>
          <span
            style={{
              fontSize: `${Math.round(config.bottomSize * s)}px`,
              color: config.bottomColor,
              fontWeight: 900,
            }}
          >
            {config.bottomText}
          </span>
          {config.showSubline && config.sublineText.trim() && (
            <span
              style={{
                marginTop: `${Math.round(4 * s)}px`,
                fontSize: `${Math.round(config.sublineSize * s)}px`,
                color: config.sublineColor,
                fontWeight: 700,
                letterSpacing: "0.24em",
                lineHeight: 1,
              }}
            >
              {config.sublineText}
            </span>
          )}
        </span>
      )}
    </span>
  );
}

export const LOGO_VARIANTS: LogoVariantMeta[] = [
  { id: 1, name: "01 · Gold Stamp + Wordmark", vibe: "Solid antique gold square stamp with charcoal paw beside LASTING PAWS" },
  { id: 2, name: "02 · Framed Icon + Stacked Type", vibe: "Gold-bordered paw badge with LASTING stacked tight over PAWS" },
  { id: 3, name: "03 · Tilted Gold Paw + Wordmark", vibe: "Classic -18° tilted antique gold paw paired cleanly left of LASTING PAWS" },
  { id: 4, name: "04 · Engraved Brass Nameplate", vibe: "Hairline gold plaque frame with a small paw notched into the top edge" },
  { id: 5, name: "05 · Heritage Seal + Divider", vibe: "Double-ring circular gold paw seal, vertical hairline & LASTING PAWS" },
  { id: 6, name: "06 · Gold Diamond Emblem", vibe: "Crisp 45° gold diamond paw emblem beside tracked LASTING PAWS" },
  { id: 7, name: "07 · Stacked Crest + Paw Rule", vibe: "Centered LASTING above a gold paw rule and PAWS below" },
  { id: 8, name: "08 · Solid Gold Split Block", vibe: "Cream LASTING flush against a solid gold PAWS block with tiny paw mark" },
  { id: 9, name: "09 · LP Monogram + Lockup", vibe: "Architectural LP gold monogram tile with vertical divider & stacked title" },
  { id: 10, name: "10 · Twin-Rule Paw Center", vibe: "Top & bottom gold rules framing LASTING [PAW] PAWS in one tight rail" },
  { id: 11, name: "11 · Keepsake Case Mark", vibe: "Minimalist shadow-box frame icon (paw + fur cutouts) beside LASTING PAWS" },
  { id: 12, name: "12 · Hallmark Superscript Paw", vibe: "Minimalist LASTING PAWS with a tiny gold paw stamped at the top-right shoulder" },
];

export const LOGO_STORAGE_KEY = "lp_brand_logo_variant_v3";
export const LOGO_CHANGE_EVENT = "lp-brand-logo-change";
export const DEFAULT_LOGO_VARIANT: LogoVariantId = 99;

export function saveLogoVariant(id: LogoVariantId) {
  try {
    localStorage.setItem(LOGO_STORAGE_KEY, String(id));
  } catch {}
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent<LogoVariantId>(LOGO_CHANGE_EVENT, { detail: id }));
  }
}

export function useSelectedLogoVariant(): LogoVariantId {
  const [variant, setVariant] = useState<LogoVariantId>(DEFAULT_LOGO_VARIANT);

  useEffect(() => {
    try {
      const raw = Number(localStorage.getItem(LOGO_STORAGE_KEY));
      if (isValidLogoVariant(raw)) setVariant(raw);
    } catch {}
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<LogoVariantId>).detail;
      if (isValidLogoVariant(detail)) setVariant(detail);
    };
    window.addEventListener(LOGO_CHANGE_EVENT, onChange);
    return () => window.removeEventListener(LOGO_CHANGE_EVENT, onChange);
  }, []);

  return variant;
}

function PawSvg({ className = "lp-logo-paw-svg" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
      <ellipse cx="15" cy="25" rx="6.2" ry="8.4" transform="rotate(-18 15 25)" />
      <ellipse cx="27" cy="16" rx="6.4" ry="8.8" transform="rotate(-6 27 16)" />
      <ellipse cx="40" cy="16.5" rx="6.4" ry="8.8" transform="rotate(8 40 16.5)" />
      <ellipse cx="50.5" cy="26" rx="6" ry="8.2" transform="rotate(22 50.5 26)" />
      <path d="M32 28.5c-9.5 0-17.2 7.4-17.2 15.6 0 4.8 3.6 8.4 8.3 8.4 3.5 0 5.9-1.7 8.9-1.7s5.4 1.7 8.9 1.7c4.7 0 8.3-3.6 8.3-8.4 0-8.2-7.7-15.6-17.2-15.6z" />
    </svg>
  );
}

export function BrandLogo({
  variant,
  scale = "header",
}: {
  variant: LogoVariantId;
  scale?: "header" | "showcase";
}) {
  const customCfg = useCustomLogoConfig();
  const cls = `lp-logo lp-logo-v${variant}${scale === "showcase" ? " is-showcase" : ""}`;

  if (variant === 99) {
    return (
      <CustomBrandLogo
        config={customCfg}
        scaleMultiplier={scale === "showcase" ? 1.85 : 1}
      />
    );
  }

  const woodCfg = WOOD_TAG_STYLE_MAP[variant];
  if (woodCfg) {
    return (
      <span className={`${cls} lp-logo-woodtag`} translate="no">
        <WoodTagMark style={woodCfg.style} />
        {woodCfg.layout === "single" ? (
          <span className="lp-logo-text lp-wt-single">
            LASTING&nbsp;<em>PAWS</em>
          </span>
        ) : (
          <span className="lp-wt-stack">
            <span className="lp-wt-top">LASTING</span>
            <span className="lp-wt-bot">PAWS</span>
            {woodCfg.layout === "subline" && (
              <span className="lp-wt-sub">HAND-ENGRAVED</span>
            )}
          </span>
        )}
      </span>
    );
  }

  switch (variant) {
    case 1:
      return (
        <span className={cls} translate="no">
          <span className="lp-v1-stamp">
            <PawSvg />
          </span>
          <span className="lp-logo-text">
            LASTING&nbsp;<em>PAWS</em>
          </span>
        </span>
      );

    case 2:
      return (
        <span className={cls} translate="no">
          <span className="lp-v2-box">
            <PawSvg />
          </span>
          <span className="lp-v2-stack">
            <span className="lp-v2-top">LASTING</span>
            <span className="lp-v2-bot">PAWS</span>
          </span>
        </span>
      );

    case 3:
      return (
        <span className={cls} translate="no">
          <span className="lp-v3-paw">
            <PawSvg />
          </span>
          <span className="lp-logo-text">
            LASTING&nbsp;<em>PAWS</em>
          </span>
        </span>
      );

    case 4:
      return (
        <span className={cls} translate="no">
          <span className="lp-v4-plaque">
            <span className="lp-v4-notch">
              <PawSvg />
            </span>
            <span className="lp-logo-text">
              LASTING&nbsp;<em>PAWS</em>
            </span>
          </span>
        </span>
      );

    case 5:
      return (
        <span className={cls} translate="no">
          <span className="lp-v5-seal">
            <span className="lp-v5-inner">
              <PawSvg />
            </span>
          </span>
          <span className="lp-v5-rule" aria-hidden="true" />
          <span className="lp-logo-text">
            LASTING&nbsp;<em>PAWS</em>
          </span>
        </span>
      );

    case 6:
      return (
        <span className={cls} translate="no">
          <span className="lp-v6-diamond">
            <span className="lp-v6-diamond-in">
              <PawSvg />
            </span>
          </span>
          <span className="lp-logo-text">
            LASTING&nbsp;<em>PAWS</em>
          </span>
        </span>
      );

    case 7:
      return (
        <span className={cls} translate="no">
          <span className="lp-v7-wrap">
            <span className="lp-v7-top">LASTING</span>
            <span className="lp-v7-mid">
              <i />
              <PawSvg />
              <i />
            </span>
            <span className="lp-v7-bot">PAWS</span>
          </span>
        </span>
      );

    case 8:
      return (
        <span className={cls} translate="no">
          <span className="lp-v8-left">LASTING</span>
          <span className="lp-v8-block">
            <PawSvg />
            <span>PAWS</span>
          </span>
        </span>
      );

    case 9:
      return (
        <span className={cls} translate="no">
          <span className="lp-v9-mono">
            <strong>LP</strong>
            <PawSvg />
          </span>
          <span className="lp-v5-rule" aria-hidden="true" />
          <span className="lp-v2-stack">
            <span className="lp-v2-top">LASTING</span>
            <span className="lp-v2-bot">PAWS</span>
          </span>
        </span>
      );

    case 10:
      return (
        <span className={cls} translate="no">
          <span className="lp-v10-rail">
            <span className="lp-v10-word">LASTING</span>
            <span className="lp-v10-paw">
              <PawSvg />
            </span>
            <span className="lp-v10-gold">PAWS</span>
          </span>
        </span>
      );

    case 11:
      return (
        <span className={cls} translate="no">
          <span className="lp-v11-case" aria-hidden="true">
            <span className="lp-v11-circle">
              <PawSvg />
            </span>
            <span className="lp-v11-rect" />
          </span>
          <span className="lp-logo-text">
            LASTING&nbsp;<em>PAWS</em>
          </span>
        </span>
      );

    case 12:
      return (
        <span className={cls} translate="no">
          <span className="lp-v12-wrap">
            <span className="lp-logo-text">
              LASTING&nbsp;<em>PAWS</em>
            </span>
            <span className="lp-v12-mark">
              <PawSvg />
            </span>
          </span>
        </span>
      );
  }
}
