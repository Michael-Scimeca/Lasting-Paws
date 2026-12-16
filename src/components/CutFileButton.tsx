"use client";

import { useMemo, useState } from "react";
import { engravableNote } from "@/lib/engravingText";
import { collarSlotsMm } from "@/data/collarSlots";
import { cutFileReadiness, type PieceFeatures } from "@/lib/cutFileReadiness";
import { buildHandoffNote } from "@/lib/handoffNote";
import { svgToLightburn } from "@/lib/lightburnExport";
import { downloadFromUrl, downloadText } from "@/lib/svgExport";
import { ENGRAVING_FONTS, type EngravingFontId } from "./EngravingPreview";
import {
  CLASSIC_ENGRAVING_SYMBOLS,
  BREED_ENGRAVING_SYMBOLS,
  CLIPART_ENGRAVING_SYMBOLS,
  type EngravingSymbolId,
} from "./EngravingSymbols";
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
  /**
   * The customer's own arrangement, in cut-file form, if they moved anything.
   * Passed straight through: it was validated when it was built and is
   * validated again at the endpoint before a single line is cut.
   */
  layout?: string;
  /** "raised" switches the name onto the appliqué layer. */
  letteringStyle?: string;
  /** Engraved size of the symbol in mm, as chosen on the product page. */
  symbolMm?: number;
  /** "raised" puts the symbol on the appliqué layer. */
  symbolStyle?: string;
  /** Fur vial pocket as "24x52" in mm, so the recess matches the bottle sold. */
  vialPocket?: string;
  /** Photo aperture as "58x56" in mm, when the piece has a window. */
  photoAperture?: string;
  /**
   * What the finished piece is made of, from the order.
   *
   * Used twice: the collar slots are measured for whichever blank is selected
   * here (sent as fixed numbers, exporting a 6x8 from an 8x10 order would put
   * a slot through the edge), and the export is checked against this list so
   * a file that is short of a whole feature cannot leave quietly.
   */
  pieceHas?: PieceFeatures;
  /** Measured strap thickness from the workshop settings, mm. */
  strapThicknessMm?: number;
  /**
   * The customer's burn-darkness setting, 55-135. Does not change the cut file,
   * which carries geometry only, so it rides to the burn planner instead.
   */
  burnDarkness?: number;
  /**
   * The blank the order was actually placed for. Used to pick the size above,
   * and to say so when the operator exports a different one.
   */
  blankMm?: { widthMm: number; heightMm: number };
  /** Set while the engraving has not been proofed; holds the Burn button. */
  gateReason?: string | null;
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
/**
 * The blank this order was placed for.
 *
 * Measurements first, the label only as a fallback. Reading the size out of a
 * label meant matching on the strings somebody happened to write: there was no
 * case for the 12 x 14in clinic plaque, so a 305 x 356 mm order fell through to
 * the 8 x 10 default and offered to cut it at 203 x 254 with nobody having
 * touched anything. Millimetres cannot fall through.
 */
function orderedPreset(variantLabel?: string, blankMm?: { widthMm: number; heightMm: number }): string {
  if (blankMm && blankMm.widthMm > 0 && blankMm.heightMm > 0) {
    const exact = SIZE_PRESETS.find(
      (p) => Math.abs(p.w - blankMm.widthMm) <= 1 && Math.abs(p.h - blankMm.heightMm) <= 1
    );
    if (exact) return exact.id;
  }
  const v = (variantLabel ?? "").toLowerCase();
  if (v.includes("10×12") || v.includes("10x12")) return "10x12";
  if (v.includes("12×14") || v.includes("12x14") || v.includes("clinic")) return "12x14";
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
  layout,
  letteringStyle,
  symbolMm,
  symbolStyle,
  vialPocket,
  photoAperture,
  pieceHas,
  strapThicknessMm,
  burnDarkness,
  blankMm,
  gateReason,
}: Props) {
  const [open, setOpen] = useState(false);
  const ordered = orderedPreset(variantLabel, blankMm);
  const [presetId, setPresetId] = useState(ordered);
  const [fontId, setFontId] = useState<EngravingFontId>("garamond");
  const [disc, setDisc] = useState<string>(() => String(parseDiscMm(pawMeasurement) ?? ""));
  const [symbolId, setSymbolId] = useState<EngravingSymbolId>("paw");
  /* Kerf is a property of this beam on this stock, not of the order, so it is
   * remembered across orders rather than re-typed for every piece. */
  const [kerf, setKerf] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("lp_kerf_mm") ?? "";
  });
  const kerfMm = Math.min(1, Math.max(0, Number(kerf) || 0));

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
    const note = engravableNote(line);
    if (note) p.set("line", note);
    if (discMm > 0) p.set("disc", String(discMm));
    if (symbolId && symbolId !== "none") p.set("symbol", symbolId);
    if (layout) p.set("layout", layout);
    if (letteringStyle === "raised") p.set("style", "raised");
    if (symbolMm && symbolMm > 0) p.set("symbolMm", String(symbolMm));
    if (symbolStyle === "raised") p.set("symStyle", "raised");
    if (vialPocket) p.set("vial", vialPocket);
    if (photoAperture) p.set("photo", photoAperture);
    if (pieceHas?.collar) {
      const slots = collarSlotsMm(preset.w, undefined, strapThicknessMm);
      p.set("collar", `${slots.wMm},${slots.hMm},${slots.spanMm}`);
    }
    if (kerfMm > 0) p.set("kerf", String(kerfMm));
    return `/api/admin/cutfile?${p.toString()}`;
  }, [
    reference, petName, dates, line, fontId, preset, discMm, symbolId,
    layout, letteringStyle, symbolMm, symbolStyle, vialPocket, photoAperture, kerfMm,
    pieceHas, strapThicknessMm,
  ]);

  const [packing, setPacking] = useState<string | null>(null);
  /* A failed hand-off has to say so. Silently handing back nothing looks
   * exactly like a browser that blocked the download. */
  const [err, setErr] = useState<string | null>(null);
  /** The share link, once minted. Shown rather than only copied, because a
   *  clipboard write that silently fails looks exactly like one that worked. */
  const [shareUrl, setShareUrl] = useState<string | null>(null);

  /* Checked against the order rather than against itself: a file missing a
   * whole recess is still a valid file, and looks like one. */
  const readiness = useMemo(
    () =>
      cutFileReadiness(
        pieceHas,
        new URLSearchParams(href.split("?")[1] ?? ""),
        { widthMm: preset.w, heightMm: preset.h },
        blankMm
      ),
    [pieceHas, href, preset, blankMm]
  );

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
            <optgroup label={`Classic Symbols (${CLASSIC_ENGRAVING_SYMBOLS.length})`}>
              {CLASSIC_ENGRAVING_SYMBOLS.map((sym) => (
                <option key={sym.id} value={sym.id}>
                  {sym.label}
                </option>
              ))}
            </optgroup>
            <optgroup label={`Peeking Dog Breeds (${BREED_ENGRAVING_SYMBOLS.length})`}>
              {BREED_ENGRAVING_SYMBOLS.map((sym) => (
                <option key={sym.id} value={sym.id}>
                  {sym.label}
                </option>
              ))}
            </optgroup>
            <optgroup label={`Bonus Clipart (${CLIPART_ENGRAVING_SYMBOLS.length})`}>
              {CLIPART_ENGRAVING_SYMBOLS.map((sym) => (
                <option key={sym.id} value={sym.id}>
                  {sym.label}
                </option>
              ))}
            </optgroup>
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
        <label>
          <span>Kerf mm</span>
          <input
            type="number"
            min={0}
            max={1}
            step={0.01}
            value={kerf}
            onChange={(e) => {
              setKerf(e.target.value);
              if (typeof window !== "undefined") {
                window.localStorage.setItem("lp_kerf_mm", e.target.value);
              }
            }}
            placeholder="0"
          />
        </label>
      </div>

      {kerfMm > 0 && (
        <p className="lp-cut-note">
          Recesses are drawn {kerfMm} mm smaller so they cut to size — don&rsquo;t add kerf
          again in LightBurn. Measure it with the comb test on the laser bench rather than
          guessing; it changes with the stock and with focus.
        </p>
      )}

      {presetId !== ordered && (
        <p className="lp-cut-warn">
          This order was placed for the{" "}
          {SIZE_PRESETS.find((p) => p.id === ordered)?.label ?? "ordered"} blank. You are
          exporting a {preset.label} — the build sheet below still describes the blank that
          was ordered, so the two do not agree.
        </p>
      )}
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

      {err && <p className="lp-cut-warn">{err}</p>}

      {shareUrl && (
        <p className="lp-cut-share">
          Copied. Anyone with this link can download the cut file for{" "}
          <b>{reference}</b> &mdash; it expires in 30 days and cannot be withdrawn before
          then.
          <input readOnly value={shareUrl} onFocus={(e) => e.currentTarget.select()} />
        </p>
      )}

      {readiness.issues.length > 0 && (
        <div className="lp-cut-missing" role="status">
          <strong>
            This file will not cut {readiness.issues.length === 1 ? "one part" : `${readiness.issues.length} parts`} of the piece
          </strong>
          <ul>
            {readiness.issues.map((i) => (
              <li key={i.what}>
                <b>{i.what}</b> — {i.fix}
              </li>
            ))}
          </ul>
          <span>
            The blank still cuts and still looks finished, so this is the only place it shows.
          </span>
        </div>
      )}

      <div className="lp-cut-actions">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={packing !== null}
          title="Opens in LightBurn with the four layers already assigned and ordered"
          onClick={async () => {
            setPacking("lbrn");
            setErr(null);
            try {
              const url = new URL(href, window.location.origin);
              const res = await fetch(url.pathname + url.search, { cache: "no-store" });
              if (!res.ok) throw new Error(`The cut file endpoint returned ${res.status}.`);
              const base = `${reference.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-cut-file`;
              downloadText(
                svgToLightburn(await res.text(), { heightMm: preset.h, reference }),
                `${base}.lbrn2`
              );
            } catch (e) {
              setErr(e instanceof Error ? e.message : "The LightBurn file could not be built.");
            } finally {
              setPacking(null);
            }
          }}
        >
          {packing === "lbrn" ? "Building\u2026" : "LightBurn file"}
        </button>
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={packing !== null}
          title="A link to a page with the drawing, the download and the notes on it"
          onClick={async () => {
            setPacking("link");
            setErr(null);
            try {
              const url = new URL(href, window.location.origin);
              url.searchParams.delete("kerf");
              const res = await fetch("/api/admin/handoff", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  query: url.search.replace(/^\?/, ""),
                  reference,
                }),
              });
              const data = (await res.json()) as { url?: string; error?: string };
              if (!res.ok || !data.url) throw new Error(data.error ?? "The link could not be made.");
              setShareUrl(data.url);
              await navigator.clipboard?.writeText(data.url).catch(() => {});
            } catch (e) {
              setErr(e instanceof Error ? e.message : "The link could not be made.");
            } finally {
              setPacking(null);
            }
          }}
        >
          {packing === "link" ? "Making\u2026" : "Share link"}
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={packing !== null}
          title="The cut file at true size, plus a note explaining it, named to match"
          onClick={async () => {
            setPacking("\u2026");
            setErr(null);
            try {
              /* Kerf is stripped for a hand-off. It compensates for the beam
               * that cut it here, and baked into a file going to someone
               * else's machine it is simply wrong by the difference between
               * two beams — a recess that will not take what goes in it.
               * They take out their own. */
              const url = new URL(href, window.location.origin);
              url.searchParams.delete("kerf");
              const base = `${reference.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-cut-file`;
              await downloadFromUrl(url.pathname + url.search, `${base}.svg`);
              /* The same geometry as a LightBurn project, so the layers do not
               * have to be assigned by hand at the other end. */
              const res = await fetch(url.pathname + url.search, { cache: "no-store" });
              if (res.ok) {
                downloadText(
                  svgToLightburn(await res.text(), {
                    heightMm: preset.h,
                    reference,
                  }),
                  `${base}.lbrn2`
                );
              }
              downloadText(
                buildHandoffNote({
                  reference,
                  widthMm: preset.w,
                  heightMm: preset.h,
                  kerfMm: 0,
                  piece: pieceHas,
                  materialNote: variantLabel,
                }),
                `${base}-README.txt`
              );
            } catch (e) {
              setErr(e instanceof Error ? e.message : "The hand-off pack could not be built.");
            } finally {
              setPacking(null);
            }
          }}
        >
          {packing ? "Preparing…" : "Hand-off pack"}
        </button>
        <a
          className={`btn btn-sm ${readiness.ok ? "btn-ghost" : "btn-warn"}`}
          href={href}
          download
        >
          {readiness.ok ? "Download for the laser" : "Download anyway"}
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
        engraveDarknessPercent={burnDarkness}
blockedReason={
          tooBig
            ? `${preset.w}\u00d7${preset.h} mm will not fit the Ray5's 400\u00d7400 mm bed.`
            : (gateReason ?? null)
        }
      />
    </div>
  );
}
