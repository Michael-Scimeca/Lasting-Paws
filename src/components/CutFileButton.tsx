"use client";

import { useMemo, useState } from "react";
import { ENGRAVING_FONTS, type EngravingFontId } from "./EngravingPreview";
import { ENGRAVING_SYMBOLS, type EngravingSymbolId } from "./EngravingSymbols";
import { Ray5SendPanel } from "./Ray5SendPanel";

/** Finished sizes in millimetres, so the file imports at 1:1 in LightBurn. */
const SIZE_PRESETS: { id: string; label: string; w: number; h: number }[] = [
  { id: "8x10", label: '8 × 10″ case', w: 203, h: 254 },
  { id: "10x12", label: '10 × 12″ case', w: 254, h: 305 },
  { id: "6x8", label: '6 × 8″ board', w: 152, h: 203 },
  { id: "5x7", label: '5 × 7″ slate', w: 127, h: 178 },
  { id: "12x14", label: '12 × 14″ clinic plaque', w: 305, h: 356 },
  { id: "tag", label: "1.25″ round tag", w: 32, h: 32 },
];

const BED_MM = 400;

interface Props {
  reference: string;
  petName: string;
  dates?: string;
  line?: string;
  pawMeasurement?: string;
  productSlug?: string;
  variantLabel?: string;
}

/** Pulls "3.75 inch" or "95 mm" out of whatever the customer typed. */
function parseDiscMm(raw?: string): number | undefined {
  if (!raw) return undefined;
  const mm = raw.match(/([\d.]+)\s*mm/i);
  if (mm) return Math.round(Number(mm[1]));
  const inch = raw.match(/([\d.]+)\s*(?:in|inch|"|″)/i);
  if (inch) return Math.round(Number(inch[1]) * 25.4);
  const bare = raw.match(/([\d.]+)/);
  if (bare) {
    const n = Number(bare[1]);
    // A bare number under 10 is almost certainly inches.
    return Math.round(n < 10 ? n * 25.4 : n);
  }
  return undefined;
}

/** Guesses the blank from the variant label, so the usual case is one click. */
function guessPreset(variantLabel?: string): string {
  const v = (variantLabel ?? "").toLowerCase();
  if (v.includes("10×12") || v.includes("10x12")) return "10x12";
  if (v.includes("6×8") || v.includes("6x8")) return "6x8";
  if (v.includes("5×7") || v.includes("5x7")) return "5x7";
  if (v.includes("round") || v.includes("tag")) return "tag";
  return "8x10";
}

export function CutFileButton({
  reference,
  petName,
  dates,
  line,
  pawMeasurement,
  variantLabel,
}: Props) {
  const [open, setOpen] = useState(false);
  const [presetId, setPresetId] = useState(() => guessPreset(variantLabel));
  const [fontId, setFontId] = useState<EngravingFontId>("garamond");
  const [disc, setDisc] = useState<string>(() => String(parseDiscMm(pawMeasurement) ?? ""));
  const [symbolId, setSymbolId] = useState<EngravingSymbolId>("paw");

  const preset = SIZE_PRESETS.find((p) => p.id === presetId) ?? SIZE_PRESETS[0];
  const discMm = Number(disc) || 0;

  const tooBig = preset.w > BED_MM || preset.h > BED_MM;
  const discTooBig = discMm > 0 && discMm > Math.min(preset.w, preset.h) - 20;

  const href = useMemo(() => {
    const p = new URLSearchParams({
      ref: reference,
      pet: petName,
      font: fontId,
      w: String(preset.w),
      h: String(preset.h),
    });
    if (dates) p.set("dates", dates);
    if (line) p.set("line", line);
    if (discMm > 0) p.set("disc", String(discMm));
    if (symbolId && symbolId !== "none") p.set("symbol", symbolId);
    return `/api/admin/cutfile?${p.toString()}`;
  }, [reference, petName, dates, line, fontId, preset, discMm, symbolId]);

  if (!open) {
    return (
      <button type="button" className="lp-cut-open" onClick={() => setOpen(true)}>
        Export cut file →
      </button>
    );
  }

  return (
    <div className="lp-cut-panel">
      <div className="lp-cut-row">
        <label>
          <span>Blank</span>
          <select value={presetId} onChange={(e) => setPresetId(e.target.value)}>
            {SIZE_PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} — {p.w}×{p.h} mm
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Font</span>
          <select value={fontId} onChange={(e) => setFontId(e.target.value as EngravingFontId)}>
            {ENGRAVING_FONTS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Symbol</span>
          <select
            value={symbolId}
            onChange={(e) => setSymbolId(e.target.value as EngravingSymbolId)}
          >
            {ENGRAVING_SYMBOLS.map((sym) => (
              <option key={sym.id} value={sym.id}>
                {sym.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Clay disc Ø mm</span>
          <input
            type="number"
            min={0}
            max={200}
            value={disc}
            onChange={(e) => setDisc(e.target.value)}
            placeholder="none"
          />
        </label>
      </div>

      {tooBig && (
        <p className="lp-cut-warn">
          {preset.w}×{preset.h} mm will not fit the Ray5&rsquo;s 400×400 mm bed.
        </p>
      )}
      {discTooBig && (
        <p className="lp-cut-warn">
          A {discMm} mm recess leaves almost no margin on this blank — check before cutting.
        </p>
      )}

      <div className="lp-cut-actions">
        <a className="btn btn-primary btn-sm" href={href} download>
          Download SVG
        </a>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>

      <p className="lp-cut-note">
        True size in mm, text already outlined, black = engrave and red = cut. Import into
        LightBurn at 1:1, then save G-code to the TF card — or skip both and burn it straight
        from here.
      </p>

      <Ray5SendPanel
        cutFileUrl={href}
        reference={reference}
        blockedReason={
          tooBig
            ? `${preset.w}\u00d7${preset.h} mm will not fit the Ray5's 400\u00d7400 mm bed.`
            : null
        }
      />
    </div>
  );
}
