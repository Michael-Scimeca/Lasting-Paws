"use client";

import { useCallback, useState } from "react";
import {
  buildKerfComb,
  DEFAULT_KERF_COMB,
  kerfFromComb,
  kerfsAcross,
  type KerfCombOptions,
  type KerfCombResult,
} from "@/lib/ray5-kerfcomb";
import { formatDuration, frameLines } from "@/lib/ray5";
import { useRay5 } from "./useRay5";
import { Ray5MachineStatus } from "./Ray5MachineStatus";

/**
 * Cuts a comb so kerf can be measured, then turns the measurement into the number
 * the cut files use.
 *
 * The cut-file panel offers a kerf box, and a kerf box with nothing behind it is an
 * invitation to type 0.2 because it sounds about right. This is the other half: cut
 * the comb on the stock actually being used, measure it, and the number it works out
 * is the one stored. It changes with the material and with focus, so it is worth
 * re-cutting whenever either does.
 */
export function Ray5KerfCombPanel() {
  const ray5 = useRay5();
  const [opts, setOpts] = useState<KerfCombOptions>(DEFAULT_KERF_COMB);
  const [comb, setComb] = useState<KerfCombResult | null>(null);
  const [busy, setBusy] = useState<null | "building" | "framing" | "cutting">(null);
  const [measured, setMeasured] = useState("");
  const [stored, setStored] = useState<string | null>(() =>
    typeof window === "undefined" ? null : window.localStorage.getItem("lp_kerf_mm")
  );

  const build = useCallback(async () => {
    setBusy("building");
    ray5.setError(null);
    try {
      setComb(await buildKerfComb(opts));
    } catch (e) {
      setComb(null);
      ray5.setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }, [opts, ray5]);

  const runFrame = useCallback(async () => {
    if (!comb) return;
    setBusy("framing");
    const lines = await frameLines({ plan: comb.plan, profile: comb.profile });
    if (lines) await ray5.frame(lines);
    setBusy(null);
  }, [comb, ray5]);

  const runCut = useCallback(async () => {
    if (!comb || comb.blocking.length > 0) return;
    setBusy("cutting");
    await ray5.run(comb.plan.gcode, comb.plan.stats.estimatedSeconds);
    setBusy(null);
  }, [comb, ray5]);

  if (ray5.supported === false) {
    return (
      <p className="lp-cut-note">
        This needs Chrome, Edge, Opera or Brave on desktop — this browser has no Web Serial.
      </p>
    );
  }

  const working = busy !== null || ray5.connecting;
  const set = (patch: Partial<KerfCombOptions>) => {
    setOpts({ ...opts, ...patch });
    setComb(null);
  };

  const result = measured.trim()
    ? kerfFromComb(opts.spanMm, Number(measured), opts.cuts)
    : null;
  const kerfMm = result && "kerfMm" in result ? result.kerfMm : null;

  return (
    <div className="lp-ray5">
      <Ray5MachineStatus ray5={ray5} title="Kerf comb" />

      <div className="lp-cut-row" style={{ marginTop: 12 }}>
        <label>
          <span>Span mm</span>
          <input
            type="number"
            min={20}
            max={350}
            value={opts.spanMm}
            onChange={(e) => set({ spanMm: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Bar depth mm</span>
          <input
            type="number"
            min={5}
            max={60}
            value={opts.barMm}
            onChange={(e) => set({ barMm: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Cuts</span>
          <input
            type="number"
            min={1}
            max={30}
            value={opts.cuts}
            onChange={(e) => set({ cuts: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Speed mm/min</span>
          <input
            type="number"
            min={50}
            max={6000}
            value={opts.speed}
            onChange={(e) => set({ speed: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Power %</span>
          <input
            type="number"
            min={1}
            max={100}
            value={opts.power}
            onChange={(e) => set({ power: Number(e.target.value) })}
          />
        </label>
        <label>
          <span>Passes</span>
          <input
            type="number"
            min={1}
            max={8}
            value={opts.passes}
            onChange={(e) => set({ passes: Number(e.target.value) })}
          />
        </label>
      </div>

      {comb && (
        <p className="lp-ray5-plan">
          {opts.cuts + 1} pieces · {comb.widthMm.toFixed(0)} × {comb.heightMm.toFixed(0)} mm ·{" "}
          {comb.plan.gcode.length.toLocaleString()} lines ·{" "}
          {formatDuration(comb.plan.stats.estimatedSeconds)} estimated
        </p>
      )}
      {comb?.blocking.map((m) => (
        <p key={m} className="lp-cut-warn">
          Will not cut: {m}
        </p>
      ))}

      <div className="lp-cut-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={build} disabled={working}>
          {busy === "building" ? "Building…" : comb ? "Rebuild comb" : "1 · Build comb"}
        </button>
        {!ray5.connected ? (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={ray5.connect}
            disabled={working}
          >
            {ray5.connecting ? "Connecting…" : "2 · Connect over USB"}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={ray5.disconnect}
            disabled={ray5.moving}
          >
            Disconnect
          </button>
        )}
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={runFrame}
          disabled={!ray5.connected || !comb || working}
        >
          3 · Frame outline
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={runCut}
          disabled={
            !ray5.connected ||
            !comb ||
            (comb?.blocking.length ?? 0) > 0 ||
            ray5.settingsBlocked ||
            working
          }
        >
          {busy === "cutting" ? "Cutting…" : "4 · Cut comb"}
        </button>
        <button
          type="button"
          className="btn btn-sm lp-ray5-stop"
          onClick={ray5.stop}
          disabled={!ray5.canStop}
        >
          Stop
        </button>
      </div>

      <p className="lp-cut-note">
        Cut it on the stock you actually use, push the {opts.cuts + 1} pieces tight against a
        straight edge, and measure across the outside of the end two. Every cut took one kerf
        out of the {opts.spanMm} mm it was drawn at, and the two ends lost half a kerf each, so
        dividing by {kerfsAcross(opts.cuts)} turns an ordinary caliper reading into a figure good
        to about a hundredth of a millimetre.
      </p>

      <div className="lp-cut-row">
        <label>
          <span>Measured span mm</span>
          <input
            type="number"
            step={0.01}
            min={0}
            value={measured}
            onChange={(e) => setMeasured(e.target.value)}
            placeholder={String(opts.spanMm)}
          />
        </label>
        {kerfMm != null && (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              window.localStorage.setItem("lp_kerf_mm", String(kerfMm));
              setStored(String(kerfMm));
            }}
          >
            Use {kerfMm} mm
          </button>
        )}
      </div>

      {result && "error" in result && <p className="lp-cut-warn">{result.error}</p>}
      {kerfMm != null && (
        <p className="lp-cut-note">
          ({opts.spanMm} − {measured}) ÷ {kerfsAcross(opts.cuts)} = <strong>{kerfMm} mm</strong> a cut.
        </p>
      )}
      {stored && (
        <p className="lp-cut-note">
          Cut files are using <strong>{stored} mm</strong>. Recesses are drawn that much
          smaller so they cut to size.
        </p>
      )}
    </div>
  );
}
