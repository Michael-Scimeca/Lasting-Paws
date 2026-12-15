"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { WRAP_PAPERS, type WrapPaperId } from "@/data/wrap-papers";
import { WrapPaper3DStudio } from "./WrapPaper3DStudio";
import {
  WRAP_STYLE_CATALOG,
  isTrueSheetStyle,
  renderWrapStyleFrame,
  type WrapRenderAssets,
  type WrapStyleCategory,
  type WrapStyleId,
  type WrapStyleMeta,
} from "@/lib/wrap-styles-engine";
import styles from "./wrap-styles-gallery.module.css";

type FilterCategory = "All" | WrapStyleCategory;

const CATEGORIES: FilterCategory[] = [
  "Workshop Reference",
  "True Sheet Folds",
  "All",
  "Paper Folds",
  "Boxes & Folios",
  "Fabric & Botanical",
  "Specialty Craft",
];

function useSharedWrapAssets(paperId: WrapPaperId): {
  assetsByPaper: Record<WrapPaperId, WrapRenderAssets>;
  readyTick: number;
} {
  const [readyTick, setReadyTick] = useState(0);
  const refs = useRef<{
    papers: Record<string, HTMLImageElement>;
    bench: HTMLImageElement | null;
    label: HTMLImageElement | null;
    walnut: HTMLImageElement | null;
    birch: HTMLImageElement | null;
    clay: HTMLImageElement | null;
    vial: HTMLImageElement | null;
    portrait: HTMLImageElement | null;
    collar: HTMLImageElement | null;
    moulding: HTMLImageElement | null;
  }>({
    papers: {},
    bench: null,
    label: null,
    walnut: null,
    birch: null,
    clay: null,
    vial: null,
    portrait: null,
    collar: null,
    moulding: null,
  });

  useEffect(() => {
    const load = (src: string, onSet: (img: HTMLImageElement) => void) => {
      const im = new Image();
      im.crossOrigin = "anonymous";
      im.onload = () => {
        onSet(im);
        setReadyTick((t) => t + 1);
      };
      im.src = src;
    };

    for (const p of WRAP_PAPERS) {
      if (!refs.current.papers[p.id]) {
        load(p.image, (im) => {
          refs.current.papers[p.id] = im;
        });
      }
    }
    if (!refs.current.bench) {
      load("/images/wrap-papers/workshop-bench.jpg", (im) => (refs.current.bench = im));
    }
    if (!refs.current.label) {
      load("/images/wrap-papers/parcel-label-cream.jpg", (im) => (refs.current.label = im));
    }
    if (!refs.current.walnut) {
      load("/images/engraving-blanks/grain-walnut.jpg", (im) => (refs.current.walnut = im));
    }
    if (!refs.current.birch) {
      load("/images/engraving-blanks/grain-birch.jpg", (im) => (refs.current.birch = im));
    }
    if (!refs.current.clay) {
      load("/images/frame-builder/insert-clay-paw.png", (im) => (refs.current.clay = im));
    }
    if (!refs.current.vial) {
      load("/images/frame-builder/insert-fur-vial.png", (im) => (refs.current.vial = im));
    }
    if (!refs.current.portrait) {
      load("/images/frame-builder/sample-pet-portrait.jpg", (im) => (refs.current.portrait = im));
    }
    if (!refs.current.collar) {
      load("/images/frame-builder/insert-collar-leather.png", (im) => (refs.current.collar = im));
    }
    if (!refs.current.moulding) {
      load("/images/frame-builder/outer-frame-walnut.png", (im) => (refs.current.moulding = im));
    }
  }, [paperId]);

  const assetsByPaper = useMemo(() => {
    const map = {} as Record<WrapPaperId, WrapRenderAssets>;
    for (const p of WRAP_PAPERS) {
      map[p.id] = {
        paperImg: refs.current.papers[p.id] ?? null,
        paperColor: p.fallbackColor,
        paperDark: !p.isLight,
        benchImg: refs.current.bench,
        labelImg: refs.current.label,
        walnutImg: refs.current.walnut,
        birchImg: refs.current.birch,
        clayImg: refs.current.clay,
        vialImg: refs.current.vial,
        portraitImg: refs.current.portrait,
        collarImg: refs.current.collar,
        mouldingImg: refs.current.moulding,
      };
    }
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [readyTick]);

  return { assetsByPaper, readyTick };
}

interface CardProps {
  meta: WrapStyleMeta;
  assets: WrapRenderAssets;
  petName: string;
  masterProgress: number | null;
  playAllSignal: number;
  unwrapAllSignal: number;
  speedMult: number;
  onInspect: (meta: WrapStyleMeta) => void;
}

function WrapStyleCard({
  meta,
  assets,
  petName,
  masterProgress,
  playAllSignal,
  unwrapAllSignal,
  speedMult,
  onInspect,
}: CardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const initialP = isTrueSheetStyle(meta.id) ? 0.26 : 0.72;
  const [progress, setProgress] = useState(initialP);
  const [isPlaying, setIsPlaying] = useState(false);
  const progressRef = useRef(initialP);
  const rafRef = useRef<number | null>(null);

  const drawAt = (p: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(260, Math.round(rect.width || 380));
    const ch = Math.max(200, Math.round(rect.height || 285));
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bh = isTrueSheetStyle(meta.id) ? ch * 0.48 : ch * 0.72;
    const bw = bh * 0.8;
    const box = { x: (cw - bw) / 2, y: (ch - bh) / 2, w: bw, h: bh };
    renderWrapStyleFrame(ctx, meta.id, cw, ch, box, p, assets, petName);
    ctx.restore();
  };

  const stopAnim = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsPlaying(false);
  };

  const runAnim = (from: number, to: number, durationMs = 2400) => {
    stopAnim();
    setIsPlaying(true);
    const start = performance.now();
    const dur = durationMs / Math.max(0.25, speedMult);
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const val = from + (to - from) * t;
      progressRef.current = val;
      setProgress(val);
      drawAt(val);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
        setIsPlaying(false);
      }
    };
    rafRef.current = requestAnimationFrame(step);
  };

  // Sync with master scrubber
  useEffect(() => {
    if (masterProgress === null) return;
    stopAnim();
    progressRef.current = masterProgress;
    setProgress(masterProgress);
    drawAt(masterProgress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [masterProgress]);

  // Sync with Play All / Unwrap All
  useEffect(() => {
    if (playAllSignal === 0) return;
    runAnim(0, 1, 2500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playAllSignal]);

  useEffect(() => {
    if (unwrapAllSignal === 0) return;
    runAnim(progressRef.current, 0, 1100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unwrapAllSignal]);

  // Redraw when assets or petName update
  useEffect(() => {
    drawAt(progressRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, petName]);

  useEffect(() => {
    const ro = new ResizeObserver(() => drawAt(progressRef.current));
    if (canvasRef.current) ro.observe(canvasRef.current);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stageIdx =
    meta.stages.length >= 4
      ? progress < 0.56
        ? 0
        : progress < 0.72
          ? 1
          : progress < 0.88
            ? 2
            : 3
      : progress < 0.36
        ? 0
        : progress < 0.72
          ? 1
          : 2;

  return (
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <div className={styles.cardTitleGroup}>
          <span className={styles.cardNum}>{meta.num}</span>
          <div>
            <h2 className={styles.cardTitle}>{meta.name}</h2>
            <span className={styles.cardCat}>{meta.category}</span>
          </div>
        </div>
        <button
          type="button"
          className={styles.inspectBtn}
          onClick={() => onInspect(meta)}
          title="Inspect this canvas style in large view"
        >
          Expand
        </button>
      </div>

      <div
        className={styles.canvasStage}
        onClick={() => runAnim(progressRef.current >= 0.96 ? 0 : progressRef.current, 1, 2400)}
        role="button"
        tabIndex={0}
        aria-label={`Play ${meta.name} wrap animation`}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            runAnim(progressRef.current >= 0.96 ? 0 : progressRef.current, 1, 2400);
          }
        }}
      >
        <canvas ref={canvasRef} className={styles.canvas} />
        <span className={styles.stageTag}>
          {progress <= 0.02
            ? "Unwrapped"
            : progress >= 0.98
              ? meta.stages.length >= 4
                ? "Sealed & Labeled"
                : "Sealed"
              : meta.stages[stageIdx]}
        </span>
      </div>

      <p className={styles.cardDesc}>{meta.tagline}</p>

      <div className={styles.cardControls}>
        <button
          type="button"
          className={`${styles.playBtn}${isPlaying ? ` ${styles.playBtnActive}` : ""}`}
          onClick={() => {
            if (isPlaying) {
              stopAnim();
            } else {
              runAnim(progressRef.current >= 0.96 ? 0 : progressRef.current, 1, 2400);
            }
          }}
        >
          {isPlaying ? "Pause" : progress >= 0.96 ? "Replay" : "Play"}
        </button>
        <button
          type="button"
          className={styles.resetBtn}
          onClick={() => {
            stopAnim();
            progressRef.current = 0;
            setProgress(0);
            drawAt(0);
          }}
        >
          0%
        </button>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(progress * 100)}
          aria-label={`Scrub ${meta.name} progress`}
          className={styles.scrubber}
          onChange={(e) => {
            stopAnim();
            const v = Number(e.target.value) / 100;
            progressRef.current = v;
            setProgress(v);
            drawAt(v);
          }}
        />
        <span className={styles.pct}>{Math.round(progress * 100)}%</span>
      </div>
    </article>
  );
}

function LargeInspectModal({
  meta,
  assets,
  petName,
  onClose,
}: {
  meta: WrapStyleMeta;
  assets: WrapRenderAssets;
  petName: string;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const pRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  const drawAt = (p: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const cw = Math.max(420, Math.round(rect.width || 680));
    const ch = Math.max(320, Math.round(rect.height || 510));
    if (canvas.width !== Math.round(cw * dpr) || canvas.height !== Math.round(ch * dpr)) {
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const bh = isTrueSheetStyle(meta.id) ? ch * 0.5 : ch * 0.72;
    const bw = bh * 0.8;
    const box = { x: (cw - bw) / 2, y: (ch - bh) / 2, w: bw, h: bh };
    renderWrapStyleFrame(ctx, meta.id, cw, ch, box, p, assets, petName);
    ctx.restore();
  };

  const stop = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setIsPlaying(false);
  };

  const play = (from: number, to: number, sp = speed) => {
    stop();
    setIsPlaying(true);
    const start = performance.now();
    const dur = 2800 / sp;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / dur);
      const v = from + (to - from) * t;
      pRef.current = v;
      setProgress(v);
      drawAt(v);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        setIsPlaying(false);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    play(0, 1, speed);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta.id]);

  useEffect(() => {
    drawAt(pRef.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, petName]);

  return (
    <div className={styles.modalBackdrop} onClick={onClose} role="dialog" aria-modal="true">
      <div className={styles.modalPanel} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHead}>
          <div className={styles.cardTitleGroup}>
            <span className={styles.cardNum}>{meta.num}</span>
            <div>
              <h2 className={styles.modalTitle}>{meta.name}</h2>
              <span className={styles.cardCat}>
                {meta.category} · {meta.stages.join(" · ")}
              </span>
            </div>
          </div>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            Close
          </button>
        </div>

        <div className={styles.modalStage}>
          <canvas ref={canvasRef} className={styles.canvas} />
        </div>

        <div className={styles.modalFooter}>
          <p className={styles.modalDesc}>{meta.tagline}</p>
          <div className={styles.modalControls}>
            <button
              type="button"
              className={`${styles.playBtn}${isPlaying ? ` ${styles.playBtnActive}` : ""}`}
              onClick={() => (isPlaying ? stop() : play(pRef.current >= 0.96 ? 0 : pRef.current, 1))}
            >
              {isPlaying ? "Pause" : "Replay"}
            </button>
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => play(pRef.current, 0, speed * 1.4)}
            >
              Unwrap
            </button>
            {[0.5, 1, 1.5].map((sp) => (
              <button
                key={sp}
                type="button"
                className={`${styles.speedBtn}${speed === sp ? ` ${styles.speedBtnActive}` : ""}`}
                onClick={() => {
                  setSpeed(sp);
                  play(0, 1, sp);
                }}
              >
                {sp}x
              </button>
            ))}
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(progress * 100)}
              className={styles.scrubber}
              onChange={(e) => {
                stop();
                const v = Number(e.target.value) / 100;
                pRef.current = v;
                setProgress(v);
                drawAt(v);
              }}
            />
            <span className={styles.pct}>{Math.round(progress * 100)}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function WrapStylesGalleryClient() {
  const [category, setCategory] = useState<FilterCategory>("Workshop Reference");
  const [paperMode, setPaperMode] = useState<"auto" | WrapPaperId>("auto");
  const [petName, setPetName] = useState("Cody");
  const [masterProgress, setMasterProgress] = useState<number | null>(null);
  const [masterSlider, setMasterSlider] = useState(26);
  const [playAllSignal, setPlayAllSignal] = useState(0);
  const [unwrapAllSignal, setUnwrapAllSignal] = useState(0);
  const [inspected, setInspected] = useState<WrapStyleMeta | null>(null);

  const activePaperForHook: WrapPaperId =
    paperMode === "auto" ? "charcoal-woodgrain" : paperMode;
  const { assetsByPaper } = useSharedWrapAssets(activePaperForHook);

  const visibleStyles = useMemo(
    () =>
      category === "All"
        ? WRAP_STYLE_CATALOG
        : WRAP_STYLE_CATALOG.filter((s) => s.category === category),
    [category]
  );

  const getAssetsFor = (meta: WrapStyleMeta): WrapRenderAssets => {
    const pid = paperMode === "auto" ? meta.recommendedPaper : paperMode;
    return assetsByPaper[pid] ?? assetsByPaper["charcoal-woodgrain"];
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <span className={styles.eyebrow}>Lasting Paws · HTML5 Canvas Packaging Lab</span>
            <h1 className={styles.heading}>38 Gift-Wrap Canvas Animations</h1>
            <p className={styles.sub}>
              8 Workshop Reference folds built directly from your rustic wood-bench 3&times;3
              pre-creased sheet &amp; tapered trapezoid photos — plus 10 True Sheet Folds and 20
              earlier concepts. Jump between 0% Open, 50% Mid-Fold, and 100% Wrapped or scrub live.
            </p>
          </div>
          <div className={styles.headerLinks}>
            <Link href="/shop/wrap-preview" className={styles.navLink}>
              Physics Sandbox
            </Link>
            <Link href="/shop/the-keepsake-case" className={styles.navLink}>
              Back to Product
            </Link>
          </div>
        </div>

        {/* Sticky Master Controls */}
        <div className={styles.toolbar}>
          <div className={styles.toolbarRow}>
            <div className={styles.actionGroup}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={() => {
                  setMasterProgress(null);
                  setPlayAllSignal((n) => n + 1);
                }}
              >
                Play All {visibleStyles.length}
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  setMasterProgress(null);
                  setUnwrapAllSignal((n) => n + 1);
                }}
              >
                Unwrap All
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  setMasterSlider(0);
                  setMasterProgress(0);
                }}
              >
                0% Open
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  setMasterSlider(50);
                  setMasterProgress(0.5);
                }}
              >
                50% Folding
              </button>
              <button
                type="button"
                className={styles.secondaryBtn}
                onClick={() => {
                  setMasterSlider(100);
                  setMasterProgress(1);
                }}
              >
                100% Wrapped
              </button>
            </div>

            <label className={styles.masterScrub}>
              <span className={styles.scrubLabel}>Scrub All {visibleStyles.length}</span>
              <input
                type="range"
                min={0}
                max={100}
                step={1}
                value={masterSlider}
                onChange={(e) => {
                  const pct = Number(e.target.value);
                  setMasterSlider(pct);
                  setMasterProgress(pct / 100);
                }}
              />
              <span className={styles.pct}>{masterSlider}%</span>
            </label>

            <label className={styles.nameField}>
              <span className={styles.scrubLabel}>Pet Name</span>
              <input
                type="text"
                value={petName}
                maxLength={16}
                onChange={(e) => setPetName(e.target.value)}
                placeholder="Cody"
              />
            </label>
          </div>

          <div className={styles.toolbarRow}>
            <div className={styles.filterGroup} role="group" aria-label="Filter wrap category">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={category === cat}
                  className={`${styles.filterBtn}${category === cat ? ` ${styles.filterBtnActive}` : ""}`}
                  onClick={() => setCategory(cat)}
                >
                  {cat === "All" ? `All (${WRAP_STYLE_CATALOG.length})` : cat}
                </button>
              ))}
            </div>

            <div className={styles.paperGroup} role="group" aria-label="Paper texture override">
              <button
                type="button"
                aria-pressed={paperMode === "auto"}
                className={`${styles.paperBtn}${paperMode === "auto" ? ` ${styles.paperBtnActive}` : ""}`}
                onClick={() => setPaperMode("auto")}
              >
                Best Match Paper
              </button>
              {WRAP_PAPERS.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  aria-pressed={paperMode === wp.id}
                  className={`${styles.paperBtn}${paperMode === wp.id ? ` ${styles.paperBtnActive}` : ""}`}
                  onClick={() => setPaperMode(wp.id)}
                  title={wp.name}
                >
                  <span
                    className={styles.paperDot}
                    style={{ backgroundImage: `url(${wp.image})` }}
                    aria-hidden="true"
                  />
                  {wp.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <WrapPaper3DStudio
        petName={petName}
        selectedPaper={paperMode}
        onSelectPaper={(id) => setPaperMode(id)}
      />

      <div className={styles.grid}>
        {visibleStyles.map((meta) => (
          <WrapStyleCard
            key={meta.id}
            meta={meta}
            assets={getAssetsFor(meta)}
            petName={petName}
            masterProgress={masterProgress}
            playAllSignal={playAllSignal}
            unwrapAllSignal={unwrapAllSignal}
            speedMult={1}
            onInspect={setInspected}
          />
        ))}
      </div>

      {inspected && (
        <LargeInspectModal
          meta={inspected}
          assets={getAssetsFor(inspected)}
          petName={petName}
          onClose={() => setInspected(null)}
        />
      )}
    </div>
  );
}
