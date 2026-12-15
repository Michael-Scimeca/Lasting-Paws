"use client";

import { useEffect, useRef } from "react";

interface Props {
  /** The cut file, as fetched. */
  svgText: string;
  /** Hex of the layer to keep, e.g. "#ff0000". */
  colour: string;
  widthMm: number;
  heightMm: number;
  /** Drawn width on screen, px. */
  boxPx?: number;
}

function colourOf(el: Element): string {
  const stroke = (el.getAttribute("stroke") ?? "").trim().toLowerCase();
  const fill = (el.getAttribute("fill") ?? "").trim().toLowerCase();
  if (stroke && stroke !== "none") return stroke;
  if (fill && fill !== "none") return fill;
  return "";
}

/**
 * One operation layer of the cut file, drawn on its own.
 *
 * The whole file at thumbnail size is a tangle: engraved lettering, cut
 * recesses and score lines all overlap, and the thing you need to check is
 * usually one of them. Shown alone against the outline of the blank, a recess
 * that has drifted or a line that will run under the moulding is obvious.
 *
 * It filters the real file rather than redrawing it. Anything redrawn here
 * would be a second opinion about the geometry; this is the geometry, with the
 * other layers taken out.
 */
export function CutLayerView({ svgText, colour, widthMm, heightMm, boxPx = 150 }: Props) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    node.replaceChildren();

    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    if (doc.querySelector("parsererror")) return;
    const src = doc.documentElement;

    const ns = "http://www.w3.org/2000/svg";
    const out = document.createElementNS(ns, "svg");
    out.setAttribute("viewBox", `0 0 ${widthMm} ${heightMm}`);
    out.setAttribute("width", String(boxPx));
    out.setAttribute("height", String(Math.round((boxPx * heightMm) / widthMm)));
    out.setAttribute("role", "img");

    // The blank, so a layer alone still shows where it sits on the board.
    const board = document.createElementNS(ns, "rect");
    board.setAttribute("x", "0");
    board.setAttribute("y", "0");
    board.setAttribute("width", String(widthMm));
    board.setAttribute("height", String(heightMm));
    board.setAttribute("fill", "none");
    board.setAttribute("stroke", "rgba(255,255,255,0.22)");
    board.setAttribute("stroke-width", "0.8");
    out.appendChild(board);

    const want = colour.trim().toLowerCase();
    let kept = 0;
    src.querySelectorAll("path, circle, rect, line, polyline, polygon, ellipse").forEach((el) => {
      if (colourOf(el) !== want) return;
      // Nodes are imported rather than re-serialized: no string ever gets
      // re-parsed as markup, and the geometry arrives exactly as the file has it.
      const copy = document.importNode(el, true) as SVGElement;
      // Engrave is a fill in the file; on a dark panel it needs to read as ink.
      if ((el.getAttribute("fill") ?? "").trim().toLowerCase() === want) {
        copy.setAttribute("fill", want === "#000000" ? "#e8dcc8" : want);
      }
      if ((el.getAttribute("stroke") ?? "").trim().toLowerCase() === want) {
        copy.setAttribute("stroke", want);
        copy.setAttribute("stroke-width", "0.7");
      }
      out.appendChild(copy);
      kept += 1;
    });

    if (kept === 0) {
      const none = document.createElementNS(ns, "text");
      none.setAttribute("x", String(widthMm / 2));
      none.setAttribute("y", String(heightMm / 2));
      none.setAttribute("text-anchor", "middle");
      none.setAttribute("fill", "rgba(255,255,255,0.4)");
      none.setAttribute("font-size", "10");
      none.textContent = "nothing on this layer";
      out.appendChild(none);
    }

    node.appendChild(out);
  }, [svgText, colour, widthMm, heightMm, boxPx]);

  return <div ref={host} className="lp-admin-layerview" />;
}
