"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MaterialPreset } from "libopenlaser/project";
import {
  formatDuration,
  frameLines,
  materialOptions,
  planBurn,
  type BurnPlan,
  type BurnSheet,
} from "@/lib/ray5";
import { customPresets, type CustomPreset } from "@/lib/ray5-presets";
import { useRay5 } from "./useRay5";
import { Ray5MachineStatus } from "./Ray5MachineStatus";

interface Props {
  /** The same /api/admin/cutfile URL the Download SVG button uses. */
  cutFileUrl: string;
  reference: string;
  /** The piece has raised parts, so there is a second sheet to run. */
  hasRaised?: boolean;
  /** Set when the blank will not fit the bed — compiling is pointless and burning is unsafe. */
  blockedReason?: string | null;
  /** The customer's burn-darkness setting, 55-135, trimmed onto engrave power. */
  engraveDarknessPercent?: number;
}

/**
 * Burns the approved cut file on the Ray5 from this page, over USB.
 *
 * The order of the buttons is the order of the job, and it is deliberate: connect, then
 * compile, then frame the outline with the laser effectively off, and only then burn.
 * Framing is the step that catches a misplaced blank before it is scrap, so it comes
 * before Burn rather than being hidden behind an advanced toggle.
 *
 * Stop is never disabled while anything is moving. A blocking warning from CAM, or a
 * machine whose settings failed their check, disables Burn outright rather than asking for
 * a confirmation that would be clicked through.
 */
export function Ray5SendPanel({
  cutFileUrl,
  reference,
  hasRaised = false,
  blockedReason,
  engraveDarknessPercent,
}: Props) {
  const ray5 = useRay5();
  const [burn, setBurn] = useState<BurnPlan | null>(null);
  const [presets, setPresets] = useState<{ engrave: MaterialPreset[]; cut: MaterialPreset[] } | null>(
    null
  );
  const [saved, setSaved] = useState<CustomPreset[]>([]);
  const [engraveId, setEngraveId] = useState<string>("");
  const [cutId, setCutId] = useState<string>("");
  const [picked, setSheet] = useState<BurnSheet>("board");
  const sheet: BurnSheet = hasRaised ? picked : "board";
  const [busy, setBusy] = useState<null | "compiling" | "framing" | "burning">(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const opts = await materialOptions().catch(() => null);
      if (!cancelled && opts) setPresets(opts);
      if (!cancelled) setSaved(customPresets.all());
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* A compiled job is the design and the settings as they were at that moment.
   * Change either and it describes a piece nobody asked for, so it is thrown
   * away rather than left there with a live Burn button. */
  const inputs = [cutFileUrl, engraveId, cutId, sheet, engraveDarknessPercent ?? ""].join("|");
  const latest = useRef(inputs);
  latest.current = inputs;
  useEffect(() => setBurn(null), [inputs]);

  const compile = useCallback(async () => {
    setBusy("compiling");
    ray5.setError(null);
    try {
      const next = await planBurn({
        cutFileUrl,
        reference,
        sheet,
        engravePresetId: engraveId || undefined,
        cutPresetId: cutId || undefined,
        engraveDarknessPercent,
      });
      // The settings may have moved while this was compiling.
      if (latest.current === inputs) setBurn(next);
    } catch (e) {
      setBurn(null);
      ray5.setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }, [cutFileUrl, reference, sheet, engraveId, cutId, engraveDarknessPercent, inputs, ray5]);

  const runFrame = useCallback(async () => {
    if (!burn) return;
    setBusy("framing");
    const lines = await frameLines(burn);
    if (!lines) {
      ray5.setError("Nothing in this file burns, so there is no outline to trace.");
      setBusy(null);
      return;
    }
    await ray5.frame(lines);
    setBusy(null);
  }, [burn, ray5]);

  const runBurn = useCallback(async () => {
    if (!burn || burn.blocking.length > 0) return;
    setBusy("burning");
    await ray5.run(burn.plan.gcode, burn.plan.stats.estimatedSeconds);
    setBusy(null);
  }, [burn, ray5]);

  if (ray5.supported === false) {
    return (
      <p className="lp-cut-note">
        Burning straight from this page needs Chrome, Edge, Opera or Brave on desktop — this
        browser has no Web Serial. Download the SVG instead.
      </p>
    );
  }

  const blocked =
    Boolean(blockedReason) || (burn?.blocking.length ?? 0) > 0 || ray5.settingsBlocked;
  const working = busy !== null || ray5.connecting;

  return (
    <div className="lp-ray5">
      <Ray5MachineStatus ray5={ray5} title="Send to the Ray5" />

      {hasRaised && (
        <div className="lp-cut-row">
          <label>
            <span>What is on the bed</span>
            <select value={sheet} onChange={(e) => setSheet(e.target.value as BurnSheet)}>
              <option value="board">1 · The board (engrave, score and cut)</option>
              <option value="raised">2 · 1/8″ sheet for the raised pieces</option>
            </select>
          </label>
        </div>
      )}

      {presets && (
        <div className="lp-cut-row">
          <label>
            <span>Engrave settings</span>
            <select value={engraveId} onChange={(e) => setEngraveId(e.target.value)}>
              <option value="">Layer defaults</option>
              {saved.length > 0 && (
                <optgroup label="Yours (from the test grid)">
                  {saved.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.material} — {p.speed} mm/min, {p.power}%
                    </option>
                  ))}
                </optgroup>
              )}
              <optgroup label="Published tables">
                {presets.engrave.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.material}
                    {p.thicknessMm ? ` · ${p.thicknessMm} mm` : ""} — {p.speed} mm/min, {p.power}%
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <label>
            <span>Cut settings</span>
            <select value={cutId} onChange={(e) => setCutId(e.target.value)}>
              <option value="">Layer defaults</option>
              {presets.cut.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.material}
                  {p.thicknessMm ? ` · ${p.thicknessMm} mm` : ""} — {p.speed} mm/min, {p.power}%
                  {p.passes > 1 ? ` ×${p.passes}` : ""}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {burn && (
        <div className="lp-ray5-plan">
          <p>
            <strong>{burn.plan.gcode.length.toLocaleString()}</strong> lines ·{" "}
            <strong>{formatDuration(burn.plan.stats.estimatedSeconds)}</strong> estimated ·{" "}
            {Math.round(burn.plan.stats.burnDistance / 10) / 100} m of burn
          </p>
          <ul className="lp-ray5-layers">
            {burn.layers.map((l) => (
              <li key={l.id}>
                <span className="lp-ray5-swatch" style={{ background: l.color }} aria-hidden="true" />
                {l.role} · {l.mode} · {l.speed} mm/min · {l.power}%
                {l.passes > 1 ? ` ×${l.passes}` : ""}
                {l.presetName ? ` — ${l.presetName}` : ""}
                {l.darkness && (
                  <em className="lp-ray5-trim">
                    {" "}
                    (burn darkness {l.darkness.requestedPercent}%: {l.darkness.powerBefore}% →{" "}
                    {l.darkness.powerAfter}%{l.darkness.short ? ", capped" : ""})
                  </em>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {blockedReason && <p className="lp-cut-warn">{blockedReason}</p>}
      {burn?.blocking.map((m) => (
        <p key={m} className="lp-cut-warn">
          Will not burn: {m}
        </p>
      ))}
      {burn?.advisory.map((m) => (
        <p key={m} className="lp-cut-note">
          {m}
        </p>
      ))}

      <div className="lp-cut-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={compile}
          disabled={working || Boolean(blockedReason)}
        >
          {busy === "compiling" ? "Compiling…" : burn ? "Recompile" : "1 · Compile G-code"}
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
          disabled={!ray5.connected || !burn || working}
        >
          {busy === "framing" ? "Framing…" : "3 · Frame outline"}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={runBurn}
          disabled={!ray5.connected || !burn || blocked || working}
        >
          {busy === "burning" ? "Burning…" : "4 · Burn"}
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
        Burns the same file the Download button gives you, so the piece on the bed is the proof
        that was approved. Material settings are published starting points — test on scrap before
        a customer&rsquo;s blank. Stay with the machine while it runs.
      </p>
    </div>
  );
}
