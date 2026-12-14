"use client";

import { useCallback, useEffect, useState } from "react";
import {
  buildTestGrid,
  DEFAULT_TEST_GRID,
  type TestGridOptions,
  type TestGridResult,
} from "@/lib/ray5-testgrid";
import { formatDuration, frameLines } from "@/lib/ray5";
import { customPresets, type CustomPreset } from "@/lib/ray5-presets";
import { useRay5 } from "./useRay5";
import { Ray5MachineStatus } from "./Ray5MachineStatus";

function parseList(raw: string): number[] {
  return raw
    .split(/[,\s]+/)
    .map((v) => Number(v.trim()))
    .filter((n) => Number.isFinite(n) && n > 0);
}

/**
 * Burns a speed/power matrix on scrap so settings can be found rather than guessed.
 *
 * This exists because the published tables cover none of what he actually sells on: no
 * slate at all for this machine class, and no photo settings whatsoever. The grid is the
 * replacement for those tables — burn it once per material, look at which tile is right,
 * and save that pair as a preset the order panel will offer from then on.
 */
export function Ray5TestGridPanel() {
  const ray5 = useRay5();
  const [opts, setOpts] = useState<TestGridOptions>(DEFAULT_TEST_GRID);
  const [speedsRaw, setSpeedsRaw] = useState(DEFAULT_TEST_GRID.speeds.join(", "));
  const [powersRaw, setPowersRaw] = useState(DEFAULT_TEST_GRID.powers.join(", "));
  const [grid, setGrid] = useState<TestGridResult | null>(null);
  const [busy, setBusy] = useState<null | "building" | "framing" | "burning">(null);
  const [saved, setSaved] = useState<CustomPreset[]>([]);

  // The form the operator fills in after looking at the burned tile.
  const [material, setMaterial] = useState("");
  const [pickSpeed, setPickSpeed] = useState("");
  const [pickPower, setPickPower] = useState("");
  const [pickOp, setPickOp] = useState<CustomPreset["operation"]>("engrave");
  const [pickNote, setPickNote] = useState("");

  useEffect(() => setSaved(customPresets.all()), []);

  const build = useCallback(async () => {
    setBusy("building");
    ray5.setError(null);
    try {
      const next = await buildTestGrid({
        ...opts,
        speeds: parseList(speedsRaw),
        powers: parseList(powersRaw),
      });
      setGrid(next);
    } catch (e) {
      setGrid(null);
      ray5.setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(null);
    }
  }, [opts, speedsRaw, powersRaw, ray5]);

  const runFrame = useCallback(async () => {
    if (!grid) return;
    setBusy("framing");
    const lines = await frameLines({
      plan: grid.plan,
      profile: grid.profile,
      layers: [],
      blocking: [],
      advisory: [],
    });
    if (lines) await ray5.frame(lines);
    setBusy(null);
  }, [grid, ray5]);

  const runBurn = useCallback(async () => {
    if (!grid || grid.blocking.length > 0) return;
    setBusy("burning");
    await ray5.run(grid.plan.gcode, grid.plan.stats.estimatedSeconds);
    setBusy(null);
  }, [grid, ray5]);

  const savePreset = useCallback(() => {
    const speed = Number(pickSpeed);
    const power = Number(pickPower);
    if (!material.trim() || !Number.isFinite(speed) || !Number.isFinite(power)) return;
    customPresets.add({
      material: material.trim(),
      operation: pickOp,
      speed,
      power,
      passes: opts.passes,
      dpi: opts.mode === "fill" ? Math.round(25.4 / opts.intervalMm) : undefined,
      note: pickNote.trim() || undefined,
    });
    setSaved(customPresets.all());
    setPickNote("");
  }, [material, pickSpeed, pickPower, pickOp, pickNote, opts]);

  const fits =
    grid !== null &&
    grid.widthMm <= grid.profile.bedWidth &&
    grid.heightMm <= grid.profile.bedHeight;
  const working = busy !== null || ray5.connecting;

  if (ray5.supported === false) {
    return (
      <p className="lp-cut-note">
        This needs Chrome, Edge, Opera or Brave on desktop — this browser has no Web Serial.
      </p>
    );
  }

  return (
    <div className="lp-ray5">
      <Ray5MachineStatus ray5={ray5} title="Material test grid" />

      <div className="lp-cut-row" style={{ marginTop: 12 }}>
        <label>
          <span>Speeds (mm/min)</span>
          <input value={speedsRaw} onChange={(e) => setSpeedsRaw(e.target.value)} />
        </label>
        <label>
          <span>Powers (%)</span>
          <input value={powersRaw} onChange={(e) => setPowersRaw(e.target.value)} />
        </label>
        <label>
          <span>Mode</span>
          <select
            value={opts.mode}
            onChange={(e) => setOpts({ ...opts, mode: e.target.value as "fill" | "line" })}
          >
            <option value="fill">Fill — engraving</option>
            <option value="line">Line — cutting</option>
          </select>
        </label>
        <label>
          <span>Tile size (mm)</span>
          <input
            type="number"
            min={5}
            max={40}
            value={opts.tileMm}
            onChange={(e) => setOpts({ ...opts, tileMm: Number(e.target.value) || 12 })}
          />
        </label>
        {opts.mode === "fill" && (
          <label>
            <span>Line interval (mm)</span>
            <input
              type="number"
              step={0.01}
              min={0.05}
              max={0.5}
              value={opts.intervalMm}
              onChange={(e) => setOpts({ ...opts, intervalMm: Number(e.target.value) || 0.12 })}
            />
          </label>
        )}
        <label>
          <span>Passes</span>
          <input
            type="number"
            min={1}
            max={10}
            value={opts.passes}
            onChange={(e) => setOpts({ ...opts, passes: Number(e.target.value) || 1 })}
          />
        </label>
      </div>

      {grid && (
        <div className="lp-ray5-plan">
          <p>
            <strong>{grid.cells.length}</strong> tiles ·{" "}
            <strong>
              {grid.widthMm.toFixed(0)} × {grid.heightMm.toFixed(0)} mm
            </strong>{" "}
            · {grid.plan.gcode.length.toLocaleString()} lines ·{" "}
            <strong>{formatDuration(grid.plan.stats.estimatedSeconds)}</strong> estimated
            {opts.mode === "fill" ? ` · ${Math.round(25.4 / opts.intervalMm)} DPI` : ""}
          </p>
          <p style={{ marginTop: 4 }}>
            Power is labelled down the left edge, speed along the bottom. Cut a piece of scrap
            at least {Math.ceil(grid.widthMm) + 10} × {Math.ceil(grid.heightMm) + 10} mm.
          </p>
        </div>
      )}

      {!fits && grid && (
        <p className="lp-cut-warn">
          This grid is {grid.widthMm.toFixed(0)} × {grid.heightMm.toFixed(0)} mm and will not fit
          the {grid.profile.bedWidth} × {grid.profile.bedHeight} mm bed. Use fewer values or
          smaller tiles.
        </p>
      )}
      {grid?.blocking.map((m) => (
        <p key={m} className="lp-cut-warn">
          Will not burn: {m}
        </p>
      ))}

      <div className="lp-cut-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={build} disabled={working}>
          {busy === "building" ? "Building…" : grid ? "Rebuild grid" : "1 · Build grid"}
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
          disabled={!ray5.connected || !grid || working}
        >
          {busy === "framing" ? "Framing…" : "3 · Frame outline"}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={runBurn}
          disabled={!ray5.connected || !grid || !fits || ray5.settingsBlocked || working}
        >
          {busy === "burning" ? "Burning…" : "4 · Burn grid"}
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

      <div className="lp-ray5-save">
        <strong>Save the tile that looked right</strong>
        <div className="lp-cut-row" style={{ marginTop: 8 }}>
          <label>
            <span>Material</span>
            <input
              value={material}
              onChange={(e) => setMaterial(e.target.value)}
              placeholder="3 mm birch ply"
            />
          </label>
          <label>
            <span>Speed</span>
            <input value={pickSpeed} onChange={(e) => setPickSpeed(e.target.value)} placeholder="3000" />
          </label>
          <label>
            <span>Power %</span>
            <input value={pickPower} onChange={(e) => setPickPower(e.target.value)} placeholder="40" />
          </label>
          <label>
            <span>Use for</span>
            <select
              value={pickOp}
              onChange={(e) => setPickOp(e.target.value as CustomPreset["operation"])}
            >
              <option value="engrave">Engraving</option>
              <option value="cut">Cutting</option>
              <option value="image">Photo engraving</option>
            </select>
          </label>
          <label>
            <span>Note</span>
            <input value={pickNote} onChange={(e) => setPickNote(e.target.value)} placeholder="optional" />
          </label>
        </div>
        <div className="lp-cut-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={savePreset}>
            Save preset
          </button>
        </div>

        {saved.length > 0 && (
          <ul className="lp-ray5-layers" style={{ marginTop: 10 }}>
            {saved.map((p) => (
              <li key={p.id}>
                <strong>{p.material}</strong> · {p.operation} · {p.speed} mm/min · {p.power}%
                {p.passes > 1 ? ` ×${p.passes}` : ""}
                {p.dpi ? ` · ${p.dpi} DPI` : ""}
                {p.note ? ` — ${p.note}` : ""}
                <button
                  type="button"
                  className="lp-ray5-del"
                  onClick={() => {
                    customPresets.remove(p.id);
                    setSaved(customPresets.all());
                  }}
                  aria-label={`Delete ${p.material} preset`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="lp-cut-note">
        Burn this on scrap of the same material and thickness you sell, from the same sheet
        where you can — plywood varies between batches. Stay with the machine while it runs.
      </p>
    </div>
  );
}
