"use client";

import React, { useMemo, useState } from "react";
import { storeFacts } from "@/lib/storeFacts";
import { useStoreSettings } from "./StoreSettingsProvider";
import styles from "@/app/depth-lab/depth-lab.module.css";

interface DepthParams {
  shadow: number; // 0..100
  highlight: number; // 0..100
  recess: number; // 0..100
  spotlight: number; // 0..100
  lift: number; // 0..14 px
  steppedLayers: boolean;
  tilt3d: boolean;
  tieredPlanes: boolean;
  photoMats: boolean;
}

interface DepthPreset {
  id: string;
  num: string;
  name: string;
  shortDesc: string;
  techniques: string[];
  params: DepthParams;
}

const PRESETS: DepthPreset[] = [
  {
    id: "flat",
    num: "01",
    name: "Current Flat Baseline",
    shortDesc: "Your current site baseline for clean A/B comparison.",
    techniques: [
      "Minimal ambient drop shadow (9% opacity)",
      "Single charcoal canvas + surface level",
      "No top-edge highlights, recesses, or hover lift",
    ],
    params: {
      shadow: 12,
      highlight: 0,
      recess: 0,
      spotlight: 0,
      lift: 0,
      steppedLayers: false,
      tilt3d: false,
      tieredPlanes: false,
      photoMats: false,
    },
  },
  {
    id: "overhead",
    num: "02",
    name: "Overhead Workshop Key Light",
    shortDesc: "Warm top-edge specular rim + 3-layer grounded cast shadows.",
    techniques: [
      "1px warm cream top-edge light catch on every card and button",
      "3-layer physical shadow stack: tight contact + mid umbra + wide soft penumbra",
      "Subtle 4px hover lift that widens the ground shadow beneath",
    ],
    params: {
      shadow: 76,
      highlight: 75,
      recess: 15,
      spotlight: 25,
      lift: 5,
      steppedLayers: false,
      tilt3d: false,
      tieredPlanes: false,
      photoMats: false,
    },
  },
  {
    id: "stepped-wood",
    num: "03",
    name: "Stepped Laser-Cut Layers",
    shortDesc: "Echoes your stepped wood keepsakes with stacked slab offsets.",
    techniques: [
      "Crisp 2-step physical offset slabs (dark charcoal + antique gold lip)",
      "Framed recessed photo mats echoing layered wood plaques",
      "Grounded cast shadow behind the stacked layers",
    ],
    params: {
      shadow: 70,
      highlight: 55,
      recess: 45,
      spotlight: 20,
      lift: 6,
      steppedLayers: true,
      tilt3d: false,
      tieredPlanes: false,
      photoMats: true,
    },
  },
  {
    id: "carved-wells",
    num: "04",
    name: "Carved & Recessed Wells",
    shortDesc: "Sunken inner-shadow trays paired with raised floating cards.",
    techniques: [
      "Carved recessed trays (deep top inner shadow + faint warm bottom rim catch-light)",
      "Sunken photo wells so product images look inlaid into the wood/charcoal",
      "Push-and-pull Z-axis contrast between recessed trays and raised cards",
    ],
    params: {
      shadow: 62,
      highlight: 65,
      recess: 95,
      spotlight: 20,
      lift: 4,
      steppedLayers: false,
      tilt3d: false,
      tieredPlanes: true,
      photoMats: true,
    },
  },
  {
    id: "spotlight",
    num: "05",
    name: "Bench-Lamp Spotlight & Vignette",
    shortDesc: "Warm overhead radial studio glow with deep charcoal edges.",
    techniques: [
      "Warm antique-gold radial pool illuminating the center hero & cards",
      "Deep vignette falling off at viewport edges for theatrical foreground focus",
      "Soft directional shadows cast downward from the overhead bench light",
    ],
    params: {
      shadow: 80,
      highlight: 60,
      recess: 30,
      spotlight: 95,
      lift: 5,
      steppedLayers: false,
      tilt3d: false,
      tieredPlanes: false,
      photoMats: false,
    },
  },
  {
    id: "tilt-3d",
    num: "06",
    name: "Interactive 3D Tilt & Sheen",
    shortDesc: "Move your mouse over cards for physical 3D tilt + moving light.",
    techniques: [
      "Cursor-reactive 3D perspective tilt on cards and photos",
      "Dynamic warm specular sheen tracking pointer angle across surfaces",
      "Staggered parallax hover spread across the 3 hero keepsake photos",
    ],
    params: {
      shadow: 78,
      highlight: 70,
      recess: 25,
      spotlight: 40,
      lift: 9,
      steppedLayers: false,
      tilt3d: true,
      tieredPlanes: false,
      photoMats: true,
    },
  },
  {
    id: "architectural",
    num: "07",
    name: "4-Tier Architectural Planes",
    shortDesc: "Strict dark-to-light elevation ladder + dramatic ribbon drop shadow.",
    techniques: [
      "4 distinct Z-depth surface tones (#141715 recessed → #1D211F → #272D2A → #313834)",
      "Heavy cast shadow beneath the floating gold quote band",
      "Crisp hairline bevels separating every elevation plane",
    ],
    params: {
      shadow: 85,
      highlight: 85,
      recess: 70,
      spotlight: 35,
      lift: 5,
      steppedLayers: false,
      tilt3d: false,
      tieredPlanes: true,
      photoMats: false,
    },
  },
  {
    id: "signature",
    num: "08",
    name: "Signature Lasting Paws Depth",
    shortDesc: "Balanced workshop craft: bevels + carved wells + spotlight + tactile lift.",
    techniques: [
      "Refined 3-layer grounded cast shadows without muddiness",
      "Warm top-edge highlight + sunken carved photo wells & trays",
      "Subtle overhead bench-lamp spotlight + smooth hover lift & gentle sheen",
    ],
    params: {
      shadow: 74,
      highlight: 72,
      recess: 68,
      spotlight: 55,
      lift: 6,
      steppedLayers: false,
      tilt3d: true,
      tieredPlanes: true,
      photoMats: true,
    },
  },
];

function buildDepthVars(p: DepthParams): React.CSSProperties {
  const s = p.shadow / 100;
  const h = p.highlight / 100;
  const r = p.recess / 100;
  const sp = p.spotlight / 100;

  const topRim =
    h > 0.02
      ? `inset 0 1px 0 rgba(237, 228, 214, ${(0.22 * h).toFixed(3)}), inset 0 -1px 0 rgba(0, 0, 0, ${(0.45 * h).toFixed(3)})`
      : "";

  const baseDrop =
    s > 0.02
      ? `0 ${(2 + 4 * s).toFixed(1)}px ${(4 + 8 * s).toFixed(1)}px rgba(0,0,0,${(0.35 * s).toFixed(3)}), 0 ${(12 + 16 * s).toFixed(1)}px ${(24 + 26 * s).toFixed(1)}px -4px rgba(0,0,0,${(0.48 * s).toFixed(3)}), 0 ${(22 + 26 * s).toFixed(1)}px ${(48 + 32 * s).toFixed(1)}px -10px rgba(0,0,0,${(0.42 * s).toFixed(3)})`
      : "none";

  const stepped = p.steppedLayers
    ? `4px 4px 0 #131614, 8px 8px 0 rgba(184, 146, 74, 0.34), ${baseDrop}`
    : baseDrop;

  const cardShadow = [topRim, stepped].filter((x) => x && x !== "none").join(", ") || "none";

  const hoverDrop =
    s > 0.02
      ? `0 ${(6 + 8 * s).toFixed(1)}px ${(14 + 12 * s).toFixed(1)}px rgba(0,0,0,${(0.42 * s).toFixed(3)}), 0 ${(22 + 22 * s).toFixed(1)}px ${(42 + 28 * s).toFixed(1)}px -6px rgba(0,0,0,${(0.58 * s).toFixed(3)})`
      : "none";
  const cardHoverShadow = [
    topRim,
    p.steppedLayers ? `6px 6px 0 #131614, 12px 12px 0 rgba(184, 146, 74, 0.45), ${hoverDrop}` : hoverDrop,
  ]
    .filter((x) => x && x !== "none")
    .join(", ");

  const goldTopRim =
    h > 0.02
      ? `inset 0 1px 0 rgba(255, 248, 232, ${(0.45 * h).toFixed(3)}), inset 0 -2px 0 rgba(88, 63, 21, ${(0.35 * h).toFixed(3)})`
      : "";
  const goldCardShadow = [goldTopRim, stepped].filter((x) => x && x !== "none").join(", ") || "none";

  const photoShadow =
    s > 0.02
      ? [
          h > 0.02 ? `inset 0 1px 0 rgba(237, 228, 214, ${(0.18 * h).toFixed(3)})` : "",
          p.steppedLayers
            ? `5px 5px 0 #131614, 10px 10px 0 rgba(184, 146, 74, 0.32)`
            : "",
          `0 ${(10 + 18 * s).toFixed(1)}px ${(28 + 30 * s).toFixed(1)}px -6px rgba(0,0,0,${(0.66 * s).toFixed(3)})`,
          `0 4px 10px rgba(0,0,0,${(0.4 * s).toFixed(3)})`,
        ]
          .filter(Boolean)
          .join(", ")
      : "none";

  const recessShadow =
    r > 0.04
      ? `inset 0 ${(4 + 10 * r).toFixed(1)}px ${(14 + 20 * r).toFixed(1)}px rgba(0,0,0,${(0.65 * r).toFixed(3)}), inset 0 1px 0 rgba(0,0,0,${(0.55 * r).toFixed(3)}), inset 0 -1px 0 rgba(237,228,214,${(0.1 * r).toFixed(3)})`
      : "none";

  const wellShadow =
    r > 0.04
      ? `inset 0 3px 10px rgba(0,0,0,${(0.7 * r).toFixed(3)}), inset 0 0 0 1px rgba(0,0,0,${(0.45 * r).toFixed(3)}), 0 1px 0 rgba(237,228,214,${(0.09 * r).toFixed(3)})`
      : "none";

  const btnShadow =
    s > 0.02
      ? `inset 0 1px 0 rgba(255, 248, 232, ${(0.42 * h).toFixed(3)}), inset 0 -2px 0 rgba(70, 48, 12, ${(0.35 * h).toFixed(3)}), 0 ${(6 + 8 * s).toFixed(1)}px ${(18 + 14 * s).toFixed(1)}px -4px rgba(0,0,0,${(0.55 * s).toFixed(3)})`
      : "none";

  const ribbonShadow =
    s > 0.02
      ? `inset 0 1px 0 rgba(255,248,232,${(0.4 * h).toFixed(3)}), 0 -14px 30px rgba(0,0,0,${(0.32 * s).toFixed(3)}), 0 18px 40px rgba(0,0,0,${(0.48 * s).toFixed(3)})`
      : "none";

  const canvas = p.tieredPlanes ? "#1B1F1D" : "#1F2321";
  const surface = p.tieredPlanes ? "#2C322F" : "#282D2A";
  const recessBg =
    r > 0.1 || p.tieredPlanes
      ? `rgba(16, 19, 17, ${(0.45 + 0.45 * r).toFixed(2)})`
      : "transparent";

  return {
    "--dl-canvas": canvas,
    "--dl-surface": surface,
    "--dl-spot": sp.toFixed(2),
    "--dl-lift": `${p.lift}px`,
    "--dl-card-border":
      h > 0.1
        ? `1px solid rgba(237, 228, 214, ${(0.05 + 0.08 * h).toFixed(3)})`
        : "1px solid var(--line)",
    "--dl-card-shadow": cardShadow,
    "--dl-card-hover-shadow": cardHoverShadow,
    "--dl-gold-card-shadow": goldCardShadow,
    "--dl-photo-shadow": photoShadow,
    "--dl-mat-pad": p.photoMats ? "8px" : "0px",
    "--dl-recess-bg": recessBg,
    "--dl-recess-border":
      r > 0.1 ? "1px solid rgba(0,0,0,0.45)" : "1px solid transparent",
    "--dl-recess-shadow": recessShadow,
    "--dl-prod-bg": p.tieredPlanes || p.photoMats ? surface : "transparent",
    "--dl-prod-pad": p.tieredPlanes || p.photoMats ? "16px" : "0px",
    "--dl-prod-border":
      p.tieredPlanes || p.photoMats
        ? `1px solid rgba(237, 228, 214, ${(0.06 + 0.06 * h).toFixed(3)})`
        : "1px solid transparent",
    "--dl-prod-shadow": p.tieredPlanes || p.photoMats ? cardShadow : "none",
    "--dl-prod-hover-shadow": p.tieredPlanes || p.photoMats ? cardHoverShadow : "none",
    "--dl-well-pad": r > 0.3 ? "8px" : "0px",
    "--dl-well-bg": r > 0.3 ? "#151817" : "transparent",
    "--dl-well-shadow": wellShadow,
    "--dl-inner-img-shadow":
      s > 0.15 && !p.tieredPlanes && !p.photoMats ? photoShadow : "0 4px 14px rgba(0,0,0,0.35)",
    "--dl-img-zoom": p.lift > 0 ? "1.03" : "1",
    "--dl-sheen-opacity": p.tilt3d ? "1" : "0",
    "--dl-btn-shadow": btnShadow,
    "--dl-btn-hover-shadow": hoverDrop,
    "--dl-btn-ghost-shadow": s > 0.2 ? `0 8px 20px rgba(0,0,0,${(0.35 * s).toFixed(2)})` : "none",
    "--dl-ribbon-shadow": ribbonShadow,
    "--dl-text-shadow":
      s > 0.35 ? `0 6px 22px rgba(0,0,0,${(0.45 * s).toFixed(2)})` : "none",
  } as React.CSSProperties;
}

function TiltableProductCard({
  img,
  title,
  desc,
  price,
  enableTilt,
}: {
  img: string;
  title: string;
  desc: string;
  price: string;
  enableTilt: boolean;
}) {
  const [tilt, setTilt] = useState<{ rx: number; ry: number; mx: number; my: number } | null>(null);

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    if (!enableTilt) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 7,
      ry: (x - 0.5) * 8,
      mx: x * 100,
      my: y * 100,
    });
  };

  const inlineStyle: React.CSSProperties = tilt
    ? ({
        transform: `perspective(900px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(
          2,
        )}deg) translateY(calc(var(--dl-lift, 0px) * -1))`,
        "--mx": `${tilt.mx.toFixed(1)}%`,
        "--my": `${tilt.my.toFixed(1)}%`,
      } as React.CSSProperties)
    : {};

  return (
    <article
      className={styles.productCard}
      onMouseMove={onMove}
      onMouseLeave={() => setTilt(null)}
      style={inlineStyle}
    >
      <div className={styles.photoWell}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img decoding="async" src={img} alt={title} />
        <div className={styles.tiltSheen} aria-hidden="true" />
      </div>
      <h4>{title}</h4>
      <p>{desc}</p>
      <div className={styles.productFoot}>
        <span className={styles.priceTag}>{price}</span>
        <button type="button" className={styles.depthBtnPrimary} style={{ padding: "8px 14px", fontSize: "0.84rem" }}>
          Add to bag
        </button>
      </div>
    </article>
  );
}

function DebossedPawSvg({
  id,
  coreColor,
  shadowColor,
  lightColor,
  depth,
}: {
  id: string;
  coreColor: string;
  shadowColor: string;
  lightColor: string;
  depth: number;
}) {
  return (
    <svg viewBox="0 0 160 160" width="148" height="148" aria-hidden="true">
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
          {/* Dark inner bevel along top-left wall */}
          <feOffset dx={depth} dy={depth} in="SourceAlpha" result="offShadow" />
          <feGaussianBlur stdDeviation={Math.max(0.8, depth * 0.65)} in="offShadow" result="blurShadow" />
          <feComposite operator="out" in="SourceAlpha" in2="blurShadow" result="innerShadowMask" />
          <feFlood floodColor={shadowColor} result="shadowFlood" />
          <feComposite operator="in" in="shadowFlood" in2="innerShadowMask" result="innerShadow" />

          {/* Warm catch-light rim along bottom-right edge */}
          <feOffset dx={depth * 0.9} dy={depth * 0.9} in="SourceAlpha" result="offLight" />
          <feGaussianBlur stdDeviation={Math.max(0.5, depth * 0.35)} in="offLight" result="blurLight" />
          <feComposite operator="out" in="blurLight" in2="SourceAlpha" result="outerLightMask" />
          <feFlood floodColor={lightColor} result="lightFlood" />
          <feComposite operator="in" in="lightFlood" in2="outerLightMask" result="rimLight" />

          <feMerge>
            <feMergeNode in="rimLight" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerShadow" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#${id})`} fill={coreColor} transform="rotate(-14 80 80)">
        {/* 4 toes */}
        <ellipse cx="42" cy="64" rx="11.5" ry="15.5" transform="rotate(-24 42 64)" />
        <ellipse cx="66" cy="46" rx="12" ry="16.5" transform="rotate(-8 66 46)" />
        <ellipse cx="94" cy="46" rx="12" ry="16.5" transform="rotate(8 94 46)" />
        <ellipse cx="118" cy="64" rx="11.5" ry="15.5" transform="rotate(24 118 64)" />
        {/* Main heel pad */}
        <path d="M51 98 C45 84, 62 70, 80 70 C98 70, 115 84, 109 98 C105 108, 95 112, 87 108 C83 106, 77 106, 73 108 C65 112, 55 108, 51 98 Z" />
      </g>
    </svg>
  );
}

export function DepthLabClient() {
  const { settings } = useStoreSettings();
  const facts = storeFacts(settings);
  const [activeId, setActiveId] = useState<string>("signature");
  const [params, setParams] = useState<DepthParams>(
    PRESETS.find((p) => p.id === "signature")!.params,
  );
  const [debossDepth, setDebossDepth] = useState(2.2);
  const [debossShadow, setDebossShadow] = useState(82);
  const [debossLight, setDebossLight] = useState(28);
  const [compareMode, setCompareMode] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState("");

  const activePreset = PRESETS.find((p) => p.id === activeId) ?? PRESETS[0];

  const selectPreset = (preset: DepthPreset) => {
    setActiveId(preset.id);
    setParams({ ...preset.params });
  };

  const stageVars = useMemo(() => buildDepthVars(params), [params]);
  const flatVars = useMemo(() => buildDepthVars(PRESETS[0].params), []);

  const copyConfig = () => {
    const summary = `Preset: ${activePreset.num} ${activePreset.name}\n${JSON.stringify(params, null, 2)}`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopiedMsg("Copied depth preset settings!");
    setTimeout(() => setCopiedMsg(""), 2400);
  };

  return (
    <section className={styles.page}>
      <div className="wrap">
        <div className={styles.header}>
          <div>
            <span className={styles.kicker}>Interactive Visual Depth &amp; Lighting Explorer</span>
            <h1 className={styles.title}>
              Depth &amp; <span className="accent-gold">Shadow Lab</span>
            </h1>
            <p className={styles.lede}>
              Test 8 ways to give Lasting Paws real physical depth — from overhead workshop light
              bevels and stepped laser-cut wood layers to carved recessed photo wells and interactive
              3D hover lift. Pick any preset below and dial the sliders live.
            </p>
          </div>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={`btn btn-sm ${compareMode ? "btn-primary" : "btn-ghost"}`}
              onClick={() => setCompareMode((v) => !v)}
            >
              {compareMode ? "Back to Full Preview" : "Compare Side-by-Side vs Flat"}
            </button>
            <button type="button" className="btn btn-sm btn-ghost" onClick={copyConfig}>
              {copiedMsg || "Copy Settings"}
            </button>
          </div>
        </div>

        {/* Letterpress Debossed Paw Imprint Showcase (Live on Site Cards & Footer) */}
        <div className={styles.debossSection}>
          <div className={styles.debossHead}>
            <div>
              <h2>
                Letterpress <span className="accent-gold">Debossed Paw Imprint</span>
              </h2>
              <p>
                Pressed directly into the surface — dark inner shadow along the top-left wall, warm
                catch-light rim along the bottom-right edge. Already applied live to the homepage
                NOW/AFTER cards and footer paw prints.
              </p>
            </div>
          </div>

          <div className={styles.debossGrid}>
            <div className={`${styles.debossSwatch} ${styles.isCharcoal}`}>
              <span className={styles.debossSwatchLabel}>Evening Charcoal Surface</span>
              <span className={styles.debossSwatchSub}>Default cards &amp; footer</span>
              <div className={styles.debossSvgWrap}>
                <DebossedPawSvg
                  id="lp-deboss-charcoal"
                  coreColor="#222724"
                  shadowColor={`rgba(0, 0, 0, ${(debossShadow / 100).toFixed(2)})`}
                  lightColor={`rgba(237, 228, 214, ${(debossLight / 100).toFixed(2)})`}
                  depth={debossDepth}
                />
              </div>
            </div>

            <div className={`${styles.debossSwatch} ${styles.isGold}`}>
              <span className={styles.debossSwatchLabel}>Antique Gold Surface</span>
              <span className={styles.debossSwatchSub}>Active NOW card &amp; gold callouts</span>
              <div className={styles.debossSvgWrap}>
                <DebossedPawSvg
                  id="lp-deboss-gold"
                  coreColor="#a8833e"
                  shadowColor={`rgba(58, 39, 8, ${Math.min(0.95, (debossShadow / 100) * 0.85).toFixed(2)})`}
                  lightColor={`rgba(255, 246, 220, ${Math.min(0.65, (debossLight / 100) * 1.4).toFixed(2)})`}
                  depth={debossDepth}
                />
              </div>
            </div>

            <div className={`${styles.debossSwatch} ${styles.isSage}`}>
              <span className={styles.debossSwatchLabel}>Muted Sage Surface</span>
              <span className={styles.debossSwatchSub}>Active AFTER card &amp; sage accents</span>
              <div className={styles.debossSvgWrap}>
                <DebossedPawSvg
                  id="lp-deboss-sage"
                  coreColor="#7e927d"
                  shadowColor={`rgba(22, 32, 22, ${Math.min(0.95, (debossShadow / 100) * 0.8).toFixed(2)})`}
                  lightColor={`rgba(244, 250, 242, ${Math.min(0.65, (debossLight / 100) * 1.4).toFixed(2)})`}
                  depth={debossDepth}
                />
              </div>
            </div>
          </div>

          <div className={styles.debossControls}>
            <div className={styles.sliderBox}>
              <div className={styles.sliderHead}>
                <span>Imprint Depth</span>
                <strong>{debossDepth.toFixed(1)}px</strong>
              </div>
              <input
                type="range"
                min={0.8}
                max={4.5}
                step={0.1}
                value={debossDepth}
                onChange={(e) => setDebossDepth(Number(e.target.value))}
              />
            </div>
            <div className={styles.sliderBox}>
              <div className={styles.sliderHead}>
                <span>Inner Wall Shadow</span>
                <strong>{debossShadow}%</strong>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={debossShadow}
                onChange={(e) => setDebossShadow(Number(e.target.value))}
              />
            </div>
            <div className={styles.sliderBox}>
              <div className={styles.sliderHead}>
                <span>Bottom-Right Rim Light</span>
                <strong>{debossLight}%</strong>
              </div>
              <input
                type="range"
                min={5}
                max={60}
                value={debossLight}
                onChange={(e) => setDebossLight(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* 8 Curated Depth Presets */}
        <div className={styles.presetGrid} role="tablist" aria-label="Depth presets">
          {PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              role="tab"
              aria-selected={activeId === preset.id}
              className={`${styles.presetBtn} ${activeId === preset.id ? styles.isActive : ""}`}
              onClick={() => selectPreset(preset)}
            >
              <span className={styles.presetNum}>{preset.num}</span>
              <span className={styles.presetName}>{preset.name}</span>
              <span className={styles.presetDesc}>{preset.shortDesc}</span>
            </button>
          ))}
        </div>

        {/* Live Fine-Tuning Sliders + Feature Toggles */}
        <div className={styles.tunerBar}>
          <div className={styles.sliderBox}>
            <div className={styles.sliderHead}>
              <span>Cast Shadow</span>
              <strong>{params.shadow}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={params.shadow}
              onChange={(e) => setParams((p) => ({ ...p, shadow: Number(e.target.value) }))}
            />
          </div>
          <div className={styles.sliderBox}>
            <div className={styles.sliderHead}>
              <span>Top Edge Light</span>
              <strong>{params.highlight}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={params.highlight}
              onChange={(e) => setParams((p) => ({ ...p, highlight: Number(e.target.value) }))}
            />
          </div>
          <div className={styles.sliderBox}>
            <div className={styles.sliderHead}>
              <span>Carved Recess</span>
              <strong>{params.recess}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={params.recess}
              onChange={(e) => setParams((p) => ({ ...p, recess: Number(e.target.value) }))}
            />
          </div>
          <div className={styles.sliderBox}>
            <div className={styles.sliderHead}>
              <span>Spotlight Glow</span>
              <strong>{params.spotlight}%</strong>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={params.spotlight}
              onChange={(e) => setParams((p) => ({ ...p, spotlight: Number(e.target.value) }))}
            />
          </div>
          <div className={styles.sliderBox}>
            <div className={styles.sliderHead}>
              <span>Hover Lift</span>
              <strong>{params.lift}px</strong>
            </div>
            <input
              type="range"
              min={0}
              max={14}
              value={params.lift}
              onChange={(e) => setParams((p) => ({ ...p, lift: Number(e.target.value) }))}
            />
          </div>

          <div style={{ gridColumn: "1 / -1", display: "flex", flexWrap: "wrap", gap: 8 }}>
            {(
              [
                { key: "steppedLayers", label: "Stepped Wood Slabs" },
                { key: "photoMats", label: "Framed Photo Mats" },
                { key: "tieredPlanes", label: "4-Tier Surface Tones" },
                { key: "tilt3d", label: "3D Cursor Tilt & Sheen" },
              ] as const
            ).map((tog) => (
              <button
                key={tog.key}
                type="button"
                className={`lp-choice-pill${params[tog.key] ? " is-active" : ""}`}
                onClick={() => setParams((p) => ({ ...p, [tog.key]: !p[tog.key] }))}
              >
                {params[tog.key] ? "ON: " : "OFF: "}
                {tog.label}
              </button>
            ))}
          </div>
        </div>

        {/* SIDE-BY-SIDE COMPARISON MODE */}
        {compareMode ? (
          <div className={styles.compareSplit}>
            <div className={styles.compareCol} style={flatVars}>
              <span className={`${styles.compareBadge} ${styles.isFlat}`}>
                Before · 01 Current Flat
              </span>
              <div className={styles.recessTray} style={{ marginBottom: 20 }}>
                <div className={styles.choiceCard}>
                  <span className={styles.choiceKicker}>While they&rsquo;re here</span>
                  <h3>Take 2 minutes now</h3>
                  <p>Flat baseline card without top specular rim, cast shadow, or recessed well.</p>
                </div>
              </div>
              <TiltableProductCard
                img="/images/keepsake-case.webp"
                title="The Keepsake Case"
                desc="Hard maple & birch layered recess for your clinic's clay paw print, fur, and collar."
                price="$85"
                enableTilt={false}
              />
            </div>

            <div className={styles.compareCol} style={stageVars}>
              <span className={styles.compareBadge}>
                After · {activePreset.num} {activePreset.name}
              </span>
              <div className={styles.recessTray} style={{ marginBottom: 20 }}>
                <div className={styles.choiceCard}>
                  <span className={styles.choiceKicker}>While they&rsquo;re here</span>
                  <h3>Take 2 minutes now</h3>
                  <p>
                    Hover over this card and the keepsake photo below to feel the elevation, bevel
                    highlight, and recessed depth tray.
                  </p>
                </div>
              </div>
              <TiltableProductCard
                img="/images/keepsake-case.webp"
                title="The Keepsake Case"
                desc="Hard maple & birch layered recess for your clinic's clay paw print, fur, and collar."
                price="$85"
                enableTilt={params.tilt3d}
              />
            </div>
          </div>
        ) : (
          /* FULL HOMEPAGE LIVE PREVIEW STAGE */
          <div className={styles.stageWrap} style={stageVars}>
            <div className={styles.stageSpotlight} aria-hidden="true" />
            <div className={styles.stageLabelBar}>
              <strong>
                Live Preview · {activePreset.num} {activePreset.name}
              </strong>
              <span>Hover cards, buttons, and the hero photo collage to test tactile depth</span>
            </div>

            <div className={styles.stageInner}>
              {/* 1. Hero + 3-Photo Stacked Depth Collage */}
              <div className={styles.heroGrid}>
                <div>
                  <h2 className={styles.heroH1}>
                    Somewhere to keep the paw print, the fur,{" "}
                    <span className="accent-gold">and the collar.</span>
                  </h2>
                  <p className={styles.heroLede}>
                    Hand-engraved memorial keepsakes crafted in Schaumburg, Illinois. Every piece
                    starts with a scaled proof sent {facts.proof}, before we cut a single layer.
                  </p>
                  <div className={styles.heroBtns}>
                    <button type="button" className={styles.depthBtnPrimary}>
                      Start your keepsake
                    </button>
                    <button type="button" className={styles.depthBtnGhost}>
                      Browse keepsakes
                    </button>
                  </div>
                </div>

                <div className={styles.collageStage}>
                  <div className={`${styles.collagePhoto} ${styles.collageA}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" src="/images/keepsake-case.webp" alt="The Keepsake Case" />
                  </div>
                  <div className={`${styles.collagePhoto} ${styles.collageB}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" src="/images/fur-keepsake-box.webp" alt="Fur Keepsake Box" />
                  </div>
                  <div className={`${styles.collagePhoto} ${styles.collageC}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" src="/images/collar-holder-board.webp" alt="Collar Holder Board" />
                  </div>
                </div>
              </div>

              {/* 2. Recessed Tray + 2 Elevated Choice Cards */}
              <div className={styles.recessTray}>
                <h3 className={styles.sectionHeading}>
                  Keeping something <span className="accent-gold">of them</span>
                </h3>
                <div className={styles.twoGrid}>
                  <div className={styles.choiceCard}>
                    <span className={styles.choiceKicker}>While they&rsquo;re still here</span>
                    <h3>Before you say goodbye</h3>
                    <p>
                      Five quick photos and one lock of fur that take two minutes now and mean
                      everything later.
                    </p>
                  </div>
                  <div className={`${styles.choiceCard} ${styles.isSage}`}>
                    <span className={styles.choiceKicker}>Already home from the vet</span>
                    <h3>What you brought home</h3>
                    <p>
                      Turn the clinic&rsquo;s white clay print, fur clipping, and collar into one
                      quiet keepsake built around exact measurements.
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Catalog Grid: Gold Story Card + 2 Product Cards */}
              <h3 className={styles.sectionHeading}>
                One piece for <span className="accent-gold">everything you came home with</span>
              </h3>
              <div className={styles.threeGrid}>
                <div className={styles.storyCard}>
                  <h3>Built around the exact clay print your vet gave you.</h3>
                  <p>
                    Snap a quick phone photo beside a ruler. We laser-cut stepped birch or walnut
                    recesses to cradle your print cleanly — no mailing required.
                  </p>
                </div>

                <TiltableProductCard
                  img="/images/keepsake-case.webp"
                  title="The Keepsake Case"
                  desc="Layered maple or solid walnut display built for a clay paw print, sealed fur chamber, and collar."
                  price="$85"
                  enableTilt={params.tilt3d}
                />

                <TiltableProductCard
                  img="/images/live-edge-plaque.webp"
                  title="Live-Edge Portrait Plaque"
                  desc="Laser-shaded portrait and dates burned directly into natural bark-edge basswood."
                  price="$58"
                  enableTilt={params.tilt3d}
                />
              </div>

              {/* 4. Floating Gold Quote Band */}
              <div className={styles.quoteRibbon}>
                <blockquote>They leave paw prints on our hearts.</blockquote>
                <p>Gone from our side, never from our memory.</p>
              </div>

              {/* 5. Three Steps Cards */}
              <div className={styles.threeGrid} style={{ marginBottom: 0 }}>
                <div className={styles.stepCard}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepNum}>01</span>
                    <span className={styles.stepTag}>{facts.depositTag}</span>
                  </div>
                  <h4>Tell us about them</h4>
                  <p>Pick a piece, enter their name and dates, and attach a phone photo if you have one.</p>
                </div>
                <div className={styles.stepCard}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepNum}>02</span>
                    <span className={styles.stepTag}>{settings.proofTurnaround}</span>
                  </div>
                  <h4>Approve your proof</h4>
                  <p>Review every letter on your scaled digital proof before we laser-cut a single layer.</p>
                </div>
                <div className={styles.stepCard}>
                  <div className={styles.stepTop}>
                    <span className={styles.stepNum}>03</span>
                    <span className={styles.stepTag}>{facts.production}</span>
                  </div>
                  <h4>Engraved in Schaumburg</h4>
                  <p>Hand-assembled, inspected, and shipped padded — or ready for free local pickup.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* What's Creating the Depth in This Preset */}
        <div className={styles.specBox}>
          <div>
            <h3>
              How {activePreset.num} · {activePreset.name} creates depth
            </h3>
            <ul>
              {activePreset.techniques.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={copyConfig}>
            {copiedMsg || "Copy Preset Values"}
          </button>
        </div>
      </div>
    </section>
  );
}
