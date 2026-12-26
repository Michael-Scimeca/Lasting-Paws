"use client";

import { useEffect, useMemo, useState } from "react";
import type { AdminOrderItem } from "@/lib/admin/store";
import { cutFileReadiness } from "@/lib/cutFileReadiness";
import { cutFileNotes } from "@/lib/cutFileShapes";
import { cutJobBoard, cutJobDiscMm, cutJobPieces, cutQueryForItem } from "@/lib/cutJob";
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

/** Common blanks, for the times a piece is cut on a different board. */
const SIZE_PRESETS: { id: string; label: string; w: number; h: number }[] = [
  { id: "8x10", label: "8 × 10″", w: 203, h: 254 },
  { id: "10x8", label: "10 × 8″", w: 254, h: 203 },
  { id: "10x12", label: "10 × 12″", w: 254, h: 305 },
  { id: "6x8", label: "6 × 8″", w: 152, h: 203 },
  { id: "5x7", label: "5 × 7″", w: 127, h: 178 },
  { id: "9x9", label: "9 × 9″", w: 229, h: 229 },
  { id: "12x14", label: "12 × 14″", w: 305, h: 356 },
];

const BED_MM = 400;
const AS_ORDERED = "ordered";

interface Props {
  reference: string;
  /**
   * The order line itself. Everything the file needs is read from it by the
   * same builder the build sheet uses, so the two cannot describe different
   * pieces.
   */
  item: AdminOrderItem;
  /** Measured strap thickness from the workshop settings, mm. */
  strapThicknessMm?: number;
  /** Set while the engraving has not been proofed; holds the Burn button. */
  gateReason?: string | null;
}

export function CutFileButton({ reference, item, strapThicknessMm, gateReason }: Props) {
  const orderedFont = (item.frameConfig?.fontId ?? item.studioConfig?.fontId ?? "garamond") as EngravingFontId;
  const orderedSymbol = (item.frameConfig?.symbolId ?? item.studioConfig?.symbolId ?? "none") as EngravingSymbolId;
  const orderedDisc = String(cutJobDiscMm(item) ?? "");

  const [open, setOpen] = useState(false);
  const [presetId, setPresetId] = useState(AS_ORDERED);
  const [fontId, setFontId] = useState<EngravingFontId>(orderedFont);
  const [disc, setDisc] = useState<string>(orderedDisc);
  const [symbolId, setSymbolId] = useState<EngravingSymbolId>(orderedSymbol);
  /* A re-made build changes what was ordered, so the choices here follow it. */
  useEffect(() => setFontId(orderedFont), [orderedFont]);
  useEffect(() => setSymbolId(orderedSymbol), [orderedSymbol]);
  useEffect(() => setDisc(orderedDisc), [orderedDisc]);

  /* Kerf is a property of this beam on this stock, not of the order, so it is
   * remembered across orders rather than re-typed for every piece. */
  const [kerf, setKerf] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem("lp_kerf_mm") ?? "";
  });
  const kerfMm = Math.min(1, Math.max(0, Number(kerf) || 0));

  const board = useMemo(() => cutJobBoard(item), [item]);
  const pieces = useMemo(() => cutJobPieces(item), [item]);
  const sizeKnown = Boolean(item.frameDimensions?.widthMm && item.frameDimensions?.heightMm);
  const chosen = SIZE_PRESETS.find((p) => p.id === presetId);
  const preset = useMemo(
    () => (chosen ? { w: chosen.w, h: chosen.h } : { w: board.widthMm, h: board.heightMm }),
    [chosen, board]
  );
  const discMm = Number(disc) || 0;

  const tooBig = preset.w > BED_MM || preset.h > BED_MM;
  const discTooBig = discMm > 0 && discMm > Math.min(preset.w, preset.h) - 20;

  const href = useMemo(
    () =>
      `/api/admin/cutfile?${cutQueryForItem(reference, item, {
        strapThicknessMm,
        kerfMm,
        sizeMm: { widthMm: preset.w, heightMm: preset.h },
        fontId,
        // Only a real change is an override: a symbol the customer switched
        // off with the rest of the lettering has to stay off.
        ...(symbolId !== orderedSymbol ? { symbolId } : {}),
        discMm,
      })}`,
    [reference, item, strapThicknessMm, kerfMm, preset, fontId, symbolId, orderedSymbol, discMm]
  );

  /* What the file itself says it could not hold: a photo to burn by hand, a
   * letter no font has. Asked of the file, because only the file knows. */
  const [notes, setNotes] = useState<string[]>([]);
  useEffect(() => {
    if (!open) return;
    const stop = new AbortController();
    fetch(href, { cache: "no-store", signal: stop.signal })
      .then((r) => (r.ok ? r.text() : ""))
      .then((svg) => setNotes(cutFileNotes(svg)))
      .catch(() => {});
    return () => stop.abort();
  }, [open, href]);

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
        pieces,
        new URLSearchParams(href.split("?")[1] ?? ""),
        { widthMm: preset.w, heightMm: preset.h },
        sizeKnown ? board : undefined
      ),
    [pieces, href, preset, board, sizeKnown]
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
            <option value={AS_ORDERED}>
              {sizeKnown ? "As ordered" : "Size not on the order"} — {board.widthMm}×{board.heightMm} mm
            </option>
            {SIZE_PRESETS.filter((p) => p.w !== board.widthMm || p.h !== board.heightMm).map((p) => (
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

      {readiness.blankNote && (
        <p className="lp-cut-warn">
          {readiness.blankNote} The pieces are laid out again for this size, and the build
          sheet below still describes the board that was ordered.
        </p>
      )}
      {!sizeKnown && (
        <p className="lp-cut-warn">
          This order does not say how big the board is. Pick the size before you cut.
        </p>
      )}
      {notes.map((n) => (
        <p key={n} className="lp-cut-warn">
          Not in this file: {n}
        </p>
      ))}
      {pieces.furBox && (
        <p className="lp-cut-note">
          The fur goes in the twine-tied wooden box, which is glued on. No pocket is cut for it.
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
                  piece: pieces,
                  materialNote: item.variantLabel,
                  notInFile: notes,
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
        hasRaised={/(?:^|&)(?:style|subStyle|symStyle)=raised/.test(href.split("?")[1] ?? "")}
        engraveDarknessPercent={item.frameConfig?.burnDarkness ?? item.studioConfig?.burnDarkness}
        blockedReason={
          tooBig
            ? `${preset.w}\u00d7${preset.h} mm will not fit the Ray5's 400\u00d7400 mm bed.`
            : (gateReason ?? null)
        }
      />
    </div>
  );
}
