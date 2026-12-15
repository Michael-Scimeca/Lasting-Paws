"use client";

import { useCallback, useState } from "react";
import {
  implausibleForDiode,
  parseLightBurnLibrary,
  type ImportedPreset,
} from "@/lib/lightburnLibrary";
import { customPresets } from "@/lib/ray5-presets";

/**
 * Drops a LightBurn material library onto the bench.
 *
 * Most of the settings that suit this machine were worked out by somebody else and
 * published as a .clb, and until now the only way in was to read one off a forum
 * post and retype it. The file is plain XML, so this reads it directly.
 *
 * Nothing is saved without being looked at. A library written for a CO2 or a 60 W
 * fibre parses perfectly and would be catastrophic to run, so every row is shown
 * with its numbers and the ones that cannot be right for a 10 W diode are called
 * out before anything is kept.
 */
export function Ray5LibraryImport() {
  const [rows, setRows] = useState<ImportedPreset[] | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [libraryName, setLibraryName] = useState<string | null>(null);
  const [chosen, setChosen] = useState<Set<number>>(new Set());
  const [saved, setSaved] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const onFile = useCallback(async (file: File) => {
    setError(null);
    setSaved(0);
    try {
      const xml = await file.text();
      const result = parseLightBurnLibrary(xml);
      setRows(result.presets);
      setSkipped(result.skipped);
      setLibraryName(result.libraryName);
      // Pre-tick only the rows that could plausibly belong to this machine.
      setChosen(
        new Set(
          result.presets
            .map((p, i) => (implausibleForDiode(p) ? -1 : i))
            .filter((i) => i >= 0)
        )
      );
    } catch (e) {
      setRows(null);
      setError(e instanceof Error ? e.message : String(e));
    }
  }, []);

  const keep = useCallback(() => {
    if (!rows) return;
    let n = 0;
    rows.forEach((p, i) => {
      if (!chosen.has(i)) return;
      customPresets.add({
        material: p.material,
        operation: p.operation,
        speed: p.speed,
        power: p.power,
        passes: p.passes,
        dpi: p.dpi,
        note: p.note,
      });
      n += 1;
    });
    setSaved(n);
    setRows(null);
    setChosen(new Set());
  }, [rows, chosen]);

  return (
    <div className="lp-ray5">
      <div className="lp-cut-row">
        <label>
          <span>LightBurn library (.clb)</span>
          <input
            type="file"
            accept=".clb,.xml,text/xml,application/xml"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void onFile(f);
            }}
          />
        </label>
      </div>

      {error && <p className="lp-cut-warn">{error}</p>}
      {saved > 0 && (
        <p className="lp-cut-note">
          Kept {saved} setting{saved === 1 ? "" : "s"}. They appear in the engrave and cut
          dropdowns on every order.
        </p>
      )}

      {rows && (
        <>
          <p className="lp-cut-note">
            {libraryName ? `“${libraryName}” — ` : ""}
            {rows.length} setting{rows.length === 1 ? "" : "s"} read. Speeds are converted from
            LightBurn&rsquo;s mm/sec to the mm/min this bench works in.
          </p>
          <ul className="lp-ray5-layers">
            {rows.map((p, i) => {
              const bad = implausibleForDiode(p);
              return (
                <li key={`${p.material}-${i}`}>
                  <label className="lp-ray5-check">
                    <input
                      type="checkbox"
                      checked={chosen.has(i)}
                      onChange={(e) => {
                        const next = new Set(chosen);
                        if (e.target.checked) next.add(i);
                        else next.delete(i);
                        setChosen(next);
                      }}
                    />
                    <span>
                      {p.material} — {p.operation} · {p.speed} mm/min · {p.power}%
                      {p.passes > 1 ? ` ×${p.passes}` : ""}
                      {p.dpi ? ` · ${p.dpi} DPI` : ""}
                    </span>
                  </label>
                  {bad && <span className="lp-cut-warn"> {bad}</span>}
                </li>
              );
            })}
          </ul>
          <div className="lp-cut-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={keep}
              disabled={chosen.size === 0}
            >
              Keep {chosen.size} setting{chosen.size === 1 ? "" : "s"}
            </button>
          </div>
        </>
      )}

      {skipped.length > 0 && (
        <ul className="lp-cut-note">
          {skipped.slice(0, 8).map((m) => (
            <li key={m}>{m}</li>
          ))}
          {skipped.length > 8 && <li>…and {skipped.length - 8} more.</li>}
        </ul>
      )}
    </div>
  );
}
