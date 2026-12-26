"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { AdminOrderItem } from "@/lib/admin/store";
import { cutJobBoard, cutJobDiscMm, cutJobPieces, cutQueryForItem } from "@/lib/cutJob";
import { engravedPhotoSizeMm } from "@/lib/handArt";
import { CUT_LAYERS } from "@/lib/cutLayers";
import { DEFAULT_FUR_VIAL_ID, getFurVial, vialPocketMm } from "@/data/furVials";
import { ENGRAVING_FONTS } from "@/data/engraving-fonts";
import { buildBenchSheet } from "@/lib/printSheet";
import { CutLayerView } from "./CutLayerView";
import { CutProofComposite } from "./CutProofComposite";
import { ProofLayers } from "./ProofLayers";
import { CUT_OP_LABEL, cutFileNotes, type CutOp } from "@/lib/cutFileShapes";
import { LAYER_DISPLAY, RUN_ORDER, type CutLayerRole } from "@/lib/cutLayers";

interface Props {
  reference: string;
  /** The order line. The cut file is built from it, and so is this sheet. */
  item: AdminOrderItem;
  /** Measured strap thickness from the workshop settings, mm. */
  strapThicknessMm?: number;
  /**
   * Reports whether the engraving has been proofed, so the page can hold the
   * Burn button until it has. Reported rather than enforced here: this
   * component knows what was checked, the send panel owns the machine.
   */
  onProofChange?: (state: { needed: number; done: number }) => void;
}

const LAYER_OF: Record<string, CutOp["layer"]> = {
  [CUT_LAYERS.engrave.toLowerCase()]: "engrave",
  [CUT_LAYERS.cut.toLowerCase()]: "cut",
  [CUT_LAYERS.score.toLowerCase()]: "score",
  [CUT_LAYERS.applique.toLowerCase()]: "applique",
};

/**
 * Millimetres without the noise. 152.4 rather than 152.40, 88 rather than
 * 88.00 — a number is read across a workshop, and trailing zeros that carry no
 * information are just more to read.
 */
function trim(mm: number): string {
  return String(Math.round(mm * 10) / 10);
}

const LAYER_LABEL: Record<CutOp["layer"], string> = {
  engrave: "Engrave (black)",
  cut: "Cut (red)",
  score: "Score (blue)",
  applique: "Appliqué (green)",
};

/**
 * What the workshop needs off a placed order: the piece as the customer
 * arranged it, in words, and every operation with the millimetres it happens at.
 *
 * The positions are read back out of the cut file itself rather than recomputed
 * here. The same endpoint the Download SVG button points at is fetched, the
 * returned SVG is measured with getBBox, and its user units are millimetres by
 * construction — so the table and the file on the bed cannot disagree. Working
 * them out a second time in this component would be a second implementation of
 * the layout, and the first time the two drifted the bench would be cutting
 * from numbers that were never true.
 */
export function WorkshopBuildSheet({
  reference,
  item,
  strapThicknessMm,
  onProofChange,
}: Props) {
  const config = item.frameConfig;
  const design = config ?? item.studioConfig;
  const dimensions = item.frameDimensions;
  const cutFileQuery = useMemo(
    () => cutQueryForItem(reference, item, { strapThicknessMm }),
    [reference, item, strapThicknessMm]
  );
  const [ops, setOps] = useState<CutOp[] | null>(null);
  /** The cut file itself, kept so each layer can be drawn on its own. */
  const [svgText, setSvgText] = useState<string | null>(null);
  const [showLayers, setShowLayers] = useState(false);
  /**
   * Which drawing the proof panel shows: the piece on the chosen wood backer,
   * all cut/engrave layers together to catch overlaps, or the downloadable layer stack.
   */
  const [proofView, setProofView] = useState<"wood" | "plan" | "layers">("wood");
  /** Captions every shape with the size the table beside it reports. */
  const [showSizes, setShowSizes] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const measure = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/cutfile?${cutFileQuery}`, { cache: "no-store" });
      if (!res.ok) {
        setError(`Cut file endpoint returned ${res.status}.`);
        setOps(null);
        return;
      }
      const svgText = await res.text();
      setSvgText(svgText);

      // getBBox only reports on rendered elements, so the file is mounted
      // off-screen rather than parsed as a string. Its user units are mm.
      const holder = document.createElement("div");
      holder.setAttribute(
        "style",
        "position:absolute;left:-10000px;top:0;width:0;height:0;overflow:hidden"
      );
      holder.innerHTML = svgText;
      document.body.appendChild(holder);

      const found: CutOp[] = [];
      try {
        const svg = holder.querySelector("svg");
        if (!svg) {
          setError("The cut file came back without an <svg> root.");
          return;
        }
        const widthMm = Number(svg.getAttribute("width")?.replace(/[^0-9.]/g, "")) || 0;
        const heightMm = Number(svg.getAttribute("height")?.replace(/[^0-9.]/g, "")) || 0;

        const colourOf = (el: Element): CutOp["layer"] => {
          const stroke = (el.getAttribute("stroke") || "").toLowerCase();
          const fill = (el.getAttribute("fill") || "").toLowerCase();
          const parentFill = (el.parentElement?.getAttribute("fill") || "").toLowerCase();
          return (
            LAYER_OF[stroke] ?? LAYER_OF[fill] ?? LAYER_OF[parentFill] ?? "engrave"
          );
        };

        /* The file says what every shape is. Guessing from its proportions
         * called a round board a clay recess and a square photo a vial. */
        const nameFor = (el: Element, layer: CutOp["layer"]): string =>
          CUT_OP_LABEL[el.getAttribute("data-op") ?? ""] ??
          (layer === "applique" ? "Raised lettering" : "Lettering");

        const targets = [...svg.querySelectorAll("circle, ellipse, rect, path, g")].filter(
          (el) => !(el.tagName.toLowerCase() === "path" && el.closest("g"))
        );
        const rootCtm = svg.getScreenCTM();
        targets.forEach((el) => {
          const g = el as SVGGraphicsElement;
          let box: DOMRect;
          try {
            box = g.getBBox();
          } catch {
            return;
          }
          if (!(box.width > 0) || !(box.height > 0)) return;

          /* getBBox reports in the element's OWN coordinates, before its
           * transform. The symbol is drawn inside a <g> that translates and
           * scales it, so taken raw it came out 48.8mm wide for a 14mm symbol
           * and sitting at the wrong corner of the board. Mapping the box
           * through the element's matrix puts it back into the blank's
           * millimetres, which is what the bench needs. */
          const ctm = g.getScreenCTM();
          let x = box.x;
          let y = box.y;
          let w = box.width;
          let h = box.height;
          if (ctm && rootCtm) {
            const toRoot = rootCtm.inverse().multiply(ctm);
            const corners = [
              new DOMPoint(box.x, box.y).matrixTransform(toRoot),
              new DOMPoint(box.x + box.width, box.y).matrixTransform(toRoot),
              new DOMPoint(box.x, box.y + box.height).matrixTransform(toRoot),
              new DOMPoint(box.x + box.width, box.y + box.height).matrixTransform(toRoot),
            ];
            const xs = corners.map((c) => c.x);
            const ys = corners.map((c) => c.y);
            x = Math.min(...xs);
            y = Math.min(...ys);
            w = Math.max(...xs) - x;
            h = Math.max(...ys) - y;
          }

          const layer = colourOf(el);
          found.push({
            label: nameFor(el, layer),
            layer,
            xMm: x,
            yMm: y,
            wMm: w,
            hMm: h,
            round: el.tagName.toLowerCase() === "circle",
            outline: el.getAttribute("data-op") === "outline",
            offBoard:
              x < -0.5 || y < -0.5 || x + w > widthMm + 0.5 || y + h > heightMm + 0.5,
          });
        });
      } finally {
        holder.remove();
      }

      found.sort((a, b) => a.yMm - b.yMm);
      setOps(found);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not read the cut file.");
      setOps(null);
    } finally {
      setBusy(false);
    }
  }, [cutFileQuery]);

  /* Every tick is against one particular file. Change the build, the blank or
   * the text and the thing that was checked no longer exists, so the checks go
   * with it rather than carrying a stale approval onto a different piece. */
  useEffect(() => {
    setOps(null);
    setSvgText(null);
    setShowLayers(false);
    setChecked(new Set());
    setError(null);
  }, [cutFileQuery]);

  const has = cutJobPieces(item);
  const board = cutJobBoard(item);
  const discMm = cutJobDiscMm(item);
  const font = ENGRAVING_FONTS.find((f) => f.id === design?.fontId);
  const notes = svgText ? cutFileNotes(svgText) : [];

  const spec: Array<[string, string]> = [];
  spec.push([
    "Blank",
    dimensions
      ? `${dimensions.imperialLabel} · ${dimensions.widthMm} × ${dimensions.heightMm} mm`
      : "not recorded on this order, so 203 × 254 mm is assumed",
  ]);
  if (item.variantLabel) spec.push(["Option", item.variantLabel]);
  if (config) {
    spec.push(["Outer moulding", config.frameWood]);
    spec.push(["Backer board", config.backerWood]);
  } else if (item.studioConfig?.materialLabel) {
    spec.push(["Material", item.studioConfig.materialLabel]);
  }
  if (config) {
    const pieces = [
      has.clay && `clay paw recess${discMm ? ` ⌀ ${discMm} mm` : ""}`,
      has.engravedPaw && "paw print engraved from the customer's ink print",
      has.vial && "fur vial pocket",
      has.furBox && "twine-tied fur box, glued on (no pocket)",
      has.photo && "photo window",
      has.engravedPhoto && "photo engraved into the backer (no window)",
      has.collar && "collar slots",
    ].filter(Boolean) as string[];
    spec.push(["Pieces", pieces.length ? pieces.join(", ") : "lettering only"]);
    if (has.engravedPhoto) {
      const size = engravedPhotoSizeMm(config.photoFrameStyle, cutJobBoard(item).heightMm);
      spec.push([
        "Photo",
        `laser-engraved, ${config.photoFrameStyle}, ${Math.round(size.w)} × ${Math.round(size.h)} mm · dither (Jarvis)`,
      ]);
    } else if (has.photo) {
      spec.push(["Photo frame", `${config.photoFrameStyle} · ${config.photoFrameFinish}`]);
    }
    if (has.collar) spec.push(["Collar", config.collarStyle]);
    if (has.vial) {
      const vial = getFurVial(config.vialSizeId ?? DEFAULT_FUR_VIAL_ID);
      const pocket = vialPocketMm(vial);
      spec.push(["Fur vial", `${vial.label} · pocket ${pocket.widthMm} × ${pocket.heightMm} mm`]);
    }
  }
  if (design) {
    const raised = `raised appliqué · ${design.raisedFinish}`;
    const name = item.personalization?.petName?.trim();
    const showName = !config || (config.showText && config.showName !== false);
    const showSub = !config || (config.showText && config.showSub !== false);
    spec.push(["Lettering font", font?.label ?? design.fontId]);
    spec.push([
      "Name",
      !name ? "none given" : !showName ? "switched off by the customer" : design.letteringStyle === "raised" ? raised : "engraved",
    ]);
    if (item.personalization?.dates || item.personalization?.engravingNote) {
      spec.push([
        "Quote & dates",
        !showSub ? "switched off by the customer" : config?.subLetteringStyle === "raised" ? raised : "engraved",
      ]);
    }
    if (design.symbolId && design.symbolId !== "none" && (!config || config.showText)) {
      spec.push([
        "Symbol",
        `${design.symbolId} · ${design.symbolScale}% · ${
          config?.symbolStyle === "raised" ? raised : "engraved"
        }`,
      ]);
    }
    if (config) {
      spec.push(["Arrangement", config.layoutTouched ? "customer's own" : "automatic"]);
    }
    if (design.burnDarkness && design.burnDarkness !== 100) {
      spec.push([
        "Burn darkness",
        `${design.burnDarkness}% \u2014 trimmed onto engrave power when the job is compiled`,
      ]);
    }
  }

  const [printing, setPrinting] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(new Set());

  /**
   * Opens the bench copy in the print dialog: the sheet, then the piece at 1:1.
   *
   * The cut file is fetched again rather than reusing anything held here, so the
   * template on paper is the same drawing the laser is handed. The window is
   * written and printed rather than downloaded because the browser's own dialog
   * is where "Save as PDF" lives anyway, and going through it keeps the scale
   * setting in front of the operator, which is the one thing that can quietly
   * ruin a template.
   */
  const printSheet = useCallback(async () => {
    setPrinting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/cutfile?${cutFileQuery}`, { cache: "no-store" });
      if (!res.ok) {
        setError(`Cut file endpoint returned ${res.status}, so there is nothing to print.`);
        return;
      }
      const svgText = await res.text();
      /* The blank comes from the query, not from the order's own dimensions.
       * The cut-file panel lets the operator switch blanks, and when they do the
       * SVG that comes back is the new size while the order still records the
       * old one. Sizing the template from the order would then crop the drawing
       * to the wrong rectangle and print a template that is quietly short. */
      const q = new URLSearchParams(cutFileQuery);
      const qNum = (k: string, fallback: number) => {
        const v = Number(q.get(k));
        return Number.isFinite(v) && v > 0 ? v : fallback;
      };
      const html = buildBenchSheet({
        reference: q.get("ref") || "LP-DRAFT",
        petName: q.get("pet") || "",
        spec,
        ops,
        svg: svgText,
        widthMm: qNum("w", 203),
        heightMm: qNum("h", 254),
      });
      /* An iframe rather than a pop-up window. The obvious version opens a tab
       * and prints that, and it works right up until the browser's pop-up
       * blocker takes it - which it does on any click the page made rather than
       * the operator, and on plenty it did. Printing a same-document frame needs
       * no permission, leaves no tab to close, and prints exactly this frame. */
      const frame = document.createElement("iframe");
      frame.setAttribute(
        "style",
        "position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;opacity:0"
      );
      frame.setAttribute("aria-hidden", "true");
      frame.title = "Bench sheet for printing";
      document.body.appendChild(frame);

      const doc = frame.contentDocument;
      const win = frame.contentWindow;
      if (!doc || !win) {
        frame.remove();
        setError("The print view could not be created in this browser.");
        return;
      }
      doc.open();
      doc.write(html);
      doc.close();

      /* The frame is torn down after the dialog closes, not on a timer: a long
       * look at the preview must not pull the document out from under it. */
      let done = false;
      const cleanup = () => {
        if (done) return;
        done = true;
        window.setTimeout(() => frame.remove(), 500);
      };
      win.addEventListener("afterprint", cleanup);
      // Safari and some Chrome builds fire afterprint on the parent instead.
      window.addEventListener("afterprint", cleanup, { once: true });

      // Give the SVG a frame to lay out before the dialog freezes rendering.
      await new Promise((r) => window.setTimeout(r, 250));
      win.focus();
      win.print();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setPrinting(false);
    }
  }, [cutFileQuery, ops, spec]);

  /* What the file will burn as words, to read the drawing against. A glyph the
   * font could not supply, or a name that came out mirrored, both look like a
   * name until someone compares them letter by letter. */
  const q = new URLSearchParams(cutFileQuery);
  const proofItems = [
    { key: "pet", label: "Name", value: q.has("noname") ? "" : (q.get("pet") ?? "") },
    { key: "dates", label: "Dates", value: q.get("dates") ?? "" },
    { key: "line", label: "Quote", value: q.get("line") ?? "" },
  ].filter((i) => i.value.trim().length > 0);
  const allChecked = proofItems.length > 0 && proofItems.every((i) => checked.has(i.key));

  const usedLayers = RUN_ORDER.filter((l) => (ops ?? []).some((o) => o.layer === l));
  const unusedLayers = RUN_ORDER.filter((l) => !usedLayers.includes(l));
  /* Run order, not file order: engrave and score before cut, because once the
   * blank is cut free it can shift and anything burned after that lands wrong.
   * The board's own outline is the last of the cuts for the same reason.
   * Appliqué last, on its own material. */
  const runOrdered = [...(ops ?? [])].sort(
    (a, b) => RUN_ORDER.indexOf(a.layer) - RUN_ORDER.indexOf(b.layer) ||
      Number(a.outline ?? false) - Number(b.outline ?? false) ||
      a.yMm - b.yMm
  );

  const needed = proofItems.length;
  const done = proofItems.filter((i) => checked.has(i.key)).length;
  useEffect(() => {
    onProofChange?.({ needed, done });
  }, [needed, done, onProofChange]);

  return (
    <div className="lp-admin-buildsheet">
      <div className="lp-admin-buildsheet-head">
        <strong>Workshop build sheet</strong>
        <button type="button" className="lp-admin-mini-btn" onClick={measure} disabled={busy}>
          {busy ? "Reading cut file…" : ops ? "Re-read cut file" : "Show cut positions"}
        </button>
        <button
          type="button"
          className="lp-admin-mini-btn"
          onClick={printSheet}
          disabled={printing || busy}
        >
          {printing ? "Preparing…" : "Print for the bench"}
        </button>
      </div>

      {spec.length > 0 && (
        <dl className="lp-admin-spec">
          {spec.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {error && <p className="lp-admin-buildsheet-error">{error}</p>}
      {notes.map((n) => (
        <p key={n} className="lp-admin-buildsheet-error">
          Not in the cut file: {n}
        </p>
      ))}

      {ops && ops.length > 0 && (
        <>
          {/* The proof, first and large.
              A 150px thumbnail cannot tell you whether the name is right, and
              the name is the one thing on a memorial that must be. So the
              engraved layer gets its own panel at full width, dark on paper,
              with what the customer typed printed underneath to read it
              against - line by line, rather than from memory. Proofreading
              catches only about seven in ten real-word errors, and a misspelled
              pet name is still a plausible name, so the comparison has to be
              deliberate and the run has to wait for it. */}
          <div className="lp-admin-proof">
            <div className="lp-admin-proof-head">
              <strong>Proof the engraving</strong>
              <span>
                Read each line against what the customer typed. The burn cannot be undone.
              </span>
              <div className="lp-admin-proof-views" role="group" aria-label="Proof drawing">
                {([
                  ["wood", "On the wood", "The finished piece on the chosen backer"],
                  ["plan", "All layers", "Every operation at once, to catch overlaps"],
                  ["layers", "Layer stack", "The finished piece, layer by layer, with downloads"],
                ] as const).map(([id, label, hint]) => (
                  <button
                    key={id}
                    type="button"
                    title={hint}
                    aria-pressed={proofView === id}
                    className="lp-admin-mini-btn"
                    onClick={() => setProofView(id)}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  title="Caption every operation with its measured size"
                  aria-pressed={showSizes}
                  className="lp-admin-mini-btn"
                  onClick={() => setShowSizes((v) => !v)}
                >
                  Sizes
                </button>
              </div>
            </div>
            {svgText &&
              (proofView === "layers" ? (
                <ProofLayers
                  svgText={svgText}
                  widthMm={board.widthMm}
                  heightMm={board.heightMm}
                  reference={q.get("ref") ?? "proof"}
                  wood={config?.backerWood}
                  frameWood={config?.frameWood}
                  collarStyle={config?.collarStyle}
                  ops={ops ?? undefined}
                  boxPx={520}
                />
              ) : (
                <CutProofComposite
                  svgText={svgText}
                  widthMm={board.widthMm}
                  heightMm={board.heightMm}
                  wood={config?.backerWood}
                  mode={proofView === "wood" ? "wood" : "plan"}
                  boxPx={520}
                  ops={ops ?? undefined}
                  showSizes={showSizes}
                />
              ))}
            <ul className="lp-admin-proof-items">
              {proofItems.map((it) => (
                <li key={it.key}>
                  <label>
                    <input
                      type="checkbox"
                      checked={checked.has(it.key)}
                      onChange={(e) => {
                        const next = new Set(checked);
                        if (e.target.checked) next.add(it.key);
                        else next.delete(it.key);
                        setChecked(next);
                      }}
                    />
                    <span className="lp-admin-proof-label">{it.label}</span>
                    <span className="lp-admin-proof-value">{it.value}</span>
                  </label>
                </li>
              ))}
            </ul>
            <p className={allChecked ? "lp-admin-proof-ok" : "lp-admin-proof-wait"}>
              {allChecked
                ? "Checked. This piece is cleared to cut."
                : `${proofItems.length - checked.size} of ${proofItems.length} still to check — Burn stays disabled until all are.`}
            </p>
          </div>

          <table className="lp-admin-cuttable">
            <thead>
              <tr>
                <th>Op</th>
                <th>Layer</th>
                <th>What</th>
                <th>Centre X</th>
                <th>Centre Y</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              {runOrdered.map((o, i) => (
                <tr key={`${o.label}-${i}`} className={o.offBoard ? "lp-admin-offboard" : undefined}>
                  {/* Numbered in tens, the way a shop traveller is, so a step
                      can be slipped in later without renumbering the rest. */}
                  <td>{(i + 1) * 10}</td>
                  <td>
                    <span className="lp-admin-badge" data-layer={o.layer}>
                      {LAYER_DISPLAY[o.layer].badge}
                    </span>{" "}
                    {LAYER_DISPLAY[o.layer].label}
                  </td>
                  <td>
                    {o.label}
                    {o.offBoard && " — OFF THE BLANK"}
                  </td>
                  <td className="lp-admin-num">{trim(o.xMm + o.wMm / 2)}</td>
                  <td className="lp-admin-num">{trim(o.yMm + o.hMm / 2)}</td>
                  <td className="lp-admin-num">
                    {o.round ? `⌀ ${trim(o.wMm)}` : `${trim(o.wMm)} × ${trim(o.hMm)}`}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="lp-admin-buildedit-bar">
            <button
              type="button"
              className="lp-admin-mini-btn"
              onClick={() => setShowLayers((v) => !v)}
              disabled={!svgText}
            >
              {showLayers ? "Hide layers" : "Layer by layer"}
            </button>
          </div>

          {showLayers && svgText && (
            <>
              <div className="lp-admin-layers">
                {usedLayers.map((layer) => {
                  const ofLayer = ops.filter((o) => o.layer === layer);
                  return (
                    <figure
                      key={layer}
                      className="lp-admin-layer"
                      data-wide={layer === "engrave" ? "true" : undefined}
                      data-separate={layer === "applique" ? "true" : undefined}
                    >
                      <CutLayerView
                        svgText={svgText}
                        layer={layer}
                        widthMm={board.widthMm}
                        heightMm={board.heightMm}
                        boxPx={layer === "engrave" ? 300 : 170}
                      />
                      <figcaption>
                        <strong>
                          <span className="lp-admin-badge" data-layer={layer}>
                            {LAYER_DISPLAY[layer].badge}
                          </span>{" "}
                          {LAYER_DISPLAY[layer].label}
                        </strong>
                        {layer === "applique" && (
                          <span className="lp-admin-layer-sep"> — separate 1/8&Prime; stock</span>
                        )}
                        <ul>
                          {ofLayer.map((o, i) => (
                            <li
                              key={`${o.label}-${i}`}
                              className={o.offBoard ? "lp-admin-offboard" : undefined}
                            >
                              {o.label} {o.round ? `⌀ ${trim(o.wMm)}` : `${trim(o.wMm)} × ${trim(o.hMm)}`} mm
                              at {trim(o.xMm + o.wMm / 2)}, {trim(o.yMm + o.hMm / 2)}
                              {o.offBoard && " — OFF THE BLANK"}
                            </li>
                          ))}
                        </ul>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
              {unusedLayers.length > 0 && (
                <p className="lp-admin-unused">
                  Not used on this piece:{" "}
                  {unusedLayers.map((l) => (
                    <span key={l} className="lp-admin-chip">
                      {LAYER_DISPLAY[l].badge} {LAYER_DISPLAY[l].label}
                    </span>
                  ))}
                </p>
              )}
              <p className="lp-admin-buildsheet-note">
                All layer views are drawn at the same scale, in run order.
              </p>
            </>
          )}
          <p className="lp-admin-buildsheet-note">
            Measured from the cut file itself, origin top-left of the blank. Appliqué
            runs on its own sheet of 1/8&Prime; stock — not in the same pass as the backer.
          </p>
        </>
      )}

      {ops && ops.length === 0 && (
        <p className="lp-admin-buildsheet-error">
          The cut file came back with nothing measurable on it.
        </p>
      )}
    </div>
  );
}
