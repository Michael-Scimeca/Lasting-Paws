"use client";

import { useEffect, useState } from "react";
import {
  WRAP_PAPERS,
  WRAP_RIBBONS,
  type WrapPaperId,
  type WrapRibbonId,
} from "@/data/wrap-papers";
import {
  DEFAULT_WRAP_SETTINGS,
  KeepsakeWrapCanvas,
  type WrapCanvasSettings,
} from "./KeepsakeWrapCanvas";
import { PawLink } from "./PawTransitionProvider";
import styles from "./wrap-preview.module.css";

type DemoShapeId = "portrait" | "landscape" | "square";

const DEMO_SHAPES: {
  id: DemoShapeId;
  label: string;
  sizeNote: string;
  boxFraction: { x: number; y: number; w: number; h: number };
}[] = [
  {
    id: "portrait",
    label: "8×10″ Portrait",
    sizeNote: "The Keepsake Case",
    boxFraction: { x: 0.27, y: 0.11, w: 0.46, h: 0.78 },
  },
  {
    id: "landscape",
    label: "10×8″ Landscape",
    sizeNote: "Tri-Display Frame",
    boxFraction: { x: 0.17, y: 0.16, w: 0.66, h: 0.68 },
  },
  {
    id: "square",
    label: "5×5″ Square",
    sizeNote: "Fur Keepsake Box",
    boxFraction: { x: 0.25, y: 0.14, w: 0.5, h: 0.72 },
  },
];

const TIMELINE_MARKERS: { label: string; pct: number }[] = [
  { label: "Open", pct: 0 },
  { label: "Left", pct: 24 },
  { label: "Right", pct: 46 },
  { label: "Bottom", pct: 66 },
  { label: "Top", pct: 80 },
  { label: "Ribbon", pct: 90 },
  { label: "Sealed", pct: 100 },
];

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export function WrapPreviewClient() {
  const [paperId, setPaperId] = useState<WrapPaperId>("charcoal-woodgrain");
  const [ribbonId, setRibbonId] = useState<WrapRibbonId>("jute-gold");
  const [shapeId, setShapeId] = useState<DemoShapeId>("portrait");
  const [petName, setPetName] = useState("Cody");
  const [settings, setSettings] = useState<WrapCanvasSettings>(DEFAULT_WRAP_SETTINGS);

  const [playSignal, setPlaySignal] = useState(0);
  const [pauseSignal, setPauseSignal] = useState(0);
  const [unwrapSignal, setUnwrapSignal] = useState(0);
  const [manualProgress, setManualProgress] = useState<number | null>(null);
  const [liveProgress, setLiveProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);

  // Auto-play once on load after a short pause so the user immediately sees the wrap play out!
  useEffect(() => {
    const t = window.setTimeout(() => {
      setManualProgress(null);
      setPlaySignal(1);
    }, 450);
    return () => window.clearTimeout(t);
  }, []);

  const activePaper = WRAP_PAPERS.find((p) => p.id === paperId) ?? WRAP_PAPERS[0];
  const activeShape = DEMO_SHAPES.find((s) => s.id === shapeId) ?? DEMO_SHAPES[0];

  const handleSelectPaper = (id: WrapPaperId) => {
    setPaperId(id);
    const p = WRAP_PAPERS.find((x) => x.id === id);
    if (p) setRibbonId(p.recommendedRibbon);
  };

  const handlePlayOrPause = () => {
    if (isPlaying) {
      setPauseSignal((n) => n + 1);
    } else {
      setManualProgress(null);
      setPlaySignal((n) => n + 1);
    }
  };

  const handleReplay = () => {
    setManualProgress(0);
    setLiveProgress(0);
    window.requestAnimationFrame(() => {
      setManualProgress(null);
      setPlaySignal((n) => n + 1);
    });
  };

  const handleUnwrap = () => {
    setManualProgress(null);
    setUnwrapSignal((n) => n + 1);
  };

  const handleScrub = (val: number) => {
    setManualProgress(val);
    setLiveProgress(val);
  };

  const handleCopyConfig = async () => {
    const text = JSON.stringify(
      {
        paperId,
        ribbonId,
        ...settings,
      },
      null,
      2
    );
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard denial
    }
  };

  const pct = Math.round(liveProgress * 100);
  const stageStatus =
    pct === 0
      ? "Open on wrapping bench"
      : pct < 28
        ? "Stage 1 · Folding left paper wing"
        : pct < 48
          ? "Stage 2 · Folding right overlap seam"
          : pct < 68
            ? "Stage 3 · Tucking bottom envelope flap"
            : pct < 80
              ? "Stage 4 · Folding top envelope flap"
              : pct < 95
                ? "Stage 5 · Tying ribbon & gift tag"
                : "Sealed · Ready for shipping";

  return (
    <section className={styles.page}>
      <div className="wrap">
        <nav className="lp-breadcrumb" aria-label="Breadcrumb">
          <PawLink href="/">Home</PawLink>
          <span aria-hidden="true">/</span>
          <PawLink href="/shop">Shop</PawLink>
          <span aria-hidden="true">/</span>
          <span>Wrapping Paper &amp; Canvas Studio</span>
        </nav>

        <div className={styles.header}>
          <div>
            <span className={styles.eyebrow}>Workshop Bench · Live JS Canvas Control Studio</span>
            <h1 className={styles.title}>
              Wrapping paper &amp; <span className="accent-gold">live wrap canvas</span>
            </h1>
            <p className={styles.lead}>
              Watch the wrapping animation play out live, scrub any frame from{" "}
              <strong>0% to 100%</strong>, jump directly to any fold stage, and tune curl, shadow,
              ribbon thickness, and wax seal size across all 6 Nano Banana paper textures.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <PawLink href="/shop/wrap-styles" className="btn btn-primary btn-sm">
              Compare 20 Canvas Wrap Styles
            </PawLink>
            <PawLink href="/shop/the-keepsake-case" className="btn btn-ghost btn-sm">
              Open on Keepsake Case
            </PawLink>
          </div>
        </div>

        <div className={styles.grid}>
          {/* LEFT: Live Interactive Stage + Scrubber + Physics UI Controls */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className={styles.stageCard}>
              <div className={styles.stageBar}>
                <div className={styles.stageBarLeft}>
                  <span className={styles.liveDot} aria-hidden="true" />
                  <span className={styles.stageBarTitle}>
                    {activePaper.num} · {activePaper.name}
                  </span>
                </div>
                <span className={styles.stageBarMeta}>{stageStatus}</span>
              </div>

              <div
                className={styles.stage}
                style={{ backgroundImage: `url(${activePaper.image})` }}
              >
                <div
                  className={styles.demoFrame}
                  style={{
                    width: `${activeShape.boxFraction.w * 100}%`,
                    height: `${activeShape.boxFraction.h * 100}%`,
                  }}
                >
                  <div className={styles.demoInner}>
                    <div className={styles.demoTop}>
                      <div className={styles.demoClay}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/images/frame-builder/insert-clay-paw.png" alt="Clay paw disc" />
                      </div>
                      {shapeId !== "square" && (
                        <div className={styles.demoPhoto}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src="/images/frame-builder/sample-pet-portrait.jpg" alt="Pet portrait" />
                        </div>
                      )}
                    </div>

                    <div className={styles.demoText}>
                      <span className={styles.demoName}>{petName.trim() || "Cody"}</span>
                      <span className={styles.demoDates}>Forever in our hearts · 2008–2025</span>
                    </div>

                    {shapeId !== "square" && (
                      <div className={styles.demoCollar}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/images/frame-builder/insert-collar-leather.png" alt="Leather collar" />
                      </div>
                    )}
                  </div>
                </div>

                {/* HTML5 JS Canvas Paper Folding + Ribbon + Wax Seal Layer */}
                <KeepsakeWrapCanvas
                  paperId={paperId}
                  ribbonId={ribbonId}
                  boxFraction={activeShape.boxFraction}
                  petName={petName}
                  settings={settings}
                  playSignal={playSignal}
                  pauseSignal={pauseSignal}
                  unwrapSignal={unwrapSignal}
                  manualProgress={manualProgress}
                  onProgressChange={setLiveProgress}
                  onPlayingChange={setIsPlaying}
                />
              </div>

              {/* Transport + Scrubber + Stage Jump Markers */}
              <div className={styles.playBar}>
                <div className={styles.playButtons}>
                  <button type="button" className="btn btn-primary" onClick={handlePlayOrPause}>
                    {isPlaying
                      ? "Pause"
                      : pct >= 99
                        ? "Play Again"
                        : pct > 0
                          ? "Resume Wrap"
                          : "Play Wrap"}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={handleReplay}>
                    Replay from 0%
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={handleUnwrap}
                    disabled={pct === 0}
                  >
                    Unwrap
                  </button>
                </div>

                <label className={styles.scrubberRow}>
                  <span className={styles.scrubberHead}>
                    <span>Scrub wrap timeline</span>
                    <strong>{pct}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={pct}
                    onChange={(e) => handleScrub(Number(e.target.value) / 100)}
                  />
                </label>

                <div className={styles.stageMarkers} role="group" aria-label="Jump to fold stage">
                  {TIMELINE_MARKERS.map((m) => {
                    const active = Math.abs(pct - m.pct) <= 4;
                    return (
                      <button
                        key={m.label}
                        type="button"
                        className={`${styles.markerBtn}${active ? ` ${styles.markerBtnActive}` : ""}`}
                        onClick={() => handleScrub(m.pct / 100)}
                      >
                        {m.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Canvas Physics & Style UI Control Panel */}
            <div className={styles.controlsBox}>
              <div className={styles.controlsBoxHead}>
                <span className={styles.sectionLabel} style={{ margin: 0 }}>
                  Canvas Wrap UI Controls
                </span>
                <div style={{ display: "inline-flex", gap: 6 }}>
                  <button
                    type="button"
                    className={`${styles.miniBtn}${settings.showTag ? ` ${styles.miniBtnActive}` : ""}`}
                    onClick={() => setSettings((s) => ({ ...s, showTag: !s.showTag }))}
                  >
                    Gift Tag: {settings.showTag ? "On" : "Off"}
                  </button>
                  <button type="button" className={styles.miniBtn} onClick={handleCopyConfig}>
                    {copied ? "Copied ✓" : "Copy Config"}
                  </button>
                  <button
                    type="button"
                    className={styles.miniBtn}
                    onClick={() => setSettings(DEFAULT_WRAP_SETTINGS)}
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className={styles.optionPills}>
                {SPEED_OPTIONS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    className={`${styles.miniBtn}${settings.speed === sp ? ` ${styles.miniBtnActive}` : ""}`}
                    onClick={() => setSettings((s) => ({ ...s, speed: sp }))}
                  >
                    Speed {sp}×
                  </button>
                ))}
              </div>

              <div className={styles.controlsGrid}>
                <label className={styles.sliderField}>
                  <span className={styles.sliderHead}>
                    <span>3D Paper Lift / Curl</span>
                    <strong>{settings.curlPx}px</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={36}
                    step={2}
                    value={settings.curlPx}
                    onChange={(e) => setSettings((s) => ({ ...s, curlPx: Number(e.target.value) }))}
                  />
                </label>

                <label className={styles.sliderField}>
                  <span className={styles.sliderHead}>
                    <span>Fold Shadow Depth</span>
                    <strong>{Math.round(settings.shadowDepth * 100)}%</strong>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={160}
                    step={10}
                    value={Math.round(settings.shadowDepth * 100)}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, shadowDepth: Number(e.target.value) / 100 }))
                    }
                  />
                </label>

                <label className={styles.sliderField}>
                  <span className={styles.sliderHead}>
                    <span>Ribbon / Twine Width</span>
                    <strong>{settings.ribbonWidth}px</strong>
                  </span>
                  <input
                    type="range"
                    min={6}
                    max={22}
                    step={1}
                    value={settings.ribbonWidth}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, ribbonWidth: Number(e.target.value) }))
                    }
                  />
                </label>

                <label className={styles.sliderField}>
                  <span className={styles.sliderHead}>
                    <span>Gold Wax Seal Size</span>
                    <strong>{Math.round(settings.sealSize * 100)}%</strong>
                  </span>
                  <input
                    type="range"
                    min={65}
                    max={150}
                    step={5}
                    value={Math.round(settings.sealSize * 100)}
                    onChange={(e) =>
                      setSettings((s) => ({ ...s, sealSize: Number(e.target.value) / 100 }))
                    }
                  />
                </label>
              </div>
            </div>
          </div>

          {/* RIGHT: 6 Wrapping Paper Options + Ribbon + Shape Selector */}
          <div className={styles.panel}>
            <div>
              <span className={styles.sectionLabel}>1. Choose wrapping paper backdrop (6 options)</span>
              <div className={styles.paperGrid}>
                {WRAP_PAPERS.map((p) => {
                  const active = p.id === paperId;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      className={`${styles.paperCard}${active ? ` ${styles.paperCardActive}` : ""}`}
                      onClick={() => handleSelectPaper(p.id)}
                      aria-pressed={active}
                    >
                      <div className={styles.paperThumb}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={p.image} alt={p.name} />
                        <span className={styles.paperNum}>{p.num}</span>
                      </div>
                      <div className={styles.paperBody}>
                        <span className={styles.paperName}>{p.name}</span>
                        <span className={styles.paperSub}>{p.subtitle}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className={styles.sectionLabel}>2. Ribbon &amp; wax seal pairing</span>
              <div className={styles.optionPills}>
                {WRAP_RIBBONS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`${styles.pill}${ribbonId === r.id ? ` ${styles.pillActive}` : ""}`}
                    onClick={() => setRibbonId(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className={styles.sectionLabel}>3. Test on different keepsake shapes</span>
              <div className={styles.optionPills}>
                {DEMO_SHAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`${styles.pill}${shapeId === s.id ? ` ${styles.pillActive}` : ""}`}
                    onClick={() => setShapeId(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className={styles.sectionLabel} htmlFor="wrap-pet-name">
                4. Pet name (updates wood &amp; gift tag)
              </label>
              <input
                id="wrap-pet-name"
                type="text"
                value={petName}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="e.g. Biscuit, Luna, Cody..."
                className={styles.nameInput}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
