"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { CUT_LAYERS, LAYER_DISPLAY, type CutLayerRole } from "@/lib/cutLayers";
import { cloneCutShape, collectCutShapes, type CutOp, type CutShape } from "@/lib/cutFileShapes";
import { getProofWood, isBlankOutline } from "@/lib/woodProof";
import { FRAME_ART, FRAME_MM, insertsFor, layerStack } from "@/lib/proofLayers";
import { SLOT_CLEARANCE_MM } from "@/data/collarSlots";
import { downloadPng, downloadSvg, proofFileName, svgDocumentFor } from "@/lib/svgExport";
import type { BackerWoodFinish, CollarStyle, FrameWoodFinish } from "./ModularFrameBuilder";

interface Props {
  svgText: string;
  widthMm: number;
  heightMm: number;
  reference: string;
  wood?: BackerWoodFinish;
  frameWood?: FrameWoodFinish;
  collarStyle?: CollarStyle;
  ops?: CutOp[];
  boxPx?: number;
}

const NS = "http://www.w3.org/2000/svg";
const el = (n: string, a: Record<string, string | number> = {}) => {
  const e = document.createElementNS(NS, n);
  for (const k in a) e.setAttribute(k, String(a[k]));
  return e as SVGElement;
};

/**
 * The whole piece, in layers you can switch off and take away one at a time.
 *
 * The composite proof answers whether the job is right. This answers the
 * question that comes straight after it — give me that one part, on its own,
 * as a file. Today that means opening the cut file in LightBurn and hiding
 * layers by hand to get at a single operation, which is both slower and a
 * place to make a mistake that reaches a blank.
 *
 * Two kinds of layer, kept honestly apart. Machine layers are the cut file's
 * own geometry and nothing else; they leave as SVG in the file's own colours,
 * so an exported layer re-imports as the operation it actually is. Art layers
 * are the board and the photographic inserts, and they leave as PNG, because
 * there is no vector of a clay paw print to hand anybody.
 *
 * The inserts are clipped to the cuts they sit in rather than placed by eye.
 * A picture of a clay disc that floated free of the pocket cut for it would be
 * reassuring about a fit nobody had checked; clipped, it can only ever show
 * the hole the file actually makes.
 */
export function ProofLayers({
  svgText,
  widthMm,
  heightMm,
  reference,
  wood,
  frameWood,
  collarStyle,
  ops,
  boxPx = 560,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const groups = useRef<Record<string, SVGElement>>({});
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasFrame = Boolean(frameWood);
  const stack = useMemo(() => layerStack(ops, hasFrame), [ops, hasFrame]);
  /* Opens as the piece, not as a drawing of it. The cut lines and the size
   * captions are both true and both wrong to lead with: the first question
   * anyone asks of a proof is whether it looks like what the customer chose,
   * and an orange wireframe over the artwork answers a different one. Both are
   * one click away. */
  const [hidden, setHidden] = useState<Set<string>>(() => new Set(["sizes", "cut"]));

  /* ----------------------------------------------------------- draw */
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    node.replaceChildren();
    groups.current = {};

    const doc = new DOMParser().parseFromString(svgText, "image/svg+xml");
    if (doc.querySelector("parsererror")) {
      setError("The cut file could not be read.");
      return;
    }
    setError(null);
    const src = doc.documentElement;
    const species = getProofWood(wood);

    const pad = (hasFrame ? FRAME_MM : 6) + 10;
    const vbW = widthMm + pad * 2;
    const vbH = heightMm + pad * 2;
    const out = el("svg", {
      viewBox: `${-pad} ${-pad} ${vbW} ${vbH}`,
      width: boxPx,
      height: Math.round((boxPx * vbH) / vbW),
      role: "img",
      "aria-label": `Layered proof of ${reference}`,
    }) as SVGSVGElement;
    svgRef.current = out;

    const defs = el("defs");
    out.appendChild(defs);

    // Board texture, shared by the backer and by any raised appliqué face.
    const pat = el("pattern", {
      id: `grain-${uid}`,
      patternUnits: "userSpaceOnUse",
      width: widthMm,
      height: heightMm,
    });
    pat.appendChild(el("rect", { width: widthMm, height: heightMm, fill: species.base }));
    pat.appendChild(
      el("image", {
        href: species.texture,
        width: widthMm,
        height: heightMm,
        preserveAspectRatio: "xMidYMid slice",
        opacity: species.textureAlpha,
      })
    );
    defs.appendChild(pat);

    const lit = el("linearGradient", { id: `lit-${uid}`, x1: 0, y1: 0, x2: 0.35, y2: 1 });
    (
      [
        ["0%", "#ffffff", 0.13],
        ["48%", "#ffffff", 0.02],
        ["100%", "#000000", 0.2],
      ] as const
    ).forEach(([o, c, op]) =>
      lit.appendChild(el("stop", { offset: o, "stop-color": c, "stop-opacity": op }))
    );
    defs.appendChild(lit);

    const pocket = el("radialGradient", { id: `pocket-${uid}`, cx: "50%", cy: "44%", r: "55%" });
    pocket.appendChild(el("stop", { offset: "55%", "stop-color": "#000000", "stop-opacity": 0 }));
    pocket.appendChild(el("stop", { offset: "100%", "stop-color": "#000000", "stop-opacity": 0.62 }));
    defs.appendChild(pocket);

    /* The shadow an insert casts on the board. Drawn here rather than carried
     * in the artwork so it is the same darkness on every species — a shadow
     * painted for pale maple is a smear on walnut. */
    const lift = el("filter", { id: `lift-${uid}`, x: "-12%", y: "-30%", width: "124%", height: "170%" });
    lift.appendChild(
      el("feDropShadow", {
        dx: 0,
        dy: 1.1,
        stdDeviation: 0.9,
        "flood-color": "#000000",
        "flood-opacity": 0.5,
      })
    );
    defs.appendChild(lift);

    /* ---- sort the file ---- */
    const byRole: Record<CutLayerRole, CutShape[]> = { engrave: [], cut: [], score: [], applique: [] };
    collectCutShapes(src, document).forEach((s) => byRole[s.role].push(s));

    // Outline vs holes, measured with ancestor transforms applied.
    const staged = el("g", { visibility: "hidden" });
    out.appendChild(staged);
    byRole.cut.forEach((s) => staged.appendChild(s.node));
    node.appendChild(out);
    /* Boxes are taken here, while the shapes are still in the document:
     * getBBox reports on nothing that is not laid out, and the staging group
     * is about to be removed. Measuring again later silently returned zeros,
     * which bound every insert to no operation at all. */
    const holes: { shape: CutShape; box: DOMRect }[] = [];
    let outline: CutShape | null = null;
    for (const s of byRole.cut) {
      let b: DOMRect | null = null;
      try {
        b = (s.node as SVGGraphicsElement).getBBox();
      } catch {
        b = null;
      }
      if (!b || !(b.width > 0)) continue;
      if (outline === null && isBlankOutline(b, widthMm, heightMm)) outline = s;
      else holes.push({ shape: s, box: b });
    }
    staged.remove();

    const layer = (id: string) => {
      const g = el("g", { "data-layer": id });
      groups.current[id] = g;
      out.appendChild(g);
      return g;
    };

    /* ---- art: frame ---- */
    if (hasFrame && frameWood) {
      layer("frame").appendChild(
        el("image", {
          href: FRAME_ART[frameWood],
          x: -FRAME_MM,
          y: -FRAME_MM,
          width: widthMm + FRAME_MM * 2,
          height: heightMm + FRAME_MM * 2,
          preserveAspectRatio: "none",
        })
      );
    }

    /* ---- art: backer, shaped by the blank's own outline ---- */
    const clip = el("clipPath", { id: `face-${uid}` });
    if (outline) {
      const c = cloneCutShape(outline);
      c.shape.removeAttribute("stroke");
      c.shape.setAttribute("fill", "#000");
      clip.appendChild(c.node);
    } else {
      clip.appendChild(el("rect", { width: widthMm, height: heightMm }));
    }
    defs.appendChild(clip);

    const backer = layer("backer");
    const face = el("g", { "clip-path": `url(#face-${uid})` });
    face.appendChild(el("rect", { width: widthMm, height: heightMm, fill: `url(#grain-${uid})` }));
    face.appendChild(el("rect", { width: widthMm, height: heightMm, fill: `url(#lit-${uid})` }));
    backer.appendChild(face);
    if (outline) {
      const edge = cloneCutShape(outline);
      edge.shape.setAttribute("fill", "none");
      edge.shape.setAttribute("stroke", "#000000");
      edge.shape.setAttribute("stroke-opacity", "0.5");
      edge.shape.setAttribute("stroke-width", "1.2");
      backer.appendChild(edge.node);
    }

    /* ---- art: the inserts, each clipped to the cut it sits in ---- */
    const inserts = insertsFor(collarStyle);
    const labelAt = (b: DOMRect) =>
      (ops ?? []).find((o) => Math.abs(o.xMm - b.x) < 2 && Math.abs(o.yMm - b.y) < 2)?.label ?? "";


    const isCollarBox = (b: DOMRect) => labelAt(b).toLowerCase().includes("collar");
    const plainHoles = holes.filter((h) => !isCollarBox(h.box));
    const collarHoles = holes.filter((h) => isCollarBox(h.box));

    plainHoles.forEach(({ shape: hole, box: b }, i) => {
      /* Matched to its operation by position rather than by order, because the
       * file's order is the machine's running order and is free to change. */
      const label = labelAt(b);
      const art = label
        ? inserts.find((a) => label.toLowerCase().includes(a.matches))
        : undefined;
      /* Only the first slot of a pair carries the strap; the second is drawn
       * as a bare void so the artwork is not laid down twice. */
      const drawArt = Boolean(art);

      // The pocket itself always reads as a void, insert or not.
      const g = layer(art ? art.id : `pocket-${i}`);
      const wall = cloneCutShape(hole);
      wall.shape.setAttribute("fill", species.kerfEdge);
      wall.shape.setAttribute("stroke", "none");
      g.appendChild(wall.node);
      const shade = cloneCutShape(hole);
      shade.shape.setAttribute("fill", `url(#pocket-${uid})`);
      shade.shape.setAttribute("stroke", "none");
      g.appendChild(shade.node);

      if (art && drawArt) {
        const inflate = art.inflateMm ?? 0;
        const artNode = el("image", {
          href: art.src,
          x: b.x - inflate,
          y: b.y - inflate,
          width: b.width + inflate * 2,
          height: b.height + inflate * 2,
          preserveAspectRatio: "xMidYMid meet",
        });
        artNode.setAttribute("filter", `url(#lift-${uid})`);
        g.appendChild(artNode);
      }
      const line = cloneCutShape(hole);
      line.shape.setAttribute("fill", "none");
      line.shape.setAttribute("stroke", "#000000");
      line.shape.setAttribute("stroke-opacity", "0.55");
      line.shape.setAttribute("stroke-width", "0.9");
      g.appendChild(line.node);
    });

    /* ---- the collar, threaded rather than stacked ----
     *
     * The strap is not an insert sitting in a pocket. It comes up through one
     * slot, lies across the face, and goes back down through the other, so the
     * drawing has to go in that order: both voids first, then the strap over
     * them. Drawn the other way round — a void per slot, each painted after
     * the artwork — the second slot lands on top of the leather as a black bar
     * across it, which is what a strap lying under the board would look like.
     *
     * Its height is the slot's less the clearance cut around it, which is the
     * strap's real width. Stretched to fill the slot it would cover the
     * opening completely and read as a bar again; at its true size the slot
     * still shows above and below where it enters, which is what you see on
     * the finished piece. */
    if (collarHoles.length > 0) {
      const g = layer("collar");
      collarHoles.forEach(({ shape: hole }) => {
        const wall = cloneCutShape(hole);
        wall.shape.setAttribute("fill", species.kerfEdge);
        wall.shape.setAttribute("stroke", "none");
        g.appendChild(wall.node);
        const shade = cloneCutShape(hole);
        shade.shape.setAttribute("fill", `url(#pocket-${uid})`);
        shade.shape.setAttribute("stroke", "none");
        g.appendChild(shade.node);
      });

      const art = insertsFor(collarStyle).find((a) => a.id === "collar");
      const span = collarHoles.reduce(
        (acc, { box }) => ({
          left: Math.min(acc.left, box.x),
          right: Math.max(acc.right, box.x + box.width),
          top: Math.min(acc.top, box.y),
          bottom: Math.max(acc.bottom, box.y + box.height),
        }),
        { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity }
      );
      if (art && Number.isFinite(span.left)) {
        const slotH = span.bottom - span.top;
        const strapH = Math.max(1, slotH - SLOT_CLEARANCE_MM * 2);
        const cy = (span.top + span.bottom) / 2;
        const strap = el("image", {
          href: art.src,
          x: span.left,
          y: cy - strapH / 2,
          width: span.right - span.left,
          height: strapH,
          preserveAspectRatio: "none",
        });
        strap.setAttribute("filter", `url(#lift-${uid})`);
        g.appendChild(strap);
      }

      collarHoles.forEach(({ shape: hole }) => {
        const line = cloneCutShape(hole);
        line.shape.setAttribute("fill", "none");
        line.shape.setAttribute("stroke", "#000000");
        line.shape.setAttribute("stroke-opacity", "0.55");
        line.shape.setAttribute("stroke-width", "0.9");
        g.appendChild(line.node);
      });
    }

    /* ---- machine layers ---- */
    const engrave = layer("engrave");
    byRole.engrave.forEach((s) => {
      s.shape.setAttribute("opacity", String(species.burnAlpha));
      if (s.filled) s.shape.setAttribute("fill", species.burn);
      else {
        s.shape.setAttribute("stroke", species.burn);
        s.shape.setAttribute("stroke-width", "0.9");
      }
      engrave.appendChild(s.node);
    });

    const applique = layer("applique");
    byRole.applique.forEach((piece) => {
      const liftG = el("g", { transform: "translate(0.9 1.2)" });
      const shadow = cloneCutShape(piece);
      shadow.shape.setAttribute("fill", "#000000");
      shadow.shape.setAttribute("fill-opacity", "0.42");
      shadow.shape.setAttribute("stroke", "none");
      liftG.appendChild(shadow.node);
      applique.appendChild(liftG);
      piece.shape.setAttribute("fill", `url(#grain-${uid})`);
      piece.shape.setAttribute("stroke", LAYER_DISPLAY.applique.ink);
      piece.shape.setAttribute("stroke-opacity", "0.25");
      piece.shape.setAttribute("stroke-width", "0.4");
      applique.appendChild(piece.node);
    });

    const score = layer("score");
    byRole.score.forEach((s) => {
      s.shape.setAttribute("fill", "none");
      s.shape.setAttribute("stroke", species.burn);
      s.shape.setAttribute("stroke-opacity", "0.45");
      s.shape.setAttribute("stroke-width", "0.7");
      score.appendChild(s.node);
    });

    /* The cut layer draws the line itself, not the hole — the hole is already
     * in the art. Switching this on is how you see where the beam goes. */
    const cut = layer("cut");
    [...holes.map((h) => h.shape), ...(outline ? [outline] : [])].forEach((s) => {
      const c = cloneCutShape(s);
      c.shape.setAttribute("fill", "none");
      c.shape.setAttribute("stroke", LAYER_DISPLAY.cut.ink);
      c.shape.setAttribute("stroke-width", "1.1");
      cut.appendChild(c.node);
    });

    /* ---- annotation ---- */
    const sizes = layer("sizes");
    sizes.setAttribute("font-family", "ui-monospace, Menlo, monospace");
    sizes.setAttribute("font-size", "5");
    const mm = (n: number) => String(Math.round(n * 10) / 10);
    (ops ?? []).forEach((op) => {
      const text =
        op.round && Math.abs(op.wMm - op.hMm) < 0.5
          ? `ø ${mm(op.wMm)}`
          : `${mm(op.wMm)} × ${mm(op.hMm)}`;
      const below = op.yMm + op.hMm > heightMm * 0.82;
      const ly = below ? op.yMm - 3.4 : op.yMm + op.hMm + 7;
      const w = text.length * 2.9 + 4;
      const x = Math.max(2, Math.min(widthMm - w - 2, op.xMm + op.wMm / 2 - w / 2));
      const y = Math.max(7, Math.min(heightMm - 2, ly));
      sizes.appendChild(
        el("rect", { x, y: y - 5.2, width: w, height: 7, rx: 1.6, fill: "#000000", "fill-opacity": 0.62 })
      );
      const t = el("text", {
        x: x + w / 2,
        y,
        "text-anchor": "middle",
        fill: op.offBoard ? LAYER_DISPLAY.cut.ink : "#f2ece0",
      });
      t.textContent = op.offBoard ? `${text} — off board` : text;
      sizes.appendChild(t);
    });

    // Apply current visibility to the freshly built stack.
    Object.entries(groups.current).forEach(([id, g]) => {
      g.style.display = hidden.has(id) ? "none" : "";
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [svgText, widthMm, heightMm, wood, frameWood, collarStyle, ops, boxPx, reference, hasFrame, uid]);

  /* visibility without a redraw */
  useEffect(() => {
    Object.entries(groups.current).forEach(([id, g]) => {
      g.style.display = hidden.has(id) ? "none" : "";
    });
  }, [hidden]);

  const toggle = useCallback((id: string) => {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  /* ----------------------------------------------------------- export */
  const exportLayer = useCallback(
    async (id: string, label: string, kind: "art" | "machine", role?: CutLayerRole) => {
      const g = groups.current[id];
      if (!g) return;
      setBusy(id);
      setError(null);
      try {
        if (kind === "machine" && role) {
          /* Restored to the file's own colour on the way out. The screen inks
           * exist to be read on a dark panel; LightBurn keys off the hue, so a
           * layer exported in those would import as the wrong operation. */
          const clone = g.cloneNode(true) as SVGElement;
          clone.removeAttribute("style");
          clone.querySelectorAll("*").forEach((n) => {
            const e = n as SVGElement;
            if ((e.getAttribute("fill") ?? "none") !== "none") e.setAttribute("fill", CUT_LAYERS[role]);
            if ((e.getAttribute("stroke") ?? "none") !== "none") {
              e.setAttribute("stroke", CUT_LAYERS[role]);
              e.setAttribute("stroke-width", "0.3");
            }
            e.removeAttribute("opacity");
            e.removeAttribute("fill-opacity");
            e.removeAttribute("stroke-opacity");
          });
          downloadSvg(
            svgDocumentFor([clone], widthMm, heightMm),
            proofFileName(reference, label, "svg")
          );
        } else {
          const base = svgRef.current;
          if (!base) return;
          const clone = base.cloneNode(true) as SVGSVGElement;
          clone.querySelectorAll("[data-layer]").forEach((n) => {
            const e = n as SVGElement;
            if (e.getAttribute("data-layer") !== id) e.remove();
          });
          await downloadPng(clone, proofFileName(reference, label, "png"));
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "That layer could not be exported.");
      } finally {
        setBusy(null);
      }
    },
    [reference, widthMm, heightMm]
  );

  const exportComposite = useCallback(async () => {
    const base = svgRef.current;
    if (!base) return;
    setBusy("__composite");
    setError(null);
    try {
      const clone = base.cloneNode(true) as SVGSVGElement;
      /* What leaves is what is on screen: a hidden layer is removed rather
       * than exported invisible, so the file cannot carry marks the person
       * who exported it had deliberately switched off. */
      clone.querySelectorAll("[data-layer]").forEach((n) => {
        const e = n as SVGElement;
        if (hidden.has(e.getAttribute("data-layer") ?? "")) e.remove();
      });
      await downloadPng(clone, proofFileName(reference, "proof", "png"), 2000);
    } catch (e) {
      setError(e instanceof Error ? e.message : "The proof could not be exported.");
    } finally {
      setBusy(null);
    }
  }, [hidden, reference]);

  const panel = [...stack].reverse();

  return (
    <div className="lp-proof-layers">
      <div className="lp-proof-canvas" ref={host} />
      <aside className="lp-proof-rail" aria-label="Layers">
        <div className="lp-proof-rail-head">Layers</div>
        <ul className="lp-proof-layer-list">
          {panel.map((l) => {
            const off = hidden.has(l.id);
            return (
              <li key={l.id} className={off ? "is-off" : undefined}>
                <button
                  type="button"
                  className="lp-proof-eye"
                  aria-pressed={!off}
                  aria-label={`${off ? "Show" : "Hide"} ${l.label}`}
                  onClick={() => toggle(l.id)}
                >
                  {off ? "○" : "◉"}
                </button>
                <span className="lp-proof-layer-name">
                  {l.label}
                  {l.note && <em>{l.note}</em>}
                </span>
                <span className={`lp-proof-kind lp-proof-kind--${l.kind}`}>
                  {l.kind === "machine" ? "CUT" : "ART"}
                </span>
                <button
                  type="button"
                  className="lp-proof-dl"
                  disabled={busy !== null}
                  title={`Download ${l.label} as ${l.kind === "machine" ? "SVG" : "PNG"}`}
                  onClick={() => exportLayer(l.id, l.label, l.kind, l.role)}
                >
                  {busy === l.id ? "…" : l.kind === "machine" ? "SVG" : "PNG"}
                </button>
              </li>
            );
          })}
        </ul>
        <button
          type="button"
          className="lp-admin-mini-btn lp-proof-all"
          disabled={busy !== null}
          onClick={exportComposite}
        >
          {busy === "__composite" ? "Rendering…" : "Download what's shown (PNG)"}
        </button>
        {error && <p className="lp-proof-error">{error}</p>}
      </aside>
    </div>
  );
}
