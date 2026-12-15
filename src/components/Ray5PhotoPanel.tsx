"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_LEVELS,
  DEFAULT_UNSHARP,
  type PrepOptions,
  type PrepReport,
} from "@/lib/photoPrep";
import type { DitherAlgorithm, ImageSettings } from "libopenlaser/project";
import { formatDuration, frameLines } from "@/lib/ray5";
import { photoPreview, planPhoto, readPhotoSize, type PhotoPlan } from "@/lib/ray5-photo";
import { customPresets, type CustomPreset } from "@/lib/ray5-presets";
import { BG_MODELS, hasWebGPU, removeBackground } from "@/lib/ray5-bgremove";
import { intakePhoto } from "@/lib/photoIntake";
import { useRay5 } from "./useRay5";
import { Ray5MachineStatus } from "./Ray5MachineStatus";

const ALGORITHMS: { id: DitherAlgorithm; label: string; hint: string }[] = [
  { id: "floyd-steinberg", label: "Floyd–Steinberg", hint: "Good default for portraits" },
  { id: "atkinson", label: "Atkinson", hint: "Lighter, more contrast, less mud" },
  { id: "jarvis", label: "Jarvis", hint: "Smoother gradients, slower" },
  { id: "stucki", label: "Stucki", hint: "Sharper than Jarvis" },
  { id: "ordered", label: "Ordered", hint: "Visible pattern, very even" },
  { id: "grayscale", label: "Grayscale", hint: "Varies power, not dots — needs a tuned machine" },
  { id: "threshold", label: "Threshold", hint: "Pure black and white, no shading" },
];

const BASE_SETTINGS: ImageSettings = {
  dpi: 254,
  algorithm: "floyd-steinberg",
  threshold: 128,
  brightness: 0,
  contrast: 0,
  gamma: 1,
  invert: false,
  bidirectional: true,
  overscan: 2.5,
  scanAngle: 0,
  passThrough: false,
};

/**
 * Photo engraving with a true proof before it burns.
 *
 * The preview is not an impression of the result — it is the same dither and tone pipeline
 * the toolpath uses, drawn at screen resolution. Burned areas are drawn dark on the pale
 * wood tone they will actually sit on, so a portrait that will come out muddy looks muddy
 * here, while it still costs nothing to fix.
 *
 * This runs as its own job rather than being folded into the order's cut file. Registering
 * a photo against engraved text means one job, one zero point, and that is a change to the
 * approved proof — worth doing deliberately rather than as a side effect of this panel.
 */
export function Ray5PhotoPanel() {
  const ray5 = useRay5();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [file, setFile] = useState<File | null>(null);
  const [pixels, setPixels] = useState<{ width: number; height: number } | null>(null);
  const [widthMm, setWidthMm] = useState(80);
  const [lockAspect, setLockAspect] = useState(true);
  const [heightMm, setHeightMm] = useState(80);
  const [xMm, setXMm] = useState(20);
  const [yMm, setYMm] = useState(20);
  const [speed, setSpeed] = useState(3000);
  const [power, setPower] = useState(40);
  const [minPower, setMinPower] = useState(0);
  const [settings, setSettings] = useState<ImageSettings>(BASE_SETTINGS);
  const [autoLevelsOn, setAutoLevelsOn] = useState(true);
  const [sharpenOn, setSharpenOn] = useState(true);
  const [sharpenAmount, setSharpenAmount] = useState(DEFAULT_UNSHARP.amount);
  const [prepReport, setPrepReport] = useState<PrepReport | null>(null);
  /* Belongs to the machine at a given speed, not to this photo, so it is kept
   * on the bench the way kerf is. */
  const [scanOffset, setScanOffset] = useState<string>(() =>
    typeof window === "undefined" ? "" : window.localStorage.getItem("lp_scan_offset_mm") ?? ""
  );
  const scanOffsetMm = Math.min(1, Math.max(0, Number(scanOffset) || 0));
  /* Memoised on the three values that define it. A fresh object every render
   * would re-proof the photo on every keystroke elsewhere in the panel. */
  const prep: PrepOptions = useMemo(
    () => ({
      levels: autoLevelsOn ? DEFAULT_LEVELS : null,
      unsharp: sharpenOn ? { ...DEFAULT_UNSHARP, amount: sharpenAmount } : null,
    }),
    [autoLevelsOn, sharpenOn, sharpenAmount]
  );
  const [plan, setPlan] = useState<PhotoPlan | null>(null);
  const [busy, setBusy] = useState<
    null | "loading" | "previewing" | "compiling" | "framing" | "burning" | "cutting"
  >(null);
  const [saved, setSaved] = useState<CustomPreset[]>([]);

  // The photo as loaded, and the cut-out derived from it. `file` is what gets burned, so
  // removing the background swaps it — but the original is kept so it can be undone.
  const [original, setOriginal] = useState<File | null>(null);
  const [cutOut, setCutOut] = useState(false);
  const [bgModel, setBgModel] = useState(BG_MODELS[0].id);
  const [bgProgress, setBgProgress] = useState<string | null>(null);
  const [webgpu, setWebgpu] = useState(false);

  useEffect(() => setWebgpu(hasWebGPU()), []);

  useEffect(() => setSaved(customPresets.forOperation("image")), []);

  const onPick = useCallback(
    async (f: File | null) => {
      setCutOut(false);
      setPlan(null);
      if (!f) {
        setFile(null);
        setOriginal(null);
        return setPixels(null);
      }
      setBusy("loading");
      try {
        // A customer's iPhone photo is HEIC, which the engraving decoder cannot read either.
        const intake = await intakePhoto(f);
        URL.revokeObjectURL(intake.previewUrl);
        setFile(intake.file);
        setOriginal(intake.file);
        const size = await readPhotoSize(intake.file);
        setPixels(size);
        // Keep the aspect ratio from the file rather than letting a portrait stretch.
        setHeightMm(Math.round((widthMm * size.height) / size.width));
      } catch (e) {
        setFile(null);
        setOriginal(null);
        ray5.setError(e instanceof Error ? e.message : String(e));
      } finally {
        setBusy(null);
      }
    },
    [widthMm, ray5]
  );

  const setWidth = useCallback(
    (w: number) => {
      setWidthMm(w);
      if (lockAspect && pixels) setHeightMm(Math.round((w * pixels.height) / pixels.width));
      setPlan(null);
    },
    [lockAspect, pixels]
  );

  /** Draws the burn map: dark where the laser fires, bare wood where it does not. */
  const preview = useCallback(async () => {
    if (!file) return;
    setBusy("previewing");
    ray5.setError(null);
    try {
      const { width, height, burn, prep: report } = await photoPreview(
        file,
        settings,
        power,
        minPower,
        widthMm,
        heightMm,
        prep
      );
      setPrepReport(report);
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      const img = ctx.createImageData(width, height);
      for (let i = 0; i < burn.length; i++) {
        // Burn 0 = untouched birch; burn 255 = fully scorched.
        const t = burn[i] / 255;
        img.data[i * 4] = Math.round(222 - t * 180);
        img.data[i * 4 + 1] = Math.round(201 - t * 170);
        img.data[i * 4 + 2] = Math.round(163 - t * 140);
        img.data[i * 4 + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    } catch (e) {
      ray5.setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }, [file, settings, power, minPower, widthMm, heightMm, prep, ray5]);

  // Re-proof whenever anything that changes the burn changes.
  useEffect(() => {
    if (file) void preview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [file, settings, power, minPower, widthMm, heightMm, prep]);

  const cutBackground = useCallback(async () => {
    const source = original;
    if (!source) return;
    setBusy("cutting");
    ray5.setError(null);
    try {
      const png = await removeBackground(source, {
        model: bgModel,
        onProgress: (message, pct) =>
          setBgProgress(pct != null ? `${message} ${Math.round(pct)}%` : message),
      });
      const named = new File([png], source.name.replace(/\.[^.]+$/, "") + "-cutout.png", {
        type: "image/png",
      });
      setFile(named);
      setCutOut(true);
      setPlan(null);
    } catch (e) {
      ray5.setError(
        `Background removal failed: ${e instanceof Error ? e.message : String(e)}`
      );
    } finally {
      setBgProgress(null);
      setBusy(null);
    }
  }, [original, bgModel, ray5]);

  const restoreOriginal = useCallback(() => {
    if (!original) return;
    setFile(original);
    setCutOut(false);
    setPlan(null);
  }, [original]);

  const compile = useCallback(async () => {
    if (!file) return;
    setBusy("compiling");
    ray5.setError(null);
    try {
      const next = await planPhoto({
        blob: file,
        name: file.name,
        widthMm,
        heightMm,
        xMm,
        yMm,
        speed,
        power,
        minPower,
        passes: 1,
        settings,
        prep,
        scanOffsetMm,
      });
      setPlan(next);
    } catch (e) {
      setPlan(null);
      ray5.setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }, [file, widthMm, heightMm, xMm, yMm, speed, power, minPower, settings, ray5]);

  const runFrame = useCallback(async () => {
    if (!plan) return;
    setBusy("framing");
    const lines = await frameLines({ plan: plan.plan, profile: plan.profile });
    if (lines) await ray5.frame(lines);
    setBusy(null);
  }, [plan, ray5]);

  const runBurn = useCallback(async () => {
    if (!plan || plan.blocking.length > 0) return;
    setBusy("burning");
    await ray5.run(plan.plan.gcode, plan.plan.stats.estimatedSeconds);
    setBusy(null);
  }, [plan, ray5]);

  if (ray5.supported === false) {
    return (
      <p className="lp-cut-note">
        This needs Chrome, Edge, Opera or Brave on desktop — this browser has no Web Serial.
      </p>
    );
  }

  const working = busy !== null || ray5.connecting;
  const update = (patch: Partial<ImageSettings>) => {
    setSettings({ ...settings, ...patch });
    setPlan(null);
  };

  return (
    <div className="lp-ray5">
      <Ray5MachineStatus ray5={ray5} title="Photo engrave" />

      <div className="lp-cut-row" style={{ marginTop: 12 }}>
        <label>
          <span>Photo</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/bmp,image/gif,image/heic,image/heif,.heic,.heif"
            onChange={(e) => void onPick(e.target.files?.[0] ?? null)}
          />
        </label>
        <label>
          <span>Width (mm)</span>
          <input type="number" min={5} max={400} value={widthMm} onChange={(e) => setWidth(Number(e.target.value) || 10)} />
        </label>
        <label>
          <span>Height (mm)</span>
          <input
            type="number"
            min={5}
            max={400}
            value={heightMm}
            disabled={lockAspect}
            onChange={(e) => { setHeightMm(Number(e.target.value) || 10); setPlan(null); }}
          />
        </label>
        <label>
          <span>Lock aspect</span>
          <input type="checkbox" checked={lockAspect} onChange={(e) => setLockAspect(e.target.checked)} />
        </label>
        <label>
          <span>X on bed (mm)</span>
          <input type="number" min={0} max={400} value={xMm} onChange={(e) => { setXMm(Number(e.target.value) || 0); setPlan(null); }} />
        </label>
        <label>
          <span>Y on bed (mm)</span>
          <input type="number" min={0} max={400} value={yMm} onChange={(e) => { setYMm(Number(e.target.value) || 0); setPlan(null); }} />
        </label>
      </div>

      <div className="lp-cut-row">
        <label>
          <span>Dither</span>
          <select value={settings.algorithm} onChange={(e) => update({ algorithm: e.target.value as DitherAlgorithm })}>
            {ALGORITHMS.map((a) => (
              <option key={a.id} value={a.id}>{a.label} — {a.hint}</option>
            ))}
          </select>
        </label>
        <label>
          <span>DPI</span>
          <input type="number" min={100} max={600} step={10} value={settings.dpi} onChange={(e) => update({ dpi: Number(e.target.value) || 254 })} />
        </label>
        <label>
          <span>Speed (mm/min)</span>
          <input type="number" min={100} max={20000} value={speed} onChange={(e) => { setSpeed(Number(e.target.value) || 3000); setPlan(null); }} />
        </label>
        <label>
          <span>Power %</span>
          <input type="number" min={1} max={100} value={power} onChange={(e) => { setPower(Number(e.target.value) || 40); setPlan(null); }} />
        </label>
        {settings.algorithm === "grayscale" && (
          <label>
            <span>Min power %</span>
            <input type="number" min={0} max={100} value={minPower} onChange={(e) => { setMinPower(Number(e.target.value) || 0); setPlan(null); }} />
          </label>
        )}
        <label>
          <span>Contrast</span>
          <input type="range" min={-100} max={100} value={settings.contrast} onChange={(e) => update({ contrast: Number(e.target.value) })} />
        </label>
        <label>
          <span>Brightness</span>
          <input type="range" min={-100} max={100} value={settings.brightness} onChange={(e) => update({ brightness: Number(e.target.value) })} />
        </label>
        <label>
          <span>Gamma</span>
          <input type="range" min={0.1} max={3} step={0.05} value={settings.gamma} onChange={(e) => update({ gamma: Number(e.target.value) })} />
        </label>
      </div>

      {/* These two run before the dither. Gamma, brightness and contrast above are
          the right knobs once a picture is in range; these are what get it there. */}
      <div className="lp-cut-row">
        <label className="lp-ray5-check">
          <input
            type="checkbox"
            checked={autoLevelsOn}
            onChange={(e) => {
              setAutoLevelsOn(e.target.checked);
              setPlan(null);
            }}
          />
          <span>Auto levels</span>
        </label>
        <label className="lp-ray5-check">
          <input
            type="checkbox"
            checked={sharpenOn}
            onChange={(e) => {
              setSharpenOn(e.target.checked);
              setPlan(null);
            }}
          />
          <span>Sharpen</span>
        </label>
        <label>
          <span>Sharpen amount</span>
          <input
            type="range"
            min={0}
            max={1.2}
            step={0.05}
            value={sharpenAmount}
            disabled={!sharpenOn}
            onChange={(e) => {
              setSharpenAmount(Number(e.target.value));
              setPlan(null);
            }}
          />
        </label>
      </div>

      <div className="lp-cut-row">
        <label>
          <span>Scan offset mm</span>
          <input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={scanOffset}
            onChange={(e) => {
              setScanOffset(e.target.value);
              setPlan(null);
              if (typeof window !== "undefined") {
                window.localStorage.setItem("lp_scan_offset_mm", e.target.value);
              }
            }}
            placeholder="0"
          />
        </label>
      </div>

      <p className="lp-cut-note">
        Burn a solid block and look along the edges. If they read doubled or embossed, that is
        the head lagging on alternate passes — measure the width of the ghosting and enter it
        here. It grows with speed, so it belongs to a speed as much as to the machine. Nothing
        is corrected at 0.
        {plan && plan.scan.shifted > 0
          ? ` Last compile moved ${plan.scan.shifted.toLocaleString()} rows.`
          : ""}
      </p>

      {prepReport && prepReport.levelsApplied && (
        <p className="lp-cut-note">
          {prepReport.alreadyFullRange
            ? "This photo already uses the full tonal range, so auto levels changed nothing."
            : `Auto levels took black from ${prepReport.black} and white from ${prepReport.white} ` +
              `out to the full range. Near-white is forced to bare wood so the grain is not stippled.`}
        </p>
      )}

      {saved.length > 0 && (
        <p className="lp-cut-note">
          Your saved photo settings:{" "}
          {saved.map((p) => (
            <button
              key={p.id}
              type="button"
              className="lp-ray5-chip"
              onClick={() => {
                setSpeed(p.speed);
                setPower(p.power);
                if (p.dpi) update({ dpi: p.dpi });
                setPlan(null);
              }}
            >
              {p.material} · {p.speed}/{p.power}%
            </button>
          ))}
        </p>
      )}

      {original && (
        <div className="lp-ray5-bg">
          <div className="lp-cut-row">
            <label>
              <span>Background removal</span>
              <select value={bgModel} onChange={(e) => setBgModel(e.target.value)} disabled={cutOut}>
                {BG_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label} — {m.licence} · {m.sizeNote}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="lp-cut-note">
            {BG_MODELS.find((m) => m.id === bgModel)?.caveat}{" "}
            {webgpu
              ? "WebGPU is available on this machine."
              : "No WebGPU here, so this runs on WASM — slower, and BiRefNet may not fit."}{" "}
            Runs on your machine; the photo is never uploaded anywhere.
          </p>
          {bgProgress && <p className="lp-cut-note">{bgProgress}</p>}
          <div className="lp-cut-actions">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={cutBackground}
              disabled={working || cutOut}
            >
              {busy === "cutting" ? "Cutting out…" : cutOut ? "Background removed" : "Remove background"}
            </button>
            {cutOut && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={restoreOriginal} disabled={working}>
                Undo — use the original
              </button>
            )}
          </div>
        </div>
      )}

      <div className="lp-ray5-proof">
        <span className="lp-ray5-proof-label">
          What will actually burn {pixels ? `· source ${pixels.width}×${pixels.height} px` : ""}
          {cutOut ? " · background removed" : ""}
        </span>
        <canvas ref={canvasRef} className="lp-ray5-canvas" />
        {!file && <p className="lp-cut-note">Choose a photo to see the proof.</p>}
      </div>

      {plan && (
        <div className="lp-ray5-plan">
          <p>
            <strong>{plan.plan.gcode.length.toLocaleString()}</strong> lines ·{" "}
            <strong>{formatDuration(plan.plan.stats.estimatedSeconds)}</strong> estimated ·{" "}
            {widthMm} × {heightMm} mm at {settings.dpi} DPI
          </p>
        </div>
      )}
      {plan?.blocking.map((m) => (
        <p key={m} className="lp-cut-warn">Will not burn: {m}</p>
      ))}
      {plan?.advisory.map((m) => (
        <p key={m} className="lp-cut-note">{m}</p>
      ))}

      <div className="lp-cut-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={compile} disabled={!file || working}>
          {busy === "compiling" ? "Compiling…" : plan ? "Recompile" : "1 · Compile G-code"}
        </button>
        {!ray5.connected ? (
          <button type="button" className="btn btn-ghost btn-sm" onClick={ray5.connect} disabled={working}>
            {ray5.connecting ? "Connecting…" : "2 · Connect over USB"}
          </button>
        ) : (
          <button type="button" className="btn btn-ghost btn-sm" onClick={ray5.disconnect} disabled={ray5.moving}>
            Disconnect
          </button>
        )}
        <button type="button" className="btn btn-ghost btn-sm" onClick={runFrame} disabled={!ray5.connected || !plan || working}>
          {busy === "framing" ? "Framing…" : "3 · Frame outline"}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={runBurn}
          disabled={!ray5.connected || !plan || plan.blocking.length > 0 || ray5.settingsBlocked || working}
        >
          {busy === "burning" ? "Burning…" : "4 · Burn photo"}
        </button>
        <button type="button" className="btn btn-sm lp-ray5-stop" onClick={ray5.stop} disabled={!ray5.canStop}>
          Stop
        </button>
      </div>

      <p className="lp-cut-note">
        Crop the background out before loading — a burned-in rectangle around the head is the
        tell of an amateur job, and bare wood is the only white you get. Photo engraving is slow:
        check the estimate before you promise a turnaround.
      </p>
    </div>
  );
}
