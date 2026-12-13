"use client";

import { useEffect, useState } from "react";
import { CustomBrandLogo, saveLogoVariant, useSelectedLogoVariant } from "./BrandLogo";
import type { WoodTagStyle } from "./WoodTagMark";
import {
  CustomBrandLogoConfig,
  DEFAULT_CUSTOM_LOGO_CONFIG,
  loadCustomLogoConfig,
  saveCustomLogoConfig,
} from "@/lib/brandLogoConfig";

const TAG_STYLE_OPTIONS: { id: WoodTagStyle; label: string }[] = [
  { id: "tiltedWood", label: "Tilted Woodgrain" },
  { id: "horizontal", label: "Classic Horizontal" },
  { id: "vertical", label: "Vertical Grain" },
  { id: "woodblock", label: "Woodblock Swirls" },
  { id: "liveEdge", label: "Live-Edge Bark" },
  { id: "bordered", label: "Engraved Border" },
  { id: "twoTone", label: "Two-Tone Inlay" },
  { id: "treeRing", label: "Tree-Ring Slice" },
  { id: "darkWalnut", label: "Dark Walnut" },
  { id: "layeredSlab", label: "Layered Slab" },
];

const BRAND_SWATCHES = [
  { label: "Antique Gold", hex: "#B8924A" },
  { label: "Warm Cream", hex: "#EDE4D6" },
  { label: "Pure White", hex: "#FFFFFF" },
  { label: "Charcoal", hex: "#1F2321" },
  { label: "Deep Slate", hex: "#282D2A" },
  { label: "Sage", hex: "#8FA38E" },
  { label: "Muted Stone", hex: "#B3B0A8" },
  { label: "Warm Brass", hex: "#D4AE63" },
];

function ColorControl({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div className="lcs-color-row">
      <div className="lcs-color-top">
        <span className="lcs-label">{label}</span>
        <div className="lcs-color-inputs">
          <input
            type="color"
            value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#B8924A"}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`${label} color picker`}
            className="lcs-color-picker"
          />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value.toUpperCase())}
            aria-label={`${label} hex value`}
            className="lcs-hex-input"
          />
        </div>
      </div>
      <div className="lcs-swatches">
        {BRAND_SWATCHES.map((sw) => (
          <button
            key={sw.hex}
            type="button"
            title={`${sw.label} (${sw.hex})`}
            aria-label={`Set ${label} to ${sw.label}`}
            className={`lcs-swatch${value.toUpperCase() === sw.hex ? " is-active" : ""}`}
            style={{ background: sw.hex }}
            onClick={() => onChange(sw.hex)}
          />
        ))}
      </div>
    </div>
  );
}

function RangeControl({
  label,
  value,
  min,
  max,
  step = 1,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="lcs-range-row">
      <span className="lcs-range-head">
        <span className="lcs-label">{label}</span>
        <strong className="lcs-val">
          {step < 1 ? value.toFixed(2) : Math.round(value)}
          {unit}
        </strong>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lcs-slider"
      />
    </label>
  );
}

export function LogoCustomStudio() {
  const activeVariant = useSelectedLogoVariant();
  const [cfg, setCfg] = useState<CustomBrandLogoConfig>(DEFAULT_CUSTOM_LOGO_CONFIG);
  const [previewZoom, setPreviewZoom] = useState<number>(2.1);
  const [previewBg, setPreviewBg] = useState<string>("#1F2321");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCfg(loadCustomLogoConfig());
  }, []);

  const update = <K extends keyof CustomBrandLogoConfig>(
    key: K,
    val: CustomBrandLogoConfig[K]
  ) => {
    setCfg((prev) => {
      const next = { ...prev, [key]: val };
      saveCustomLogoConfig(next);
      return next;
    });
    if (activeVariant !== 99) {
      saveLogoVariant(99);
    }
  };

  const handleReset = () => {
    setCfg(DEFAULT_CUSTOM_LOGO_CONFIG);
    saveCustomLogoConfig(DEFAULT_CUSTOM_LOGO_CONFIG);
    saveLogoVariant(99);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(cfg, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const syncColorsFromTheme = () => {
    if (typeof window === "undefined") return;
    const cs = getComputedStyle(document.documentElement);
    const bg = cs.getPropertyValue("--bg").trim() || "#1F2321";
    const gold = cs.getPropertyValue("--yellow").trim() || "#B8924A";
    const cream = cs.getPropertyValue("--on-bg").trim() || "#EDE4D6";
    const next: CustomBrandLogoConfig = {
      ...cfg,
      tagColor: gold.toUpperCase(),
      ringColor: gold.toUpperCase(),
      pawColor: bg.toUpperCase(),
      grainColor: bg.toUpperCase(),
      topColor: cream.toUpperCase(),
      bottomColor: gold.toUpperCase(),
      secondaryWoodColor: cream.toUpperCase(),
    };
    setCfg(next);
    saveCustomLogoConfig(next);
    saveLogoVariant(99);
  };

  return (
    <div className="lcs-shell">
      <div className="lcs-header">
        <div>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 4 }}>
            Live Logo <span className="accent-gold">Customizer</span>
          </h2>
          <p style={{ margin: 0, color: "var(--on-bg-soft)", fontSize: "0.94rem" }}>
            Dial in the exact size, angle, grain, spacing, and colors for both the{" "}
            <strong>left woodgrain tag</strong> and <strong>right text</strong> — every slider
            updates your live navbar &amp; footer immediately.
          </p>
        </div>
        <div className="lcs-actions">
          <button
            type="button"
            className="rc20-ctl"
            onClick={() => saveLogoVariant(99)}
          >
            {activeVariant === 99 ? "Active in Header ✓" : "Use in Header"}
          </button>
          <button type="button" className="rc20-ctl" onClick={syncColorsFromTheme}>
            Match Theme Colors
          </button>
          <button type="button" className="rc20-ctl" onClick={handleCopyJson}>
            {copied ? "Copied JSON ✓" : "Copy Config JSON"}
          </button>
          <button type="button" className="rc20-ctl" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>

      {/* Live Preview Stage */}
      <div className="lcs-preview-wrap">
        <div className="lcs-preview-toolbar">
          <div className="lcs-preview-bgs">
            <span className="lcs-mini-label">Stage BG</span>
            {[
              { label: "Charcoal", hex: "#1F2321" },
              { label: "Slate", hex: "#282D2A" },
              { label: "Deep Black", hex: "#111312" },
              { label: "Cream", hex: "#EDE4D6" },
            ].map((b) => (
              <button
                key={b.hex}
                type="button"
                className={`lcs-bg-chip${previewBg === b.hex ? " is-active" : ""}`}
                onClick={() => setPreviewBg(b.hex)}
              >
                <i style={{ background: b.hex }} />
                {b.label}
              </button>
            ))}
          </div>
          <label className="lcs-zoom-ctl">
            <span className="lcs-mini-label">Preview Zoom {previewZoom.toFixed(1)}×</span>
            <input
              type="range"
              min={1}
              max={3.2}
              step={0.1}
              value={previewZoom}
              onChange={(e) => setPreviewZoom(Number(e.target.value))}
              className="lcs-slider"
            />
          </label>
        </div>

        <div className="lcs-stage" style={{ background: previewBg }}>
          <CustomBrandLogo config={cfg} scaleMultiplier={previewZoom} />
        </div>

        {/* 1:1 Actual Header Size Strip */}
        <div className="lcs-navbar-sim">
          <span className="lcs-navbar-sim-tag">1:1 Navbar Size</span>
          <div className="lcs-navbar-sim-bar">
            <CustomBrandLogo config={cfg} scaleMultiplier={1} />
            <div className="lcs-navbar-sim-links" aria-hidden="true">
              <span>FOR CLINICS</span>
              <span style={{ color: "var(--yellow)", opacity: 0.65 }}>/</span>
              <span>FAQ</span>
              <span className="lcs-navbar-sim-cta">START YOUR KEEPSAKE</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Controls: Left Tag Icon | Right Text */}
      <div className="lcs-grid">
        {/* LEFT COLUMN: TAG ICON CONTROLS */}
        <div className="lcs-panel">
          <div className="lcs-panel-head">
            <h3>Left Logo — Woodgrain Tag</h3>
            <span>Icon size, tilt, grain &amp; colors</span>
          </div>

          <div className="lcs-style-pills">
            {TAG_STYLE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`lcs-pill-btn${cfg.tagStyle === opt.id ? " is-active" : ""}`}
                onClick={() => {
                  const defaultTilt =
                    opt.id === "tiltedWood" || opt.id === "tilted" ? -9 : 0;
                  setCfg((prev) => {
                    const next = { ...prev, tagStyle: opt.id, iconTilt: defaultTilt };
                    saveCustomLogoConfig(next);
                    return next;
                  });
                  if (activeVariant !== 99) saveLogoVariant(99);
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="lcs-controls-stack">
            <RangeControl
              label="Tag Icon Height (Navbar)"
              value={cfg.iconHeight}
              min={26}
              max={96}
              unit="px"
              onChange={(v) => update("iconHeight", v)}
            />
            <RangeControl
              label="Tag Tilt Angle"
              value={cfg.iconTilt}
              min={-25}
              max={25}
              unit="°"
              onChange={(v) => update("iconTilt", v)}
            />
            <RangeControl
              label="Tag Horizontal Position (X)"
              value={cfg.iconOffsetX}
              min={-20}
              max={20}
              unit="px"
              onChange={(v) => update("iconOffsetX", v)}
            />
            <RangeControl
              label="Tag Vertical Position (Y)"
              value={cfg.iconOffsetY}
              min={-20}
              max={20}
              unit="px"
              onChange={(v) => update("iconOffsetY", v)}
            />
            <RangeControl
              label="Paw Cutout Size"
              value={cfg.pawScale}
              min={0.65}
              max={1.25}
              step={0.02}
              unit="×"
              onChange={(v) => update("pawScale", v)}
            />
            <RangeControl
              label="Woodgrain Line Thickness"
              value={cfg.grainWeight}
              min={0.5}
              max={3}
              step={0.05}
              onChange={(v) => update("grainWeight", v)}
            />
            <RangeControl
              label="Woodgrain Opacity"
              value={cfg.grainOpacity}
              min={0}
              max={100}
              unit="%"
              onChange={(v) => update("grainOpacity", v)}
            />

            <label className="lcs-toggle-row">
              <input
                type="checkbox"
                checked={cfg.showRing}
                onChange={(e) => update("showRing", e.target.checked)}
              />
              <span>Show top brass split ring</span>
            </label>
          </div>

          <div className="lcs-colors-stack">
            <ColorControl
              label="Tag Fill Color"
              value={cfg.tagColor}
              onChange={(hex) => update("tagColor", hex)}
            />
            <ColorControl
              label="Split Ring Color"
              value={cfg.ringColor}
              onChange={(hex) => update("ringColor", hex)}
            />
            <ColorControl
              label="Paw Cutout Color"
              value={cfg.pawColor}
              onChange={(hex) => update("pawColor", hex)}
            />
            <ColorControl
              label="Woodgrain Line Color"
              value={cfg.grainColor}
              onChange={(hex) => update("grainColor", hex)}
            />
            {(cfg.tagStyle === "twoTone" || cfg.tagStyle === "layeredSlab") && (
              <ColorControl
                label="Second Wood Layer Color"
                value={cfg.secondaryWoodColor}
                onChange={(hex) => update("secondaryWoodColor", hex)}
              />
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: TEXT & SPACING CONTROLS */}
        <div className="lcs-panel">
          <div className="lcs-panel-head">
            <h3>Right Text — Wordmark</h3>
            <span>Sizing, spacing, layout &amp; colors</span>
          </div>

          <div className="lcs-layout-switch">
            <button
              type="button"
              className={`lcs-pill-btn${cfg.layout === "stacked" ? " is-active" : ""}`}
              onClick={() => update("layout", "stacked")}
            >
              Stacked (LASTING / PAWS)
            </button>
            <button
              type="button"
              className={`lcs-pill-btn${cfg.layout === "single" ? " is-active" : ""}`}
              onClick={() => update("layout", "single")}
            >
              Single Line (LASTING PAWS)
            </button>
          </div>

          <div className="lcs-controls-stack">
            <RangeControl
              label="Gap Between Tag & Text"
              value={cfg.gap}
              min={2}
              max={42}
              unit="px"
              onChange={(v) => update("gap", v)}
            />
            <RangeControl
              label="Top Word Size (LASTING)"
              value={cfg.topSize}
              min={14}
              max={56}
              unit="px"
              onChange={(v) => update("topSize", v)}
            />
            <RangeControl
              label="Bottom Word Size (PAWS)"
              value={cfg.bottomSize}
              min={14}
              max={56}
              unit="px"
              onChange={(v) => update("bottomSize", v)}
            />
            <RangeControl
              label="Stack Tightness (Line Height)"
              value={cfg.lineHeight}
              min={0.72}
              max={1.15}
              step={0.01}
              onChange={(v) => update("lineHeight", v)}
            />
            <RangeControl
              label="Letter Spacing"
              value={cfg.letterSpacing}
              min={-0.02}
              max={0.22}
              step={0.005}
              unit="em"
              onChange={(v) => update("letterSpacing", v)}
            />
            <RangeControl
              label="Text Vertical Position (Y)"
              value={cfg.textOffsetY}
              min={-20}
              max={20}
              unit="px"
              onChange={(v) => update("textOffsetY", v)}
            />
          </div>

          <div className="lcs-colors-stack">
            <ColorControl
              label="Top Word Color (LASTING)"
              value={cfg.topColor}
              onChange={(hex) => update("topColor", hex)}
            />
            <ColorControl
              label="Bottom Word Color (PAWS)"
              value={cfg.bottomColor}
              onChange={(hex) => update("bottomColor", hex)}
            />
          </div>

          {cfg.layout === "stacked" && (
            <div className="lcs-subline-box">
              <label className="lcs-toggle-row">
                <input
                  type="checkbox"
                  checked={cfg.showSubline}
                  onChange={(e) => update("showSubline", e.target.checked)}
                />
                <span>Show micro-subline underneath</span>
              </label>
              {cfg.showSubline && (
                <div className="lcs-controls-stack" style={{ marginTop: 12 }}>
                  <label className="lcs-text-row">
                    <span className="lcs-label">Subline Text</span>
                    <input
                      type="text"
                      value={cfg.sublineText}
                      onChange={(e) => update("sublineText", e.target.value.toUpperCase())}
                      className="lcs-text-input"
                    />
                  </label>
                  <RangeControl
                    label="Subline Size"
                    value={cfg.sublineSize}
                    min={7}
                    max={18}
                    unit="px"
                    onChange={(v) => update("sublineSize", v)}
                  />
                  <ColorControl
                    label="Subline Color"
                    value={cfg.sublineColor}
                    onChange={(hex) => update("sublineColor", hex)}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
