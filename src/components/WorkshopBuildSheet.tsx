"use client";

import { useCallback, useEffect, useState } from "react";
import type { ModularFrameConfig } from "./ModularFrameBuilder";
import type { PhysicalDimensions } from "@/lib/dimensions";
import { CUT_LAYERS } from "@/lib/cutLayers";
import { getFurVial, vialPocketMm } from "@/data/furVials";
import { ENGRAVING_FONTS } from "@/data/engraving-fonts";
import { buildBenchSheet } from "@/lib/printSheet";
import { CutLayerView } from "./CutLayerView";

interface Props {
  /** The query string the cut-file endpoint is called with, minus the leading ?. */
  cutFileQuery: string;
  config?: ModularFrameConfig;
  dimensions?: PhysicalDimensions;
}

interface CutOp {
  label: string;
  layer: "engrave" | "cut" | "score" | "applique";
  /** Millimetres from the top-left of the blank, which is the laser's origin. */
  xMm: number;
  yMm: number;
  wMm: number;
  hMm: number;
  round: boolean;
  /** True when the operation falls outside the blank — it cannot be cut. */
  offBoard?: boolean;
}

const LAYER_OF: Record<string, CutOp["layer"]> = {
  [CUT_LAYERS.engrave.toLowerCase()]: "engrave",
  [CUT_LAYERS.cut.toLowerCase()]: "cut",
  [CUT_LAYERS.score.toLowerCase()]: "score",
  [CUT_LAYERS.applique.toLowerCase()]: "applique",
};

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
export function WorkshopBuildSheet({ cutFileQuery, config, dimensions }: Props) {
  const [ops, setOps] = useState<CutOp[] | null>(null);
  /** The cut file itself, kept so each layer can be drawn on its own. */
  const [svgText, setSvgText] = useState<string | null>(null);
  const [showLayers, setShowLayers] = useState(false);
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

        const nameFor = (el: Element, layer: CutOp["layer"], i: number): string => {
          const tag = el.tagName.toLowerCase();
          if (tag === "circle") return "Clay paw recess";
          if (tag === "rect") {
            const w = Number(el.getAttribute("width")) || 0;
            const h = Number(el.getAttribute("height")) || 0;
            if (Math.abs(w - widthMm) < 1 && Math.abs(h - heightMm) < 1) return "Blank outline";
            return h > w ? "Fur vial pocket" : "Photo aperture";
          }
          if (tag === "g") return "Symbol";
          if (layer === "applique") return "Raised lettering";
          return i === 0 ? "Lettering" : "Lettering (line)";
        };

        const targets = [...svg.querySelectorAll("circle, rect, path, g")].filter(
          (el) => !(el.tagName.toLowerCase() === "path" && el.closest("g"))
        );
        const rootCtm = svg.getScreenCTM();
        targets.forEach((el, i) => {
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
            label: nameFor(el, layer, i),
            layer,
            xMm: x,
            yMm: y,
            wMm: w,
            hMm: h,
            round: el.tagName.toLowerCase() === "circle",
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

  useEffect(() => {
    setOps(null);
    setSvgText(null);
    setShowLayers(false);
    setError(null);
  }, [cutFileQuery]);

  const vial = config?.showVial ? getFurVial(config.vialSizeId) : null;
  const pocket = vial ? vialPocketMm(vial) : null;
  const font = ENGRAVING_FONTS.find((f) => f.id === config?.fontId);

  const spec: Array<[string, string]> = [];
  if (dimensions) {
    spec.push(["Blank", `${dimensions.imperialLabel} · ${dimensions.widthMm} × ${dimensions.heightMm} mm`]);
  }
  if (config) {
    spec.push(["Outer moulding", config.frameWood]);
    spec.push(["Backer board", config.backerWood]);
    const pieces = [
      config.showClay && "clay paw recess",
      config.showVial && "fur vial pocket",
      config.showPhoto && "photo aperture",
      config.showCollar && "collar slots",
    ].filter(Boolean) as string[];
    spec.push(["Pieces", pieces.length ? pieces.join(", ") : "lettering only"]);
    if (config.showPhoto) {
      spec.push(["Photo frame", `${config.photoFrameStyle} · ${config.photoFrameFinish}`]);
    }
    if (config.showCollar) spec.push(["Collar", config.collarStyle]);
    if (pocket) {
      spec.push([
        "Fur vial",
        `${vial?.label ?? config.vialSizeId} · pocket ${pocket.widthMm} × ${pocket.heightMm} mm`,
      ]);
    }
    spec.push(["Lettering font", font?.label ?? config.fontId]);
    spec.push([
      "Name",
      config.letteringStyle === "raised"
        ? `raised appliqué · ${config.raisedFinish}`
        : "engraved",
    ]);
    spec.push([
      "Quote & dates",
      config.subLetteringStyle === "raised"
        ? `raised appliqué · ${config.raisedFinish}`
        : "engraved",
    ]);
    if (config.symbolId && config.symbolId !== "none") {
      spec.push([
        "Symbol",
        `${config.symbolId} · ${config.symbolScale}% · ${
          config.symbolStyle === "raised" ? "raised appliqué" : "engraved"
        }`,
      ]);
    }
    spec.push(["Arrangement", config.layoutTouched ? "customer's own" : "automatic"]);
    if (config.burnDarkness && config.burnDarkness !== 100) {
      spec.push([
        "Burn darkness",
        `${config.burnDarkness}% \u2014 trimmed onto engrave power when the job is compiled`,
      ]);
    }
  }

  const [printing, setPrinting] = useState(false);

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
        widthMm: qNum("w", dimensions?.widthMm ?? 203),
        heightMm: qNum("h", dimensions?.heightMm ?? 254),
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
  }, [cutFileQuery, ops, spec, dimensions]);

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

      {ops && ops.length > 0 && (
        <>
          <table className="lp-admin-cuttable">
            <thead>
              <tr>
                <th>Operation</th>
                <th>Layer</th>
                <th>Centre X</th>
                <th>Centre Y</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              {ops.map((o, i) => (
                <tr key={`${o.label}-${i}`} className={o.offBoard ? "lp-admin-offboard" : undefined}>
                  <td>
                    {o.label}
                    {o.offBoard && " — OFF THE BLANK"}
                  </td>
                  <td>{LAYER_LABEL[o.layer]}</td>
                  <td>{(o.xMm + o.wMm / 2).toFixed(1)} mm</td>
                  <td>{(o.yMm + o.hMm / 2).toFixed(1)} mm</td>
                  <td>
                    {o.round
                      ? `⌀ ${o.wMm.toFixed(1)} mm`
                      : `${o.wMm.toFixed(1)} × ${o.hMm.toFixed(1)} mm`}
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
            <div className="lp-admin-layers">
              {(["engrave", "cut", "score", "applique"] as const).map((layer) => {
                const ofLayer = ops.filter((o) => o.layer === layer);
                return (
                  <figure key={layer} className="lp-admin-layer">
                    <CutLayerView
                      svgText={svgText}
                      colour={CUT_LAYERS[layer]}
                      widthMm={dimensions?.widthMm ?? 203}
                      heightMm={dimensions?.heightMm ?? 254}
                    />
                    <figcaption>
                      <strong>{LAYER_LABEL[layer]}</strong>
                      {ofLayer.length === 0 ? (
                        <span className="lp-admin-layer-none"> — not used</span>
                      ) : (
                        <ul>
                          {ofLayer.map((o, i) => (
                            <li key={`${o.label}-${i}`} className={o.offBoard ? "lp-admin-offboard" : undefined}>
                              {o.label}{" "}
                              {o.round
                                ? `⌀ ${o.wMm.toFixed(1)}`
                                : `${o.wMm.toFixed(1)} × ${o.hMm.toFixed(1)}`}{" "}
                              mm at {(o.xMm + o.wMm / 2).toFixed(1)},{" "}
                              {(o.yMm + o.hMm / 2).toFixed(1)}
                              {o.offBoard && " — OFF THE BLANK"}
                            </li>
                          ))}
                        </ul>
                      )}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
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
