"use client";

import { useEffect, useId, useRef } from "react";
import { DRAWING_PAPER, LAYER_DISPLAY, RUN_ORDER, type CutLayerRole } from "@/lib/cutLayers";
import { cloneCutShape, collectCutShapes, type CutOp, type CutShape } from "@/lib/cutFileShapes";
import { getProofWood, isBlankOutline } from "@/lib/woodProof";
import type { BackerWoodFinish } from "./ModularFrameBuilder";

export type ProofMode = "wood" | "plan";

interface Props {
  /** The cut file, as fetched. Same string the layer cards are given. */
  svgText: string;
  widthMm: number;
  heightMm: number;
  /** Which species the backer is, so the board is drawn as the one being cut. */
  wood?: BackerWoodFinish;
  /**
   * "wood" draws the finished piece. "plan" draws every layer at once in the
   * admin's layer inks, which is the one view the per-layer cards cannot give:
   * whether two operations collide.
   */
  mode: ProofMode;
  boxPx?: number;
  /**
   * The measured operations, to caption each shape with its size.
   *
   * Taken from the build sheet rather than measured here on purpose: these are
   * the numbers already shown in the table and printed for the bench, so a
   * caption cannot drift from the row it belongs to.
   */
  ops?: CutOp[];
  showSizes?: boolean;
}

const NS = "http://www.w3.org/2000/svg";

/**
 * The whole job on one drawing — either as the finished piece, or as every
 * layer at once.
 *
 * The per-layer cards answer "where does this piece sit"; the engrave proof
 * answers "does the name read right". Neither answers the question that costs a
 * blank: does the lettering clear the recess. An operation can be correct on
 * its own card and still land on top of another one, and the first time anyone
 * sees that today is when the clay disc will not seat over a burned line.
 *
 * Like the layer cards, this FILTERS the real cut file rather than redrawing
 * the layout. Anything redrawn here would be a second opinion about geometry
 * that lib/cutfile.ts already decided, and the day the two drifted this view
 * would be reassuring about a file it no longer describes.
 *
 * What is drawn on top of that geometry is interpretation, and is kept honest
 * two ways. The burn ink comes from the species rather than being one black,
 * because char on walnut genuinely does not read the way char on birch does —
 * a proof that flatters dark stock is worse than no proof. And every recess
 * keeps its true cut line visible under the shading, so what is being judged
 * is the hole the machine will make rather than the picture standing for it.
 */
export function CutProofComposite({
  svgText,
  widthMm,
  heightMm,
  wood,
  mode,
  boxPx = 520,
  ops,
  showSizes = false,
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
    const species = getProofWood(wood);
    const onWood = mode === "wood";

    const padMm = onWood ? (showSizes ? 14 : 10) : 8;
    const vbW = widthMm + padMm * 2;
    const vbH = heightMm + padMm * 2;

    const out = document.createElementNS(NS, "svg");
    out.setAttribute("viewBox", `${-padMm} ${-padMm} ${vbW} ${vbH}`);
    out.setAttribute("width", String(boxPx));
    out.setAttribute("height", String(Math.round((boxPx * vbH) / vbW)));
    out.setAttribute("role", "img");
    out.setAttribute(
      "aria-label",
      onWood
        ? `The finished piece on ${species.label}, ${widthMm} by ${heightMm} millimetres`
        : `Every cut and engrave operation together on a ${widthMm} by ${heightMm} millimetre blank`
    );

    const defs = document.createElementNS(NS, "defs");
    out.appendChild(defs);

    /* ---------------- ground ---------------- */
    const ground = document.createElementNS(NS, "rect");
    ground.setAttribute("x", String(-padMm));
    ground.setAttribute("y", String(-padMm));
    ground.setAttribute("width", String(vbW));
    ground.setAttribute("height", String(vbH));
    ground.setAttribute("fill", onWood ? "transparent" : DRAWING_PAPER);
    out.appendChild(ground);

    if (onWood) {
      /* Grain, lit, and a bevel. Built as defs so the board and every raised
       * appliqué piece are faced from the same stock rather than two guesses. */
      const pat = document.createElementNS(NS, "pattern");
      pat.setAttribute("id", `grain-${uid}`);
      pat.setAttribute("patternUnits", "userSpaceOnUse");
      pat.setAttribute("width", String(widthMm));
      pat.setAttribute("height", String(heightMm));
      const under = document.createElementNS(NS, "rect");
      under.setAttribute("width", String(widthMm));
      under.setAttribute("height", String(heightMm));
      under.setAttribute("fill", species.base);
      pat.appendChild(under);
      const img = document.createElementNS(NS, "image");
      img.setAttribute("href", species.texture);
      img.setAttribute("width", String(widthMm));
      img.setAttribute("height", String(heightMm));
      img.setAttribute("preserveAspectRatio", "xMidYMid slice");
      img.setAttribute("opacity", String(species.textureAlpha));
      pat.appendChild(img);
      defs.appendChild(pat);

      const lit = document.createElementNS(NS, "linearGradient");
      lit.setAttribute("id", `lit-${uid}`);
      lit.setAttribute("x1", "0");
      lit.setAttribute("y1", "0");
      lit.setAttribute("x2", "0.35");
      lit.setAttribute("y2", "1");
      [
        ["0%", "#ffffff", "0.13"],
        ["48%", "#ffffff", "0.02"],
        ["100%", "#000000", "0.2"],
      ].forEach(([off, col, op]) => {
        const s = document.createElementNS(NS, "stop");
        s.setAttribute("offset", off);
        s.setAttribute("stop-color", col);
        s.setAttribute("stop-opacity", op);
        lit.appendChild(s);
      });
      defs.appendChild(lit);

      /* Recesses read as holes because of the shadow the wall casts into them,
       * not because they are filled dark — a flat dark disc looks printed on. */
      const pocket = document.createElementNS(NS, "radialGradient");
      pocket.setAttribute("id", `pocket-${uid}`);
      pocket.setAttribute("cx", "50%");
      pocket.setAttribute("cy", "44%");
      pocket.setAttribute("r", "55%");
      [
        ["55%", "0"],
        ["100%", "0.62"],
      ].forEach(([off, op]) => {
        const s = document.createElementNS(NS, "stop");
        s.setAttribute("offset", off);
        s.setAttribute("stop-color", "#000000");
        s.setAttribute("stop-opacity", op);
        pocket.appendChild(s);
      });
      defs.appendChild(pocket);
    }

    /* ---------------- sort the file into layers ---------------- */
    const byRole: Record<CutLayerRole, CutShape[]> = {
      engrave: [],
      cut: [],
      score: [],
      applique: [],
    };
    collectCutShapes(src, document).forEach((s) => byRole[s.role].push(s));

    const total = RUN_ORDER.reduce((n, r) => n + byRole[r].length, 0);
    if (total === 0) {
      const none = document.createElementNS(NS, "text");
      none.setAttribute("x", String(widthMm / 2));
      none.setAttribute("y", String(heightMm / 2));
      none.setAttribute("text-anchor", "middle");
      none.setAttribute("fill", "#8d867e");
      none.setAttribute("font-size", "9");
      none.textContent = "nothing in this cut file";
      out.appendChild(none);
      node.appendChild(out);
      return;
    }

    /* The board itself. Drawn from the outline in the file when the file has
     * one, so the proof shows the shape that will actually be cut rather than a
     * rectangle standing in for it. */
    const board = document.createElementNS(NS, "g");
    out.appendChild(board);
    const marks = document.createElementNS(NS, "g");
    out.appendChild(marks);

    /* Measured only once everything is laid out: getBBox reports on nothing
     * that is not in the document. The holes have to be separated from the
     * outline before either can be drawn, so they go in, get measured, and are
     * then styled in place. */
    const staged = document.createElementNS(NS, "g");
    staged.setAttribute("visibility", "hidden");
    out.appendChild(staged);
    byRole.cut.forEach((s) => staged.appendChild(s.node));
    node.appendChild(out);

    const holes: CutShape[] = [];
    /* A for-of rather than forEach: assigning to `outline` inside a callback
     * is invisible to the compiler's flow analysis, which then reads every
     * later use of it as unreachable. */
    let outline: CutShape | null = null;
    for (const s of byRole.cut) {
      let b: DOMRect | null = null;
      try {
        /* Measured on `node`, not on the shape: a shape wrapped in its
         * ancestors' transforms is only the right size once they are applied. */
        b = (s.node as SVGGraphicsElement).getBBox();
      } catch {
        b = null;
      }
      if (b && outline === null && isBlankOutline(b, widthMm, heightMm)) outline = s;
      else holes.push(s);
    }
    staged.remove();

    const styleStroke = (el: SVGElement, role: CutLayerRole, w: number) => {
      const d = LAYER_DISPLAY[role];
      el.setAttribute("stroke", d.ink);
      el.setAttribute("stroke-width", String(w));
      if (d.dash) el.setAttribute("stroke-dasharray", d.dash);
      el.setAttribute("fill", "none");
    };

    if (onWood) {
      /* The face. Clipped to the outline so a shaped blank is shaped here too. */
      const clip = document.createElementNS(NS, "clipPath");
      clip.setAttribute("id", `face-${uid}`);
      if (outline) {
        const c = cloneCutShape(outline);
        c.shape.removeAttribute("stroke");
        c.shape.setAttribute("fill", "#000");
        clip.appendChild(c.node);
      } else {
        const r = document.createElementNS(NS, "rect");
        r.setAttribute("width", String(widthMm));
        r.setAttribute("height", String(heightMm));
        clip.appendChild(r);
      }
      defs.appendChild(clip);

      const face = document.createElementNS(NS, "g");
      face.setAttribute("clip-path", `url(#face-${uid})`);
      const faceRect = document.createElementNS(NS, "rect");
      faceRect.setAttribute("x", "0");
      faceRect.setAttribute("y", "0");
      faceRect.setAttribute("width", String(widthMm));
      faceRect.setAttribute("height", String(heightMm));
      faceRect.setAttribute("fill", `url(#grain-${uid})`);
      face.appendChild(faceRect);
      const litRect = faceRect.cloneNode(true) as SVGElement;
      litRect.setAttribute("fill", `url(#lit-${uid})`);
      face.appendChild(litRect);
      board.appendChild(face);

      if (outline) {
        const edge = cloneCutShape(outline);
        edge.shape.setAttribute("fill", "none");
        edge.shape.setAttribute("stroke", "#000000");
        edge.shape.setAttribute("stroke-opacity", "0.5");
        edge.shape.setAttribute("stroke-width", "1.2");
        board.appendChild(edge.node);
      }

      // Burned marks.
      byRole.engrave.forEach((s) => {
        s.shape.setAttribute("opacity", String(species.burnAlpha));
        if (s.filled) s.shape.setAttribute("fill", species.burn);
        else {
          s.shape.setAttribute("stroke", species.burn);
          s.shape.setAttribute("stroke-width", "0.9");
        }
        marks.appendChild(s.node);
      });

      // Score lines: shallow, so they show as a lighter scratch, not a burn.
      byRole.score.forEach((s) => {
        s.shape.setAttribute("fill", "none");
        s.shape.setAttribute("stroke", species.burn);
        s.shape.setAttribute("stroke-opacity", "0.45");
        s.shape.setAttribute("stroke-width", "0.7");
        marks.appendChild(s.node);
      });

      // Recesses: a void, its wall, and the true cut line kept visible.
      holes.forEach((hole) => {
        const wall = cloneCutShape(hole);
        wall.shape.setAttribute("fill", species.kerfEdge);
        wall.shape.setAttribute("stroke", "none");
        marks.appendChild(wall.node);
        const shade = cloneCutShape(hole);
        shade.shape.setAttribute("fill", `url(#pocket-${uid})`);
        shade.shape.setAttribute("stroke", "none");
        marks.appendChild(shade.node);
        const line = cloneCutShape(hole);
        line.shape.setAttribute("fill", "none");
        line.shape.setAttribute("stroke", "#000000");
        line.shape.setAttribute("stroke-opacity", "0.55");
        line.shape.setAttribute("stroke-width", "0.9");
        marks.appendChild(line.node);
      });

      /* Appliqué sits ON the board, so it is the one thing drawn proud:
       * a shadow beneath it and the same grain on its face. */
      byRole.applique.forEach((piece) => {
        /* Offset on a wrapper, never on the shape: the shape may already carry
         * a transform of its own that this would overwrite. */
        const lift = document.createElementNS(NS, "g");
        lift.setAttribute("transform", "translate(0.9 1.2)");
        const shadow = cloneCutShape(piece);
        shadow.shape.setAttribute("fill", "#000000");
        shadow.shape.setAttribute("fill-opacity", "0.42");
        shadow.shape.setAttribute("stroke", "none");
        lift.appendChild(shadow.node);
        marks.appendChild(lift);
        piece.shape.setAttribute("fill", `url(#grain-${uid})`);
        piece.shape.setAttribute("stroke", LAYER_DISPLAY.applique.ink);
        piece.shape.setAttribute("stroke-opacity", "0.25");
        piece.shape.setAttribute("stroke-width", "0.4");
        marks.appendChild(piece.node);
      });
    } else {
      /* Plan: every layer at once, in the inks the layer cards already use, so
       * a shape means the same thing here as on its own card. Drawn in running
       * order, which puts cut last and on top — the line that decides whether
       * anything else survives. */
      if (outline) {
        const fill = cloneCutShape(outline);
        fill.shape.setAttribute("fill", "#ffffff");
        fill.shape.setAttribute("stroke", "none");
        board.appendChild(fill.node);
      }
      RUN_ORDER.forEach((role) => {
        const list = role === "cut" ? [...holes, ...(outline ? [outline] : [])] : byRole[role];
        list.forEach((item) => {
          if (item.filled && LAYER_DISPLAY[role].fill) {
            item.shape.setAttribute("fill", LAYER_DISPLAY[role].ink);
            item.shape.setAttribute("stroke", "none");
          } else {
            styleStroke(item.shape, role, role === "cut" ? 1.2 : 0.8);
          }
          marks.appendChild(item.node);
        });
      });
    }

    /* ---------------- sizes ----------------
     * Captions go last so nothing is drawn over them, and each one is clamped
     * back inside the blank: a label that runs off the board is unreadable
     * exactly when the piece it describes is near an edge, which is where
     * sizes get checked most. Below the shape by default, above it when the
     * shape is near the bottom. */
    if (showSizes && ops && ops.length > 0) {
      const mm = (n: number) => String(Math.round(n * 10) / 10);
      const labels = document.createElementNS(NS, "g");
      labels.setAttribute("font-family", "ui-monospace, Menlo, monospace");
      labels.setAttribute("font-size", "5");
      out.appendChild(labels);

      ops.forEach((op) => {
        const text = op.round && Math.abs(op.wMm - op.hMm) < 0.5
          ? `\u00f8 ${mm(op.wMm)}`
          : `${mm(op.wMm)} \u00d7 ${mm(op.hMm)}`;
        const cx = op.xMm + op.wMm / 2;
        const below = op.yMm + op.hMm > heightMm * 0.82;
        const cy = below ? op.yMm - 3.4 : op.yMm + op.hMm + 7;

        const w = text.length * 2.9 + 4;
        const x = Math.max(2, Math.min(widthMm - w - 2, cx - w / 2));
        const y = Math.max(7, Math.min(heightMm - 2, cy));

        const plate = document.createElementNS(NS, "rect");
        plate.setAttribute("x", String(x));
        plate.setAttribute("y", String(y - 5.2));
        plate.setAttribute("width", String(w));
        plate.setAttribute("height", "7");
        plate.setAttribute("rx", "1.6");
        /* A plate rather than a halo: on walnut a light label needs a dark
         * backing and on maple a dark one needs light, and one plate carrying
         * its own contrast works on every species without being tuned per
         * wood. */
        plate.setAttribute("fill", onWood ? "#000000" : "#ffffff");
        plate.setAttribute("fill-opacity", onWood ? "0.62" : "0.9");
        labels.appendChild(plate);

        const t = document.createElementNS(NS, "text");
        t.setAttribute("x", String(x + w / 2));
        t.setAttribute("y", String(y));
        t.setAttribute("text-anchor", "middle");
        t.setAttribute("fill", onWood ? "#f2ece0" : "#4a443c");
        /* An operation that cannot be cut is the one caption that has to
         * interrupt: it is drawn in the cut ink so it reads as a fault rather
         * than as a measurement. */
        if (op.offBoard) t.setAttribute("fill", LAYER_DISPLAY.cut.ink);
        t.textContent = op.offBoard ? `${text} \u2014 off board` : text;
        labels.appendChild(t);
      });

      // The blank's own size, outside the board where nothing competes with it.
      const overall = document.createElementNS(NS, "text");
      overall.setAttribute("x", String(widthMm / 2));
      overall.setAttribute("y", String(heightMm + padMm - 1.5));
      overall.setAttribute("text-anchor", "middle");
      overall.setAttribute("fill", onWood ? "#8e8779" : "#6b645c");
      overall.setAttribute("font-size", "5");
      overall.textContent = `${mm(widthMm)} \u00d7 ${mm(heightMm)} mm blank`;
      labels.appendChild(overall);
    }
  }, [svgText, widthMm, heightMm, wood, mode, boxPx, ops, showSizes, uid]);

  return <div ref={host} className="lp-admin-proof-composite" />;
}
