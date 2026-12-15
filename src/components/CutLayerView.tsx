"use client";

import { useEffect, useId, useRef } from "react";
import { CUT_LAYERS, DRAWING_PAPER, LAYER_DISPLAY, type CutLayerRole } from "@/lib/cutLayers";

interface Props {
  /** The cut file, as fetched. */
  svgText: string;
  layer: CutLayerRole;
  widthMm: number;
  heightMm: number;
  /** Drawn width on screen, px. */
  boxPx?: number;
  /** Overall blank dimensions and a scale bar. Off for the large proof view. */
  annotate?: boolean;
  /** Marks which way up the piece reads. Only worth it on the proof. */
  orientation?: boolean;
  /**
   * Crop to what is actually on the layer, rather than showing the whole blank.
   *
   * On the proof the job is to read the lettering, and an 8 x 10in blank spends
   * four fifths of the panel on bare wood: the text ends up small in the middle
   * of nothing. Cropping spends the pixels on the thing being checked. The
   * layer cards keep the whole blank, because there the question is where a
   * piece sits, not what it says.
   */
  crop?: boolean;
}

function colourOf(el: Element): string {
  const stroke = (el.getAttribute("stroke") ?? "").trim().toLowerCase();
  const fill = (el.getAttribute("fill") ?? "").trim().toLowerCase();
  if (stroke && stroke !== "none") return stroke;
  if (fill && fill !== "none") return fill;
  return "";
}

const NS = "http://www.w3.org/2000/svg";

/**
 * One operation layer of the cut file, drawn on its own.
 *
 * The whole file at once is a tangle — lettering, recesses and score lines on
 * top of each other — and what is being checked is usually one of them.
 *
 * It draws on paper rather than on the dark panel the admin is built from.
 * Burning darkens wood, so dark marks on a warm light ground is what the piece
 * will actually look like, and cream on black is its negative. It also reads
 * better: the advantage of dark-on-light for proofreading grows as the text
 * gets smaller, which is exactly the case here.
 *
 * It filters the real file rather than redrawing it. Anything redrawn would be
 * a second opinion about the geometry; this is the geometry with the other
 * layers taken out. Nodes are imported from the parsed document, so no markup
 * is ever rebuilt from a string on the way through.
 */
export function CutLayerView({
  svgText,
  layer,
  widthMm,
  heightMm,
  boxPx = 150,
  annotate = true,
  orientation = false,
  crop = false,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    node.replaceChildren();

    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    if (doc.querySelector("parsererror")) return;
    const src = doc.documentElement;
    const style = LAYER_DISPLAY[layer];

    /* Room below the blank for the dimension line and the scale bar, in the
     * same millimetres as the drawing so nothing has to be converted twice. */
    const padMm = annotate ? 16 : 2;
    const out = document.createElementNS(NS, "svg");
    out.setAttribute("viewBox", `${-padMm} ${-padMm / 2} ${widthMm + padMm * 2} ${heightMm + padMm * 1.6}`);
    out.setAttribute("width", String(boxPx));
    out.setAttribute(
      "height",
      String(Math.round((boxPx * (heightMm + padMm * 1.6)) / (widthMm + padMm * 2)))
    );
    out.setAttribute("role", "img");
    out.setAttribute("aria-label", `${style.label} layer, ${widthMm} by ${heightMm} millimetre blank`);

    if (style.hatch) {
      const defs = document.createElementNS(NS, "defs");
      const pat = document.createElementNS(NS, "pattern");
      pat.setAttribute("id", `hatch-${uid}`);
      pat.setAttribute("width", "4");
      pat.setAttribute("height", "4");
      pat.setAttribute("patternTransform", "rotate(45)");
      pat.setAttribute("patternUnits", "userSpaceOnUse");
      const line = document.createElementNS(NS, "line");
      line.setAttribute("x1", "0");
      line.setAttribute("y1", "0");
      line.setAttribute("x2", "0");
      line.setAttribute("y2", "4");
      line.setAttribute("stroke", style.ink);
      line.setAttribute("stroke-width", "1.4");
      pat.appendChild(line);
      defs.appendChild(pat);
      out.appendChild(defs);
    }

    // The paper.
    const paper = document.createElementNS(NS, "rect");
    paper.setAttribute("x", String(-padMm));
    paper.setAttribute("y", String(-padMm / 2));
    paper.setAttribute("width", String(widthMm + padMm * 2));
    paper.setAttribute("height", String(heightMm + padMm * 1.6));
    paper.setAttribute("fill", DRAWING_PAPER);
    out.appendChild(paper);

    // The blank, so a layer on its own still shows where it sits on the board.
    const board = document.createElementNS(NS, "rect");
    board.setAttribute("x", "0");
    board.setAttribute("y", "0");
    board.setAttribute("width", String(widthMm));
    board.setAttribute("height", String(heightMm));
    board.setAttribute("fill", "none");
    board.setAttribute("stroke", "#9a9289");
    board.setAttribute("stroke-width", "0.6");
    if (!crop) out.appendChild(board);

    const content = document.createElementNS(NS, "g");
    out.appendChild(content);

    const want = CUT_LAYERS[layer].toLowerCase();
    let kept = 0;
    src.querySelectorAll("path, circle, rect, line, polyline, polygon, ellipse").forEach((el) => {
      if (colourOf(el) !== want) return;
      const copy = document.importNode(el, true) as SVGElement;
      const isFill = (el.getAttribute("fill") ?? "").trim().toLowerCase() === want;
      if (isFill) {
        copy.setAttribute("fill", style.hatch ? `url(#hatch-${uid})` : style.ink);
        if (style.hatch) {
          copy.setAttribute("stroke", style.ink);
          copy.setAttribute("stroke-width", "0.6");
          if (style.dash) copy.setAttribute("stroke-dasharray", style.dash);
        }
      }
      if ((el.getAttribute("stroke") ?? "").trim().toLowerCase() === want) {
        copy.setAttribute("stroke", style.ink);
        copy.setAttribute("stroke-width", layer === "cut" ? "1.3" : "0.9");
        if (style.dash) copy.setAttribute("stroke-dasharray", style.dash);
      }
      content.appendChild(copy);
      kept += 1;
    });

    if (kept === 0) {
      const none = document.createElementNS(NS, "text");
      none.setAttribute("x", String(widthMm / 2));
      none.setAttribute("y", String(heightMm / 2));
      none.setAttribute("text-anchor", "middle");
      none.setAttribute("fill", "#8d867e");
      none.setAttribute("font-size", "9");
      none.textContent = "nothing on this layer";
      out.appendChild(none);
    }

    if (annotate) {
      /* The blank's real size, written on it. A ratio like 1:2 means nothing on
       * a screen, where a pixel has no fixed size; a known dimension does. */
      const dim = document.createElementNS(NS, "text");
      dim.setAttribute("x", String(widthMm / 2));
      dim.setAttribute("y", String(heightMm + padMm * 0.75));
      dim.setAttribute("text-anchor", "middle");
      dim.setAttribute("fill", "#6b645c");
      dim.setAttribute("font-size", "7.5");
      dim.textContent = `${widthMm} × ${heightMm} mm blank`;
      out.appendChild(dim);

      // A scale bar stays true whatever size the card is drawn at.
      const barMm = 50;
      const y = heightMm + padMm * 1.15;
      const bar = document.createElementNS(NS, "path");
      bar.setAttribute(
        "d",
        `M0 ${y} h${barMm} M0 ${y - 1.6} v3.2 M${barMm / 2} ${y - 1.2} v2.4 M${barMm} ${y - 1.6} v3.2`
      );
      bar.setAttribute("stroke", "#6b645c");
      bar.setAttribute("stroke-width", "0.5");
      bar.setAttribute("fill", "none");
      out.appendChild(bar);
      const barLabel = document.createElementNS(NS, "text");
      barLabel.setAttribute("x", String(barMm + 3));
      barLabel.setAttribute("y", String(y + 1.8));
      barLabel.setAttribute("fill", "#6b645c");
      barLabel.setAttribute("font-size", "6.5");
      barLabel.textContent = "50 mm";
      out.appendChild(barLabel);
    }

    if (orientation) {
      /* Text burned mirrored is a standard way to lose a blank, and at a glance
       * a reversed name looks like a name. Marking which way the piece reads
       * gives the eye something to check it against. */
      const mark = document.createElementNS(NS, "text");
      mark.setAttribute("x", "0");
      mark.setAttribute("y", "-2");
      mark.setAttribute("fill", "#6b645c");
      mark.setAttribute("font-size", "7");
      mark.textContent = "TOP · reads left → right";
      out.appendChild(mark);
    }

    node.appendChild(out);

    /* Measured after it is in the document, because getBBox only reports on
     * something that has been laid out. */
    if (crop && kept > 0) {
      let b: DOMRect | null = null;
      try {
        b = content.getBBox();
      } catch {
        b = null;
      }
      if (b && b.width > 0 && b.height > 0) {
        const m = Math.max(4, Math.min(widthMm, heightMm) * 0.04);
        const vw = b.width + m * 2;
        const vh = b.height + m * 2 + (orientation ? 7 : 0);
        out.setAttribute(
          "viewBox",
          `${b.x - m} ${b.y - m - (orientation ? 7 : 0)} ${vw} ${vh}`
        );
        out.setAttribute("height", String(Math.round((boxPx * vh) / vw)));
        paper.setAttribute("x", String(b.x - m));
        paper.setAttribute("y", String(b.y - m - (orientation ? 7 : 0)));
        paper.setAttribute("width", String(vw));
        paper.setAttribute("height", String(vh));
        if (orientation) {
          const mark = out.querySelector("text");
          if (mark) {
            mark.setAttribute("x", String(b.x - m + 1));
            mark.setAttribute("y", String(b.y - m - 1));
          }
        }
      }
    }
  }, [svgText, layer, widthMm, heightMm, boxPx, annotate, orientation, crop, uid]);

  return <div ref={host} className="lp-admin-layerview" />;
}
