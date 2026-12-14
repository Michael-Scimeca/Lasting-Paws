"use client";

import { useEffect, useState, type RefObject } from "react";
import {
  DEFAULT_SHOP_VIDEO_CONFIG,
  SHOP_VIDEO_PRESETS,
  VIDEO_WALL_HEX,
  type ContentHAlign,
  type ContentVAlign,
  type ShopVideoConfig,
  type TintBlendMode,
  type VideoAspect,
  type VideoBlendMode,
  type VideoFit,
  type VideoHeightMode,
  type VideoWidthMode,
} from "@/lib/shopVideoConfig";

type TabId = "size" | "video" | "color" | "overlay" | "text";

const TABS: { id: TabId; label: string }[] = [
  { id: "size", label: "Size" },
  { id: "video", label: "Video" },
  { id: "color", label: "Color/FX" },
  { id: "overlay", label: "Overlay" },
  { id: "text", label: "Text" },
];

const QUICK_SWATCHES = [
  VIDEO_WALL_HEX,
  "#C9C3B3",
  "#B7AC93",
  "#141715",
  "#1F2321",
  "#282D2A",
  "#B8924A",
  "#EDE4D6",
];

interface Props {
  config: ShopVideoConfig;
  onChange: (next: ShopVideoConfig) => void;
  videoRef: RefObject<HTMLVideoElement | null>;
  paused: boolean;
  onTogglePause: () => void;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
}

export function ShopVideoStudio({
  config,
  onChange,
  videoRef,
  paused,
  onTogglePause,
  open: controlledOpen,
  onOpenChange,
}: Props) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(true);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved = typeof next === "function" ? next(open) : next;
    if (onOpenChange) onOpenChange(resolved);
    else setUncontrolledOpen(resolved);
  };
  const [tab, setTab] = useState<TabId>("video");
  const [copied, setCopied] = useState(false);
  const [copiedCss, setCopiedCss] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const patch = (partial: Partial<ShopVideoConfig>) => {
    onChange({ ...config, ...partial });
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onTime = () => setCurrentTime(v.currentTime || 0);
    const onMeta = () => setDuration(v.duration || 0);
    onMeta();
    onTime();
    v.addEventListener("timeupdate", onTime);
    v.addEventListener("loadedmetadata", onMeta);
    v.addEventListener("durationchange", onMeta);
    return () => {
      v.removeEventListener("timeupdate", onTime);
      v.removeEventListener("loadedmetadata", onMeta);
      v.removeEventListener("durationchange", onMeta);
    };
  }, [videoRef]);

  const handleScrub = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = sec;
    setCurrentTime(sec);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(config, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyCss = async () => {
    const css = [
      `.lp-hero-bleed-split {`,
      `  grid-template-columns: minmax(320px, ${config.splitLeftVw}vw) 1fr;`,
      config.heightMode === "px"
        ? `  height: ${config.heightPx}px;`
        : config.heightMode === "vh"
        ? `  min-height: ${config.heightVh}vh;`
        : `  /* video aspect-ratio: ${config.aspectRatio} */`,
      `}`,
      `.lp-hero-bleed-right {`,
      `  background-color: ${config.bgColor};`,
      ...(config.heightMode === "aspect" ? [`  aspect-ratio: ${config.aspectRatio};`] : []),
      `}`,
      `.lp-shop-video-bg {`,
      `  object-fit: ${config.objectFit};`,
      `  object-position: ${config.focalX}% ${config.focalY}%;`,
      `  transform: translate3d(${config.offsetX}px, ${config.offsetY}px, 0) scale(${config.flipX ? -config.scale : config.scale}, ${config.scale}) rotate(${config.rotateDeg}deg);`,
      `}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(css);
      setCopiedCss(true);
      window.setTimeout(() => setCopiedCss(false), 1800);
    } catch {}
  };

  const handleReset = () => {
    onChange({ ...DEFAULT_SHOP_VIDEO_CONFIG });
  };

  const sampleEdgeColor = (side: "left" | "right") => {
    const v = videoRef.current;
    if (!v || v.videoWidth === 0 || v.videoHeight === 0) {
      patch({ bgColor: VIDEO_WALL_HEX, syncBgFilter: true });
      return;
    }
    try {
      const w = 160;
      const h = 90;
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(v, 0, 0, w, h);
      const sx = side === "left" ? 0 : w - 8;
      const img = ctx.getImageData(sx, 10, 8, h - 20).data;
      const rs: number[] = [];
      const gs: number[] = [];
      const bs: number[] = [];
      for (let i = 0; i < img.length; i += 4) {
        rs.push(img[i]);
        gs.push(img[i + 1]);
        bs.push(img[i + 2]);
      }
      const med = (arr: number[]) => {
        arr.sort((a, b) => a - b);
        return arr[Math.floor(arr.length / 2)] ?? 0;
      };
      const hex =
        "#" +
        [med(rs), med(gs), med(bs)]
          .map((n) => n.toString(16).padStart(2, "0"))
          .join("")
          .toUpperCase();
      patch({
        bgColor: hex,
        syncBgFilter: true,
        ...(side === "right"
          ? { featherRight: Math.max(config.featherRight, 16) }
          : { featherLeft: Math.max(config.featherLeft, 16) }),
      });
    } catch {
      patch({ bgColor: VIDEO_WALL_HEX, syncBgFilter: true });
    }
  };

  return (
    <>
      <button
        type="button"
        className={`lp-vstudio-launcher${open ? " is-open" : ""}`}
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {open ? "Close Video Studio" : "Video Studio"}
      </button>

      {open && (
        <aside className="lp-vstudio-panel" aria-label="Hero video controls">
          <div className="lp-vstudio-header">
            <div>
              <strong>Hero Video Studio</strong>
              <span>Live controls · auto-saved</span>
            </div>
            <div className="lp-vstudio-header-actions">
              <button type="button" className="lp-vstudio-mini-btn" onClick={handleCopyCss}>
                {copiedCss ? "Copied!" : "Copy CSS"}
              </button>
              <button type="button" className="lp-vstudio-mini-btn" onClick={handleCopy}>
                {copied ? "Copied!" : "JSON"}
              </button>
              <button type="button" className="lp-vstudio-mini-btn" onClick={handleReset}>
                Reset
              </button>
              <button
                type="button"
                className="lp-vstudio-close"
                onClick={() => setOpen(false)}
                aria-label="Close Video Studio"
              >
                ×
              </button>
            </div>
          </div>

          {/* Quick presets */}
          <div className="lp-vstudio-presets">
            {SHOP_VIDEO_PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                className="lp-vstudio-preset-btn"
                onClick={() => onChange({ ...config, ...preset.patch })}
              >
                {preset.name}
              </button>
            ))}
          </div>

          {/* Section tabs */}
          <div className="lp-vstudio-tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                className={`lp-vstudio-tab${tab === t.id ? " is-active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="lp-vstudio-body">
            {tab === "size" && (
              <>
                <Slider
                  label="Left Panel Split Width"
                  value={config.splitLeftVw}
                  min={30}
                  max={58}
                  step={1}
                  unit="vw"
                  onChange={(v) => patch({ splitLeftVw: v })}
                />

                <Field label="Height Mode">
                  <Segmented<VideoHeightMode>
                    value={config.heightMode}
                    options={[
                      { value: "vh", label: "Viewport vh" },
                      { value: "px", label: "Fixed px" },
                      { value: "aspect", label: "Aspect" },
                    ]}
                    onChange={(v) => patch({ heightMode: v })}
                  />
                </Field>

                {config.heightMode === "vh" && (
                  <Slider
                    label="Hero Height"
                    value={config.heightVh}
                    min={25}
                    max={100}
                    step={1}
                    unit="vh"
                    onChange={(v) => patch({ heightVh: v })}
                  />
                )}

                {config.heightMode === "px" && (
                  <Slider
                    label="Hero Height"
                    value={config.heightPx}
                    min={220}
                    max={1100}
                    step={10}
                    unit="px"
                    onChange={(v) => patch({ heightPx: v })}
                  />
                )}

                {config.heightMode === "aspect" && (
                  <Field label="Aspect Ratio">
                    <Segmented<VideoAspect>
                      value={config.aspectRatio}
                      options={[
                        { value: "16/9", label: "16:9" },
                        { value: "21/9", label: "21:9" },
                        { value: "2/1", label: "2:1" },
                        { value: "3/1", label: "3:1" },
                        { value: "4/3", label: "4:3" },
                      ]}
                      onChange={(v) => patch({ aspectRatio: v })}
                    />
                  </Field>
                )}

                <Toggle
                  label="Bleed Behind Top Header"
                  checked={config.bleedBehindHeader}
                  onChange={(v) => patch({ bleedBehindHeader: v })}
                />

                <Slider
                  label="Padding Top"
                  value={config.paddingTop}
                  min={0}
                  max={280}
                  step={4}
                  unit="px"
                  onChange={(v) => patch({ paddingTop: v })}
                />
                <Slider
                  label="Padding Bottom"
                  value={config.paddingBottom}
                  min={0}
                  max={240}
                  step={4}
                  unit="px"
                  onChange={(v) => patch({ paddingBottom: v })}
                />
                <Slider
                  label="Corner Radius"
                  value={config.borderRadius}
                  min={0}
                  max={36}
                  step={1}
                  unit="px"
                  onChange={(v) => patch({ borderRadius: v })}
                />

                <Toggle
                  label="Bottom Border Line"
                  checked={config.showBottomBorder}
                  onChange={(v) => patch({ showBottomBorder: v })}
                />
                {config.showBottomBorder && (
                  <ColorField
                    label="Bottom Border Color"
                    value={config.bottomBorderColor}
                    onChange={(v) => patch({ bottomBorderColor: v })}
                  />
                )}
              </>
            )}

            {tab === "video" && (
              <>
                <div className="lp-vstudio-playback-bar">
                  <button
                    type="button"
                    className="lp-vstudio-play-btn"
                    onClick={onTogglePause}
                  >
                    {paused ? "Play" : "Pause"}
                  </button>
                  <button
                    type="button"
                    className="lp-vstudio-mini-btn"
                    onClick={() => handleScrub(0)}
                  >
                    Restart
                  </button>
                  <span className="lp-vstudio-time">
                    {currentTime.toFixed(1)}s / {duration ? duration.toFixed(1) : "—"}s
                  </span>
                </div>

                {duration > 0 && (
                  <Slider
                    label="Timeline Position"
                    value={Number(currentTime.toFixed(2))}
                    min={0}
                    max={Number(duration.toFixed(2))}
                    step={0.05}
                    unit="s"
                    onChange={handleScrub}
                  />
                )}

                <Slider
                  label="Playback Speed"
                  value={config.playbackRate}
                  min={0.25}
                  max={2}
                  step={0.05}
                  unit="×"
                  onChange={(v) => patch({ playbackRate: v })}
                />

                <div className="lp-vstudio-toggle-row">
                  <Toggle
                    label="Loop"
                    checked={config.loop}
                    onChange={(v) => patch({ loop: v })}
                  />
                  <Toggle
                    label="Muted"
                    checked={config.muted}
                    onChange={(v) => patch({ muted: v })}
                  />
                  <Toggle
                    label="Show Pause Btn"
                    checked={config.showPauseButton}
                    onChange={(v) => patch({ showPauseButton: v })}
                  />
                </div>

                <Field label="CSS object-fit">
                  <Segmented<VideoFit>
                    value={config.objectFit}
                    options={[
                      { value: "cover", label: "cover" },
                      { value: "contain", label: "contain" },
                      { value: "fill", label: "fill" },
                      { value: "none", label: "none" },
                      { value: "scale-down", label: "scale-down" },
                    ]}
                    onChange={(v) => patch({ objectFit: v })}
                  />
                </Field>

                <div className="lp-vstudio-css-readout">
                  <code>
                    object-fit: <b>{config.objectFit}</b>; object-position:{" "}
                    <b>
                      {config.focalX}% {config.focalY}%
                    </b>
                    ;
                  </code>
                </div>

                <Slider
                  label="Left Panel Width (Split)"
                  value={config.splitLeftVw}
                  min={30}
                  max={58}
                  step={1}
                  unit="vw"
                  onChange={(v) => patch({ splitLeftVw: v })}
                />

                <Slider
                  label="Focal X"
                  value={config.focalX}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ focalX: v })}
                />
                <Slider
                  label="Focal Y"
                  value={config.focalY}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ focalY: v })}
                />
                <Slider
                  label="Zoom / Scale"
                  value={config.scale}
                  min={0.5}
                  max={2.5}
                  step={0.02}
                  unit="×"
                  onChange={(v) => patch({ scale: v })}
                />
                <Slider
                  label="Offset X"
                  value={config.offsetX}
                  min={-300}
                  max={300}
                  step={2}
                  unit="px"
                  onChange={(v) => patch({ offsetX: v })}
                />
                <Slider
                  label="Offset Y"
                  value={config.offsetY}
                  min={-300}
                  max={300}
                  step={2}
                  unit="px"
                  onChange={(v) => patch({ offsetY: v })}
                />
                <Slider
                  label="Rotate"
                  value={config.rotateDeg}
                  min={-15}
                  max={15}
                  step={0.5}
                  unit="°"
                  onChange={(v) => patch({ rotateDeg: v })}
                />
                <Toggle
                  label="Flip Horizontal"
                  checked={config.flipX}
                  onChange={(v) => patch({ flipX: v })}
                />

                <hr className="lp-vstudio-hr" />
                <div className="lp-vstudio-field">
                  <span className="lp-vstudio-label">Seamless Edge Blend</span>
                  <div className="lp-vstudio-seg">
                    <button type="button" onClick={() => sampleEdgeColor("right")}>
                      Match Right Edge
                    </button>
                    <button type="button" onClick={() => sampleEdgeColor("left")}>
                      Match Left Edge
                    </button>
                  </div>
                </div>
                <Slider
                  label="Feather Right Edge"
                  value={config.featherRight}
                  min={0}
                  max={45}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ featherRight: v })}
                />
                <Slider
                  label="Feather Left Edge"
                  value={config.featherLeft}
                  min={0}
                  max={45}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ featherLeft: v })}
                />
                <Slider
                  label="Feather Top Edge"
                  value={config.featherTop}
                  min={0}
                  max={45}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ featherTop: v })}
                />
                <Slider
                  label="Feather Bottom Edge"
                  value={config.featherBottom}
                  min={0}
                  max={45}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ featherBottom: v })}
                />
              </>
            )}

            {tab === "color" && (
              <>
                <div className="lp-vstudio-field">
                  <span className="lp-vstudio-label">Auto-Match Video Wall</span>
                  <div className="lp-vstudio-seg">
                    <button type="button" onClick={() => sampleEdgeColor("right")}>
                      Sample Right Wall
                    </button>
                    <button type="button" onClick={() => sampleEdgeColor("left")}>
                      Sample Left Wall
                    </button>
                  </div>
                </div>
                <ColorField
                  label="Background Color (Behind Video)"
                  value={config.bgColor}
                  onChange={(v) => patch({ bgColor: v })}
                />
                <Toggle
                  label="Sync Color Grading to Background"
                  checked={config.syncBgFilter}
                  onChange={(v) => patch({ syncBgFilter: v })}
                />
                <Slider
                  label="Video Opacity"
                  value={config.videoOpacity}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ videoOpacity: v })}
                />
                <Field label="Video Blend Mode">
                  <select
                    className="lp-vstudio-select"
                    value={config.videoBlendMode}
                    onChange={(e) =>
                      patch({ videoBlendMode: e.target.value as VideoBlendMode })
                    }
                  >
                    <option value="normal">Normal</option>
                    <option value="multiply">Multiply</option>
                    <option value="screen">Screen</option>
                    <option value="overlay">Overlay</option>
                    <option value="darken">Darken</option>
                    <option value="lighten">Lighten</option>
                    <option value="soft-light">Soft Light</option>
                    <option value="luminosity">Luminosity</option>
                  </select>
                </Field>

                <hr className="lp-vstudio-hr" />

                <Slider
                  label="Brightness"
                  value={config.brightness}
                  min={20}
                  max={180}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ brightness: v })}
                />
                <Slider
                  label="Contrast"
                  value={config.contrast}
                  min={40}
                  max={180}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ contrast: v })}
                />
                <Slider
                  label="Saturation"
                  value={config.saturate}
                  min={0}
                  max={200}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ saturate: v })}
                />
                <Slider
                  label="Blur"
                  value={config.blurPx}
                  min={0}
                  max={20}
                  step={0.5}
                  unit="px"
                  onChange={(v) => patch({ blurPx: v })}
                />
                <Slider
                  label="Sepia"
                  value={config.sepia}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ sepia: v })}
                />
                <Slider
                  label="Grayscale"
                  value={config.grayscale}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ grayscale: v })}
                />
                <Slider
                  label="Hue Rotate"
                  value={config.hueRotateDeg}
                  min={-180}
                  max={180}
                  step={2}
                  unit="°"
                  onChange={(v) => patch({ hueRotateDeg: v })}
                />
              </>
            )}

            {tab === "overlay" && (
              <>
                <ColorField
                  label="Scrim Gradient Color"
                  value={config.scrimColor}
                  onChange={(v) => patch({ scrimColor: v })}
                />
                <Slider
                  label="Top Scrim Opacity"
                  value={config.scrimTopOpacity}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ scrimTopOpacity: v })}
                />
                <Slider
                  label="Middle Scrim Opacity"
                  value={config.scrimMidOpacity}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ scrimMidOpacity: v })}
                />
                <Slider
                  label="Bottom Scrim Opacity"
                  value={config.scrimBottomOpacity}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ scrimBottomOpacity: v })}
                />
                <Toggle
                  label="Fade Bottom Into Page BG"
                  checked={config.fadeToPageBg}
                  onChange={(v) => patch({ fadeToPageBg: v })}
                />

                <hr className="lp-vstudio-hr" />

                <ColorField
                  label="Color Tint Wash"
                  value={config.tintColor}
                  onChange={(v) => patch({ tintColor: v })}
                />
                <Slider
                  label="Color Tint Opacity"
                  value={config.tintOpacity}
                  min={0}
                  max={85}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ tintOpacity: v })}
                />
                <Field label="Tint Blend Mode">
                  <select
                    className="lp-vstudio-select"
                    value={config.tintBlendMode}
                    onChange={(e) =>
                      patch({ tintBlendMode: e.target.value as TintBlendMode })
                    }
                  >
                    <option value="normal">Normal</option>
                    <option value="multiply">Multiply</option>
                    <option value="overlay">Overlay</option>
                    <option value="soft-light">Soft Light</option>
                    <option value="color">Color</option>
                  </select>
                </Field>

                <hr className="lp-vstudio-hr" />

                <Slider
                  label="Radial Edge Vignette"
                  value={config.vignetteOpacity}
                  min={0}
                  max={90}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ vignetteOpacity: v })}
                />
              </>
            )}

            {tab === "text" && (
              <>
                <Toggle
                  label="Show Headline & Copy on Video"
                  checked={config.showOverlayText}
                  onChange={(v) => patch({ showOverlayText: v })}
                />
                <Toggle
                  label="Show Trust Badges"
                  checked={config.showTrustBadges}
                  onChange={(v) => patch({ showTrustBadges: v })}
                />

                <Field label="Vertical Alignment">
                  <Segmented<ContentVAlign>
                    value={config.contentVAlign}
                    options={[
                      { value: "flex-start", label: "Top" },
                      { value: "center", label: "Center" },
                      { value: "flex-end", label: "Bottom" },
                    ]}
                    onChange={(v) => patch({ contentVAlign: v })}
                  />
                </Field>

                <Field label="Horizontal Alignment">
                  <Segmented<ContentHAlign>
                    value={config.contentHAlign}
                    options={[
                      { value: "left", label: "Left" },
                      { value: "center", label: "Center" },
                      { value: "right", label: "Right" },
                    ]}
                    onChange={(v) => patch({ contentHAlign: v })}
                  />
                </Field>

                <Slider
                  label="Headline Size"
                  value={config.headlineSizeRem}
                  min={1.8}
                  max={6.0}
                  step={0.1}
                  unit="rem"
                  onChange={(v) => patch({ headlineSizeRem: v })}
                />

                <ColorField
                  label="Headline Color"
                  value={config.headlineColor}
                  onChange={(v) => patch({ headlineColor: v })}
                />
                <ColorField
                  label="Accent Word Color"
                  value={config.accentColor}
                  onChange={(v) => patch({ accentColor: v })}
                />
                <Slider
                  label="Subtitle Opacity"
                  value={config.subtitleOpacity}
                  min={0}
                  max={100}
                  step={1}
                  unit="%"
                  onChange={(v) => patch({ subtitleOpacity: v })}
                />
              </>
            )}
          </div>
        </aside>
      )}
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="lp-vstudio-field">
      <span className="lp-vstudio-label">{label}</span>
      {children}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="lp-vstudio-slider">
      <span className="lp-vstudio-slider-top">
        <span className="lp-vstudio-label">{label}</span>
        <span className="lp-vstudio-val">
          {value}
          {unit}
        </span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="lp-vstudio-toggle">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span>{label}</span>
    </label>
  );
}

function ColorField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="lp-vstudio-field">
      <span className="lp-vstudio-label">{label}</span>
      <div className="lp-vstudio-color-row">
        <input
          type="color"
          value={value.startsWith("#") && value.length === 7 ? value : "#1F2321"}
          onChange={(e) => onChange(e.target.value)}
          className="lp-vstudio-color-picker"
        />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="lp-vstudio-hex-input"
          spellCheck={false}
        />
      </div>
      <div className="lp-vstudio-swatches">
        {QUICK_SWATCHES.map((hex) => (
          <button
            key={hex}
            type="button"
            className={`lp-vstudio-swatch${value.toLowerCase() === hex.toLowerCase() ? " is-active" : ""}`}
            style={{ background: hex }}
            title={hex}
            aria-label={`Use color ${hex}`}
            onClick={() => onChange(hex)}
          />
        ))}
      </div>
    </div>
  );
}

function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="lp-vstudio-seg">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          className={value === o.value ? "is-active" : undefined}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
