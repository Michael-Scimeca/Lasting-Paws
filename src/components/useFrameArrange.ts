"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  boardFromMm,
  MIN_ENGRAVE_CLEARANCE_MM,
  MIN_WALL_MM,
  outOfBounds,
  overlaps,
  overlapsShaped,
  rescaleLayout,
  roundMm,
  type ArrangeId,
  type LayoutMm,
  type PlacedMm,
} from "@/lib/frameArrange";
import { innerArea } from "@/lib/keepsakeLayout";

interface Options {
  /**
   * A replayed order rather than a piece being arranged.
   *
   * Without this the preview still rendered every drag handle: invisible, but
   * focusable and carrying role="button". A keyboard user tabbed through three
   * phantom controls per thumbnail, and in the bag the whole preview sits
   * inside a real button, so a role="button" inside a <button> was invalid
   * markup and React said so as a hydration error on every page with the
   * drawer on it.
   */
  readOnly?: boolean;
  widthMm: number;
  heightMm: number;
  layout?: LayoutMm;
  /** Has the customer actually moved anything, as opposed to the layout merely
   *  having been seeded to hold the pieces still? */
  touched?: boolean;
  /**
   * What each piece actually cuts as, in millimetres.
   *
   * The preview's artwork is not the recess: the clay disc carries a drawn rim
   * it does not cut, and a bottle picture has transparent margin around it.
   * Judging clearance off those boxes marked arrangements red that cut fine
   * and let others through, so the real geometry — the same numbers the cut
   * file receives — decides it. Anything missing falls back to measuring.
   */
  cutSizes?: Partial<Record<ArrangeId, { wMm: number; hMm: number }>>;
  onLayoutChange: (next: LayoutMm | undefined, touched?: boolean) => void;
}

/**
 * The lines a block of lettering was broken into, and the box round them.
 *
 * Read character by character off the laid-out text, because the browser never
 * says where it wrapped. Raised lettering holds its words twice, once as the
 * shadow; the last run of text is the face.
 */
function measureLines(el: HTMLElement): { lines: string[]; rect: DOMRect } | null {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let text: Text | null = null;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.parentElement?.closest("button") || !node.data.trim()) continue;
    text = node;
  }
  if (!text) return null;

  const range = document.createRange();
  const lines: string[] = [];
  let line = "";
  let bottom = -Infinity;
  let at = 0;
  for (const ch of text.data) {
    range.setStart(text, at);
    range.setEnd(text, at + ch.length);
    at += ch.length;
    const r = range.getClientRects()[0];
    // A character that starts below the middle of the last one is a new line.
    if (r && r.height > 0 && r.top + r.height / 2 > bottom) {
      if (line.trim()) lines.push(line.trim());
      line = "";
      bottom = r.bottom;
    }
    line += ch;
  }
  if (line.trim()) lines.push(line.trim());

  range.selectNodeContents(text);
  const rect = range.getBoundingClientRect();
  return lines.length > 0 && rect.width > 0 && rect.height > 0
    ? { lines: lines.map((l) => l.replace(/\u2060/g, "")), rect }
    : null;
}

/**
 * Makes the preview's pieces draggable.
 *
 * Placement is done with `transform`, not by switching the slot to absolute
 * positioning, and that choice is forced rather than stylistic. The depth
 * effect puts `transform-style: preserve-3d` on `.interior`, `.topRow` and
 * `.slot`, and preserve-3d makes an element a containing block for absolutely
 * positioned descendants. An arranged slot therefore resolved its `left`/`top`
 * against `.topRow` — a 241 x 189 box — while every millimetre was being
 * computed against `.interior` at 272 x 348. Pieces that were never touched
 * jumped, the one being dragged tracked horizontally but barely moved
 * vertically, and all of them shrank by twice the interior's 5.5% padding.
 *
 * A transform is immune to all of that: it is applied after layout, ignores
 * containing blocks, and leaves the slot in the flex row that sizes it. So the
 * artwork keeps exactly the dimensions it was designed with, an untouched piece
 * has an offset of zero and cannot move, and the piece under the cursor follows
 * it exactly, because the offset is a pure delta rather than a round trip
 * through two coordinate spaces.
 *
 * Millimetres remain the stored truth: the cut file reads those, never pixels.
 */
export function useFrameArrange({
  widthMm,
  heightMm,
  layout,
  touched = false,
  cutSizes,
  onLayoutChange,
  readOnly = false,
}: Options) {
  const board = useMemo(() => boardFromMm(widthMm, heightMm), [widthMm, heightMm]);
  const area = useMemo(() => innerArea(board), [board]);
  const innerW = area.maxX - area.minX;
  const innerH = area.maxY - area.minY;

  /**
   * Millimetres, calibrated against the frame itself.
   *
   * Every measurement used to be a fraction of the interior element scaled by
   * the board's usable width, which assumed the interior spans exactly that.
   * It does not, so a wall the bench would call 8 mm was recorded as 6 and a
   * piece the customer centred was cut a few millimetres off. The frame's
   * outer box is the one element whose true width is known.
   *
   * This is only safe because the transform no longer converts millimetres to
   * pixels in JavaScript: it is expressed in `--mfb-in`, the same true-scale
   * unit the artwork is drawn in, so the scale used to place a piece and the
   * scale used to measure it cannot drift apart. An earlier attempt kept the
   * pixel transform and held its scale in state; on the first render after any
   * change the two disagreed, the correction below chased its own tail, and
   * pieces bolted across the frame.
   */
  const metrics = useCallback(() => {
    const h = interiorRef.current;
    if (!h) return null;
    const frame = h.closest("[data-frame-box]") as HTMLElement | null;
    if (!frame) return null;
    const fr = frame.getBoundingClientRect();
    if (fr.width <= 0 || widthMm <= 0 || heightMm <= 0) return null;
    const pxPerMm = fr.width / widthMm;
    if (!Number.isFinite(pxPerMm) || pxPerMm <= 0) return null;
    return {
      fr,
      pxPerMm,
      /** Centre of a rect in board millimetres, Y counting up from the bottom. */
      toMm: (r: DOMRect) => ({
        xMm: (r.left + r.width / 2 - fr.left) / pxPerMm,
        yMm: heightMm - (r.top + r.height / 2 - fr.top) / pxPerMm,
      }),
    };
  }, [widthMm, heightMm]);

  const interiorRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Partial<Record<ArrangeId, HTMLElement | null>>>({});
  const layoutRef = useRef<LayoutMm | undefined>(layout);
  layoutRef.current = layout;
  const drag = useRef<{
    id: ArrangeId;
    startX: number;
    startY: number;
    fromXMm: number;
    fromYMm: number;
  } | null>(null);
  const [dragging, setDragging] = useState<ArrangeId | null>(null);
  const natural = useRef<Partial<Record<ArrangeId, { xMm: number; yMm: number }>>>({});
  const [naturalVersion, setNaturalVersion] = useState(0);

  /**
   * Alignment guides, as percentages across the interior.
   *
   * A guide appears when the piece being dragged lines up with another piece or
   * with the centre of the board, and lingers briefly after the drag so the
   * confirmation is still there when the customer lets go. It is paired with a
   * small snap: at whole-millimetre resolution an exact match by hand is a
   * fluke, so without the pull the line would almost never show and the one
   * thing it is meant to confirm would stay just as uncertain as before.
   */
  /**
   * The board an arrangement was composed against.
   *
   * Positions are stored in absolute millimetres, which is right for the cut
   * file and wrong for changing size: a piece 54mm from the left edge is a
   * quarter of the way across an 8x10 but a fifth of the way across a 10x12, so
   * holding the millimetre moved every piece and pulled the composition apart —
   * up to 17% of the frame's width on one switch.
   *
   * An arrangement is a composition, not a set of coordinates. On a size change
   * it is rescaled through the usable area so it keeps its proportions, which
   * is what "the same layout, on a bigger frame" means to the person who made
   * it. Anything that no longer fits is marked red by the usual bounds check
   * rather than being quietly nudged back in.
   */
  const lastBoard = useRef<{ w: number; h: number } | null>(null);

  const [guides, setGuides] = useState<{ xPct: number[]; yPct: number[] }>({ xPct: [], yPct: [] });
  const guideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showGuides = useCallback((next: { xPct: number[]; yPct: number[] }) => {
    if (guideTimer.current) clearTimeout(guideTimer.current);
    setGuides(next);
    guideTimer.current = setTimeout(() => setGuides({ xPct: [], yPct: [] }), 900);
  }, []);
  useEffect(() => () => {
    if (guideTimer.current) clearTimeout(guideTimer.current);
  }, []);

  /** Within this much, a piece is treated as lined up and pulled into line. */
  const SNAP_MM = 1.6;

  // The transform is in pixels, so the host's size has to be known at render
  // and kept current when the window resizes.
  const [host, setHost] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = interiorRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => {
      const r = entry.contentRect;
      setHost((cur) => (cur.w === r.width && cur.h === r.height ? cur : { w: r.width, h: r.height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /**
   * "Custom" means the customer moved something — not merely that positions
   * exist. Every frame gets seeded positions so the pieces hold still while the
   * lettering changes around them; only a real drag makes the layout theirs.
   */
  const isCustom = touched;

  useEffect(() => {
    const prev = lastBoard.current;
    lastBoard.current = { w: widthMm, h: heightMm };
    if (!prev || (prev.w === widthMm && prev.h === heightMm)) return;
    if (!layout || Object.keys(layout).length === 0) return;

    // Resting positions belong to the old board; let them be measured afresh.
    natural.current = {};
    // Nothing was placed by hand, so lay the pieces out again for this board.
    if (!touched) {
      onLayoutChange(undefined, false);
      return;
    }
    onLayoutChange(rescaleLayout(layout, boardFromMm(prev.w, prev.h), board), true);
  }, [widthMm, heightMm, board, layout, touched, onLayoutChange]);

  /**
   * The visible artwork inside a slot. A slot is a full-height flex cell, far
   * taller than the thing drawn in it, so anything about where the piece
   * actually is — how far it may travel, where its corner sits — measures this.
   * The remove button is skipped; it is injected as the slot's first child.
   */
  /**
   * Which pieces take part in placement, as opposed to merely being measured.
   *
   * This has to be an explicit list rather than "everything with a ref".
   * slotRefs also holds pieces that are only measured for clearance — the
   * collar is one — and a piece that is bookkept but carries no stored
   * position and no transform can never have its on-screen place match its
   * recorded one: every pass sees a change, bumps the version and renders
   * again, until React stops it at "maximum update depth". That is what
   * happened the moment the collar got a ref while this returned true for
   * everything.
   *
   * The symbol belongs here because it goes through the same slotProps as the
   * recesses and so carries its offset like them. The collar does not: it is
   * a strap in a fixed row, measured only so the symbol can be kept off it.
   */
  const PLACEABLE = new Set<ArrangeId>(["clay", "vial", "photo", "symbol", "name", "sub"]);
  const isPlaceable = (id: ArrangeId) => PLACEABLE.has(id);

  const artOf = (el: HTMLElement, id?: ArrangeId): HTMLElement =>
    id === "collar" || id === "name" || id === "sub"
      ? el
      : (el.querySelector(":scope > *:not(button)") as HTMLElement | null) ?? el;

  /** Half an artwork's size, in board millimetres. */
  const halfSizeMm = useCallback(
    (el: HTMLElement) => {
      const m = metrics();
      if (!m) return { halfW: 0, halfH: 0 };
      const ar = artOf(el).getBoundingClientRect();
      return {
        halfW: ar.width / m.pxPerMm / 2,
        halfH: ar.height / m.pxPerMm / 2,
      };
    },
    [metrics]
  );

  /**
   * Re-measure where the flex row currently rests each piece.
   *
   * Called after every render, because almost anything can reflow that row: a
   * breed symbol appearing, the name growing, a line-height or padding change.
   * The stored millimetres are authoritative, so when the resting position
   * shifts the offset is corrected to cancel it out and the piece holds its
   * place while the rest of the frame moves around it. Without this, choosing a
   * symbol dragged the paw, the vial and the photo along with it.
   *
   * The applied offset is subtracted rather than cleared from the DOM, so no
   * layout thrash and no flicker.
   */
  const remeasureNatural = useCallback(() => {
    const m = metrics();
    if (!m) return false;

    let changed = false;
    (Object.keys(slotRefs.current) as ArrangeId[]).forEach((id) => {
      if (!isPlaceable(id)) return;
      const el = slotRefs.current[id];
      if (!el) return;
      const ar = artOf(el, id).getBoundingClientRect();
      const { xMm: seenX, yMm: seenY } = m.toMm(ar);
      const pos = layout?.[id];
      // What is on screen already includes the offset, so take it back out.
      const natXMm = pos ? seenX - (pos.xMm - (natural.current[id]?.xMm ?? pos.xMm)) : seenX;
      const natYMm = pos ? seenY - (pos.yMm - (natural.current[id]?.yMm ?? pos.yMm)) : seenY;
      const prev = natural.current[id];
      if (!prev || Math.abs(prev.xMm - natXMm) > 0.3 || Math.abs(prev.yMm - natYMm) > 0.3) {
        natural.current[id] = { xMm: natXMm, yMm: natYMm };
        changed = true;
      }
    });
    return changed;
  }, [metrics, layout]);

  /**
   * Pin the drawing scale to the measuring scale.
   *
   * `--mfb-in` is what the artwork is drawn in; `pxPerMm` above is what a drag
   * is read back in. They are the same physical quantity reached two different
   * ways — a container query against `[data-frame-box]`, and that box measured
   * — and the whole true-scale design rests on them agreeing. Nothing enforced
   * it. A preview turned up with the frame itself the right 238px for an 8"
   * board while everything inside it was drawn at 75px to the inch instead of
   * 29.75: the query had stopped resolving against the frame and `100cqw` fell
   * back to the viewport. The collar came out 2.5x too tall and overhanging
   * the moulding, and because placements are measured off the drawing, a piece
   * dragged in that state would have been recorded — and cut — somewhere else.
   *
   * Writing the measured value back as an inline custom property makes them
   * one number rather than two that are supposed to match. The stylesheet's
   * `calc(100cqw / var(--mfb-frame-w))` stays as the first-paint value.
   *
   * Nothing in the frame box's own size depends on `--mfb-in` — the slot is
   * positioned in percentages of the scene — so this cannot feed back into the
   * measurement it came from. The epsilon keeps sub-pixel jitter from writing.
   */
  useLayoutEffect(() => {
    const host = interiorRef.current;
    if (!host) return;
    const frame = host.closest("[data-frame-box]") as HTMLElement | null;
    if (!frame) return;

    const pin = (w: number) => {
      if (!(w > 0) || !(widthMm > 0)) return;
      const perIn = (w / widthMm) * 25.4;
      if (!Number.isFinite(perIn) || perIn <= 0) return;
      const prev = parseFloat(frame.style.getPropertyValue("--mfb-in"));
      if (Number.isFinite(prev) && Math.abs(prev - perIn) < 0.0001) return;
      frame.style.setProperty("--mfb-in", `${perIn.toFixed(4)}px`);
    };

    const ro = new ResizeObserver((entries) => {
      const e = entries[entries.length - 1];
      // Layout width, not the client rect. The order preview draws the piece
      // at its natural size and scales the whole thing down with a transform,
      // so the rect is already shrunk while `--mfb-in` is spent inside that
      // transform. Feeding it the rect shrank the artwork a second time and
      // the collar came out five times too small. ResizeObserver reports the
      // untransformed box, which is the one the stylesheet draws in.
      const size = e?.borderBoxSize?.[0];
      pin(size ? size.inlineSize : frame.offsetWidth);
    });
    ro.observe(frame);
    return () => ro.disconnect();
  }, [widthMm]);

  useLayoutEffect(() => {
    if (remeasureNatural()) setNaturalVersion((v) => v + 1);
  });

  /** Seed every piece at its resting place, i.e. with a zero offset. */
  const seedFromDom = useCallback((): LayoutMm | null => {
    const m = metrics();
    if (!m) return null;

    const seeded: LayoutMm = {};
    (Object.keys(slotRefs.current) as ArrangeId[]).forEach((id) => {
      if (!isPlaceable(id)) return;
      const el = slotRefs.current[id];
      if (!el) return;
      const ar = artOf(el, id).getBoundingClientRect();
      const { xMm, yMm } = m.toMm(ar);
      const er = el.getBoundingClientRect();
      natural.current[id] = { xMm, yMm };
      seeded[id] = {
        xMm: Math.round(xMm),
        yMm: Math.round(yMm),
        artWPct: er.width > 0 ? (ar.width / er.width) * 100 : 100,
        artHPct: er.height > 0 ? (ar.height / er.height) * 100 : 100,
        ...(id === "name" || id === "sub"
          ? {
              wMm: Math.max(1, Math.round(ar.width / m.pxPerMm)),
              hMm: Math.max(1, Math.round(ar.height / m.pxPerMm)),
            }
          : {}),
      };
    });
    return Object.keys(seeded).length > 0 ? seeded : null;
  }, [metrics]);

  const beginArrange = useCallback(() => {
    const seeded = seedFromDom();
    if (seeded) onLayoutChange(seeded);
  }, [seedFromDom, onLayoutChange]);

  const reset = useCallback(() => onLayoutChange(undefined, false), [onLayoutChange]);

  /**
   * Seed once the preview has been measured, so the paw, vial and photo are
   * pinned from the start rather than riding the flex row whenever the symbol
   * spacing, name size or line height changes.
   */
  useEffect(() => {
    if (layout || host.w <= 0) return;
    /* Only once the preview has stopped moving. The frame animates to its size
     * and the lettering changes height when its font arrives; positions read
     * part way through pinned the paw to the bottom of the frame on a phone.
     * Every resize restarts the wait. */
    let live = true;
    const timer = setTimeout(async () => {
      await document.fonts?.ready;
      if (!live) return;
      const seeded = seedFromDom();
      if (!seeded) return;
      /* The symbol is deliberately left out of this.
       *
       * Pinning a piece on first measure is right for the inserts: they sit in
       * the top row and should not ride along when the name size or line height
       * changes. The symbol is not one of them — it is a child of the lettering
       * band itself. Pinning it holds it at the position the band had when the
       * page first measured, so the moment the lettering reflows (a longer quote
       * wrapping to a second line is enough) the band moves and the symbol does
       * not, and it ends up sitting on the name having never been touched.
       *
       * Left unseeded it simply flows with the band, which is where the layout
       * intends it to be. Dragging it seeds it on the spot, so a customer who
       * does want it somewhere else still gets a stored position. */
      delete seeded.symbol;
      delete seeded.name;
      delete seeded.sub;
      if (Object.keys(seeded).length > 0) onLayoutChange(seeded, false);
    }, 400);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [layout, host.w, seedFromDom, onLayoutChange]);

  /**
   * Which piece is under the pointer?
   *
   * Hit-tested against each piece's ARTWORK, because a slot is not reliably the
   * size of the thing drawn in it: the clay disc renders 100px wide inside an
   * 84px cell, so its visible rim fell outside its own hit area and grabbing
   * the paw where you can see it did nothing at all. Later pieces win, matching
   * what is drawn on top.
   */
  const pieceAt = useCallback((clientX: number, clientY: number): ArrangeId | null => {
    let found: ArrangeId | null = null;
    (Object.keys(slotRefs.current) as ArrangeId[]).forEach((id) => {
      if (!isPlaceable(id)) return;
      const el = slotRefs.current[id];
      if (!el) return;
      const r = artOf(el, id).getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) {
        found = id;
      }
    });
    return found;
  }, []);

  const onPointerDown = useCallback(
    (requested: ArrangeId) => (e: React.PointerEvent) => {
      // The remove badge sits on top of the piece; clicking it must not drag.
      if ((e.target as HTMLElement).closest("button")) return;
      // Prefer the requested piece when the pointer is directly over its artwork
      // (respecting z-index and paint order); otherwise hit-test for pieces whose
      // artwork spills outside their flex cell (like the clay rim).
      const reqEl = slotRefs.current[requested];
      const reqRect = reqEl ? artOf(reqEl, requested).getBoundingClientRect() : null;
      const insideRequested =
        !!reqRect &&
        e.clientX >= reqRect.left &&
        e.clientX <= reqRect.right &&
        e.clientY >= reqRect.top &&
        e.clientY <= reqRect.bottom;
      const id = insideRequested ? requested : pieceAt(e.clientX, e.clientY) ?? requested;
      const el = slotRefs.current[id];
      if (!el || !interiorRef.current) return;
      e.preventDefault();
      e.stopPropagation();

      let current = layoutRef.current;
      if (!current?.[id]) {
        const seeded = seedFromDom();
        if (!seeded?.[id]) return;
        if (current) {
          current = { ...current, [id]: seeded[id] };
        } else {
          const next: LayoutMm = {};
          for (const k of ["clay", "vial", "photo", id] as ArrangeId[]) {
            if (seeded[k]) next[k] = seeded[k];
          }
          current = next;
        }
        layoutRef.current = current;
        onLayoutChange(current, touched);
      }
      const pos = current[id];
      if (!pos) return;

      drag.current = {
        id,
        startX: e.clientX,
        startY: e.clientY,
        fromXMm: pos.xMm,
        fromYMm: pos.yMm,
      };
      e.currentTarget.setPointerCapture?.(e.pointerId);
      setDragging(id);
    },
    [layout, onLayoutChange, pieceAt, seedFromDom, touched]
  );

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const d = drag.current;
      const m = metrics();
      const activeLayout = layoutRef.current;
      if (!d || !m || !activeLayout) return;
      const el = slotRefs.current[d.id];
      if (!el) return;

      // A pure delta from where the drag started: the piece tracks the cursor
      // exactly, with no conversion back out of a position it was rendered at.
      const dxMm = (e.clientX - d.startX) / m.pxPerMm;
      const dyMm = -(e.clientY - d.startY) / m.pxPerMm;

      const raw = roundMm({ xMm: d.fromXMm + dxMm, yMm: d.fromYMm + dyMm });

      // Line up with the other pieces, and with the centre lines of the board.
      const next = { ...raw };
      const hitX: number[] = [];
      const hitY: number[] = [];
      const candidatesX: number[] = [(area.minX + area.maxX) / 2];
      const candidatesY: number[] = [(area.minY + area.maxY) / 2];
      for (const [oid, opos] of Object.entries(activeLayout)) {
        if (oid === d.id) continue;
        candidatesX.push(opos.xMm);
        candidatesY.push(opos.yMm);
      }
      for (const cx of candidatesX) {
        if (Math.abs(raw.xMm - cx) <= SNAP_MM) {
          next.xMm = Math.round(cx);
          hitX.push(((next.xMm - area.minX) / innerW) * 100);
          break;
        }
      }
      for (const cy of candidatesY) {
        if (Math.abs(raw.yMm - cy) <= SNAP_MM) {
          next.yMm = Math.round(cy);
          hitY.push(((area.maxY - next.yMm) / innerH) * 100);
          break;
        }
      }
      showGuides({ xPct: hitX, yPct: hitY });

      const cur = activeLayout[d.id];
      if (!cur || (cur.xMm === next.xMm && cur.yMm === next.yMm)) return;
      const updated = { ...activeLayout, [d.id]: { ...cur, ...next } };
      layoutRef.current = updated;
      onLayoutChange(updated, true);
    },
    [area, innerW, innerH, metrics, onLayoutChange, showGuides]
  );

  const endDrag = useCallback((e: React.PointerEvent) => {
    if (drag.current) e.currentTarget.releasePointerCapture?.(e.pointerId);
    drag.current = null;
    setDragging(null);
  }, []);

  /** Arrow keys nudge 1 mm, or 5 mm with shift — finer than any drag. */
  const onKeyDown = useCallback(
    (id: ArrangeId) => (e: React.KeyboardEvent) => {
      const step = e.shiftKey ? 5 : 1;
      const moves: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, step],
        ArrowDown: [0, -step],
      };
      const m = moves[e.key];
      if (!m) return;
      e.preventDefault();
      let current = layout;
      if (!current?.[id]) {
        const seeded = seedFromDom();
        if (!seeded?.[id]) return;
        current = current ? { ...current, [id]: seeded[id] } : { [id]: seeded[id] };
      }
      const cur = current[id];
      if (!cur) return;
      onLayoutChange({
        ...current,
        [id]: { ...cur, ...roundMm({ xMm: cur.xMm + m[0], yMm: cur.yMm + m[1] }) },
      }, true);
    },
    [layout, onLayoutChange, seedFromDom]
  );

  /**
   * Which pieces cannot be made, and the sentence that says why.
   *
   * Two failures, both marked the same way. A piece crossing the moulding has
   * nowhere to be cut; two pieces closer than a hair leave a wall of wood too
   * thin to survive. Neither is prevented — the drag stays free, because a
   * piece sticking to an invisible wall explains nothing — so the mark is the
   * only thing telling the customer the arrangement will not do.
   */
  const computeClashes = useCallback(() => {
    const bad = new Set<ArrangeId>();
    /** Which lines of lettering the symbol is actually sitting on. */
    const textHits = new Set<"name" | "sub">();
    const h = interiorRef.current;
    if (!h) return { bad, textHits, reason: null as string | null };
    const hr = h.getBoundingClientRect();
    if (hr.width <= 0 || hr.height <= 0) {
      return { bad, textHits, reason: null as string | null };
    }

    /**
     * Millimetres for the clearance test, calibrated against the frame.
     *
     * Placement deliberately keeps its own basis: seeding, the drag and the
     * transform form one self-consistent loop, and recalibrating it mid-loop
     * made pieces bolt across the frame. This read feeds nothing back, so it
     * can afford to be exact — the frame's outer box is the only element whose
     * true width is known, and measuring the wall off anything else came out
     * about 1.5 mm short, which is a quarter of the figure being enforced.
     */
    const frame = h.closest("[data-frame-box]") as HTMLElement | null;
    const fr = frame?.getBoundingClientRect();
    const pxPerMm = fr && fr.width > 0 && widthMm > 0 ? fr.width / widthMm : 0;
    if (!fr || pxPerMm <= 0) return { bad, textHits, reason: null as string | null };

    /**
     * A piece's real cut footprint, in board millimetres.
     *
     * Read from where the piece actually sits on screen rather than from the
     * stored layout, so the symbol — which has no stored position, because it
     * is placed by the lettering controls rather than dragged — is measured
     * the same way everything else is. The preview draws at true scale now,
     * so a rect on screen is a rect on the board.
     */
    const boxOf = (id: ArrangeId) => {
      const el = slotRefs.current[id];
      if (!el) return null;
      const target = artOf(el, id);
      const ar = target.getBoundingClientRect();
      if (ar.width <= 0 || ar.height <= 0) return null;
      const cut = cutSizes?.[id];
      let cx = ar.left + ar.width / 2;
      let cy = ar.top + ar.height / 2;
      let w = cut ? cut.wMm : ar.width / pxPerMm;
      let h = cut ? cut.hMm : ar.height / pxPerMm;

      /* The symbol's canvas is not the symbol. The art is drawn on a square it
       * rarely fills — the paw covers about half the width and sits low — so
       * the element's box claims a wide margin of empty canvas as if it were
       * ink, and a symbol parked beside something came back as touching it.
       * --sym-* are the glyph's own bounds, already measured for the marker;
       * the same figures decide the clearance, so what is judged is what is
       * drawn. */
      if (id === "symbol") {
        const cs = getComputedStyle(el);
        const pct = (name: string) => {
          const raw = cs.getPropertyValue(name).trim();
          if (!raw.endsWith("%")) return null;
          const v = parseFloat(raw);
          return Number.isFinite(v) ? v / 100 : null;
        };
        const iw = pct("--sym-w");
        const ih = pct("--sym-h");
        const icx = pct("--sym-cx");
        const icy = pct("--sym-cy");
        if (iw && ih && icx !== null && icy !== null) {
          cx = ar.left + ar.width * icx;
          cy = ar.top + ar.height * icy;
          w = (ar.width * iw) / pxPerMm;
          h = (ar.height * ih) / pxPerMm;
        }
      }

      return {
        xMm: (cx - fr.left) / pxPerMm,
        yMm: heightMm - (cy - fr.top) / pxPerMm,
        // The drawn artwork stands in for the recess; where the true cut size
        // is known it wins, because the rim and the transparent margin are not
        // cut and must not count against the customer.
        wMm: w,
        hMm: h,
        /** The clay is a disc; everything else is judged as a rectangle. */
        round: id === "clay",
      };
    };

    const RECESSES: ArrangeId[] = ["clay", "vial", "photo"];
    const boxes = new Map<ArrangeId, ReturnType<typeof boxOf>>();
    for (const id of [...RECESSES, "symbol" as ArrangeId, "collar" as ArrangeId])
      boxes.set(id, boxOf(id));

    let anyOutside = false;
    for (const id of RECESSES) {
      const b = boxes.get(id);
      if (!b || !layout?.[id]) continue;
      if (outOfBounds(board, { xMm: b.xMm, yMm: b.yMm }, b.wMm / 2, b.hMm / 2)) {
        bad.add(id);
        anyOutside = true;
      }
    }

    let thinWall = false;
    for (let i = 0; i < RECESSES.length; i++) {
      for (let j = i + 1; j < RECESSES.length; j++) {
        const a = boxes.get(RECESSES[i]);
        const b = boxes.get(RECESSES[j]);
        if (!a || !b) continue;
        // Two pockets need wood standing between them, not merely a gap of
        // nothing: the wall is what the second cut can blow out.
        if (overlapsShaped(a, b, MIN_WALL_MM)) {
          bad.add(RECESSES[i]);
          bad.add(RECESSES[j]);
          thinWall = true;
        }
      }
    }

    // Deflate a text line box down to the ink it actually burns.
    const inkRect = (el: HTMLElement): DOMRect | null => {
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return null;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize) || 0;
      const padT = parseFloat(cs.paddingTop) || 0;
      const padB = parseFloat(cs.paddingBottom) || 0;
      const padL = parseFloat(cs.paddingLeft) || 0;
      const padR = parseFloat(cs.paddingRight) || 0;
      const lineH = parseFloat(cs.lineHeight) || fs;
      const ink = fs * 0.97;
      const lead = Math.max(0, (lineH - ink) / 2);
      const top = r.top + padT + lead;
      const bottom = r.bottom - padB - lead;
      if (bottom <= top) return null;
      return new DOMRect(r.left + padL, top, Math.max(0, r.width - padL - padR), bottom - top);
    };

    const textBoxes: Partial<
      Record<"name" | "sub", { xMm: number; yMm: number; wMm: number; hMm: number }>
    > = {};
    for (const part of ["name", "sub"] as const) {
      const el = slotRefs.current[part] ?? textRefs.current[part];
      if (!el) continue;
      const r = inkRect(el);
      // The words themselves: a line's own box can be as wide as the frame.
      const words = measureLines(el)?.rect;
      if (!r || !words) continue;
      textBoxes[part] = {
        xMm: (words.left + words.width / 2 - fr.left) / pxPerMm,
        yMm: heightMm - (r.top + r.height / 2 - fr.top) / pxPerMm,
        wMm: words.width / pxPerMm,
        hMm: r.height / pxPerMm,
      };
    }

    // The symbol may sit close to a recess but not over one — there would be
    // no surface left to burn, and appliqué would be glued onto a hole.
    let symbolOver = false;
    let symbolOnText = false;
    let symbolOnCollar = false;
    let textOver = false;
    let textOnCollar = false;
    let textOverlap = false;
    const sym = boxes.get("symbol");
    const collar = boxes.get("collar");
    if (sym) {
      for (const id of RECESSES) {
        const b = boxes.get(id);
        if (!b) continue;
        if (overlapsShaped(sym, b, MIN_ENGRAVE_CLEARANCE_MM)) {
          bad.add("symbol");
          bad.add(id);
          symbolOver = true;
        }
      }

      /* Each line is judged on its own. Unioning the name and the dates into
       * one block meant a symbol resting on the name turned the dates red as
       * well, pointing at lettering that was never in the way. */
      for (const part of ["name", "sub"] as const) {
        const lineBox = textBoxes[part];
        if (!lineBox) continue;
        if (overlapsShaped(sym, lineBox, MIN_ENGRAVE_CLEARANCE_MM)) {
          bad.add("symbol");
          bad.add(part);
          textHits.add(part);
          symbolOnText = true;
        }
      }

      /* The collar is the last thing in its way. Burned under the strap the
       * mark is simply hidden; glued there the strap no longer lies flat. */
      if (collar && overlapsShaped(sym, collar, MIN_ENGRAVE_CLEARANCE_MM)) {
        bad.add("symbol");
        bad.add("collar");
        symbolOnCollar = true;
      }

      /* Now that it can be dragged it can also be dragged off the board. */
      if (
        layout?.symbol &&
        outOfBounds(board, { xMm: sym.xMm, yMm: sym.yMm }, sym.wMm / 2, sym.hMm / 2)
      ) {
        bad.add("symbol");
        anyOutside = true;
      }
    }

    // A long quote or a big name can run over a recess, the collar or the frame
    // edge without anything being dragged, so every line is checked.
    for (const part of ["name", "sub"] as const) {
      const lineBox = textBoxes[part];
      if (!lineBox) continue;
      if (outOfBounds(board, { xMm: lineBox.xMm, yMm: lineBox.yMm }, lineBox.wMm / 2, lineBox.hMm / 2)) {
        bad.add(part);
        textHits.add(part);
        anyOutside = true;
      }
      for (const id of RECESSES) {
        const b = boxes.get(id);
        if (!b) continue;
        if (overlapsShaped(lineBox, b, MIN_ENGRAVE_CLEARANCE_MM)) {
          bad.add(part);
          textHits.add(part);
          bad.add(id);
          textOver = true;
        }
      }
      if (collar && overlapsShaped(lineBox, collar, MIN_ENGRAVE_CLEARANCE_MM)) {
        bad.add(part);
        textHits.add(part);
        bad.add("collar");
        textOnCollar = true;
      }
    }
    if (textBoxes.name && textBoxes.sub) {
      if (overlapsShaped(textBoxes.name, textBoxes.sub, 0)) {
        bad.add("name");
        bad.add("sub");
        textHits.add("name");
        textHits.add("sub");
        textOverlap = true;
      }
    }

    const reason = anyOutside
      ? "The pieces marked in red fall outside the frame — bring them back inside."
      : symbolOnText
        ? "The symbol is sitting on the lettering — drag it clear, or make it smaller."
        : symbolOnCollar
          ? "The symbol is sitting on the collar — drag it clear, or make it smaller."
          : symbolOver
            ? "The symbol marked in red sits over a recess — drag it clear, or make it smaller."
            : textOver
              ? "The lettering marked in red sits over a recess — drag it clear, or make it smaller."
              : textOnCollar
                ? "The lettering marked in red sits on the collar — drag it clear, or make it smaller."
                : textOverlap
                  ? "The name and dates are overlapping — drag them apart a little."
                  : thinWall
                    ? `The pieces marked in red leave less than ${MIN_WALL_MM} mm of wood between them — move them apart a little.`
                    : null;

    return { bad, textHits, reason };
  }, [board, cutSizes, heightMm, layout, widthMm]);

  /**
   * Clash marks are settled after layout, never during render.
   *
   * Measuring lives in the DOM and the mark changes the DOM, so computing
   * this inline made each pass invalidate the one before it and React gave up
   * at "maximum update depth". Running it after layout and storing only the
   * result breaks that circle, and comparing before storing means a stable
   * arrangement stops re-rendering after one pass.
   */
  const [clashState, setClashState] = useState<{
    ids: string;
    textIds: string;
    warning: string | null;
  }>({ ids: "", textIds: "", warning: null });

  useLayoutEffect(() => {
    const { bad, textHits, reason } = computeClashes();
    const ids = [...bad].sort().join(",");
    const textIds = [...textHits].sort().join(",");
    setClashState((prev) =>
      prev.ids === ids && prev.textIds === textIds && prev.warning === reason
        ? prev
        : { ids, textIds, warning: reason }
    );
  });

  const clashes = useMemo(
    () => new Set((clashState.ids ? clashState.ids.split(",") : []) as ArrangeId[]),
    [clashState.ids]
  );
  const warning = clashState.warning;

  /**
   * The lettering is measured so the symbol can be kept off it.
   *
   * The name and the dates are measured separately and unioned rather than
   * measuring the band that holds them, because the symbol is a child of that
   * same band: measuring the band would mean the symbol always overlapped
   * itself and everything would be permanently red.
   */
  const textRefs = useRef<Record<"name" | "sub", HTMLElement | null>>({
    name: null,
    sub: null,
  });

  /**
   * The collar is measured but not placed.
   *
   * It is a strap threaded through two brass slots at the foot of the board,
   * sized by its own row rather than dragged, so it needs a ref to be measured
   * and the red mark to be seen, and nothing else. Without this the symbol
   * could be dropped straight onto the leather, where it would be burned into
   * wood the strap then covers, or glued onto the strap itself.
   */
  const collarRef = useCallback((node: HTMLElement | null) => {
    slotRefs.current.collar = node;
  }, []);

  const collarProps = useCallback(
    () => ({
      ref: collarRef,
      "data-clash": clashes.has("collar") ? ("true" as const) : undefined,
    }),
    [clashes, collarRef]
  );

  const textProps = useCallback(
    (part: "name" | "sub") => ({
      ref: (node: HTMLElement | null) => {
        textRefs.current[part] = node;
      },
      "data-clash": clashState.textIds.split(",").includes(part)
        ? ("true" as const)
        : undefined,
    }),
    [clashState.textIds]
  );

  const slotProps = useCallback(
    (id: ArrangeId) => {
      const base = {
        ref: (node: HTMLElement | null) => {
          slotRefs.current[id] = node;
        },
      };
      const pos = layout?.[id];
      const nat = natural.current[id];
      const natX = nat?.xMm ?? pos?.xMm ?? 0;
      const natY = nat?.yMm ?? pos?.yMm ?? 0;
      // Offsets are emitted in `--mfb-in`, the unit the artwork itself is
      // drawn in, so the browser converts millimetres to pixels against the
      // same container that sizes the frame. No scale is computed here, which
      // is what stops the placement scale and the measuring scale drifting
      // apart at any viewport size.
      const dxIn = pos ? (pos.xMm - natX) / 25.4 : 0;
      const dyIn = pos ? (natY - pos.yMm) / 25.4 : 0;

      const clash = clashes.has(id);
      if (readOnly) {
        // Position only: nothing here can be dragged, focused or clicked.
        return {
          ...base,
          "data-clash": clash ? "true" : undefined,
          style: {
            ...(pos?.artWPct && pos?.artHPct
              ? {
                  ["--clash-x" as string]: `${((100 - pos.artWPct) / 2).toFixed(2)}%`,
                  ["--clash-y" as string]: `${((100 - pos.artHPct) / 2).toFixed(2)}%`,
                }
              : {}),
            ...(pos
              ? {
                  transform:
                    `translate3d(calc(var(--mfb-in) * ${dxIn.toFixed(4)}),` +
                    ` calc(var(--mfb-in) * ${dyIn.toFixed(4)}), 0)`,
                }
              : {}),
          },
        };
      }
      return {
        ...base,
        "data-clash": clash ? "true" : undefined,
        style: {
          ...(pos?.artWPct && pos?.artHPct
            ? {
                ["--clash-x" as string]: `${((100 - pos.artWPct) / 2).toFixed(2)}%`,
                ["--clash-y" as string]: `${((100 - pos.artHPct) / 2).toFixed(2)}%`,
              }
            : {}),
          // Nothing here changes the slot's box, so the flex row keeps sizing
          // it and the artwork stays exactly the size it was designed at.
          ...(pos
            ? {
                transform:
                  `translate3d(calc(var(--mfb-in) * ${dxIn.toFixed(4)}),` +
                  ` calc(var(--mfb-in) * ${dyIn.toFixed(4)}), 0)`,
                zIndex: dragging === id ? 6 : 3,
              }
            : {}),
          cursor: dragging === id ? "grabbing" : "grab",
          touchAction: "none" as const,
          userSelect: "none" as const,
        },
        tabIndex: 0,
        role: "button" as const,
        "aria-label": "Drag to position. Arrow keys nudge one millimetre.",
        onPointerDown: onPointerDown(id),
        onPointerMove,
        onPointerUp: endDrag,
        onPointerCancel: endDrag,
        onKeyDown: onKeyDown(id),
      };
    },
    [
      clashes,
      dragging,
      endDrag,
      naturalVersion,
      host,
      innerW,
      innerH,
      layout,
      onKeyDown,
      onPointerDown,
      onPointerMove,
    ]
  );

  /**
   * Handlers for the interior itself, as a backstop.
   *
   * Where a piece's artwork spills outside its own cell — the clay disc does,
   * by 16px — a press on the visible rim lands on no slot and reaches no
   * handler. The interior catches those and starts the drag on whichever
   * artwork is actually under the cursor. A press inside a slot stops
   * propagating, so this never runs twice for the same press.
   */
  const interiorProps = useMemo(
    () => ({
      onPointerDown: (e: React.PointerEvent) => {
        if ((e.target as HTMLElement).closest("button")) return;
        const id = pieceAt(e.clientX, e.clientY);
        if (!id) return;
        onPointerDown(id)(e);
      },
      onPointerMove,
      onPointerUp: endDrag,
      onPointerCancel: endDrag,
    }),
    [endDrag, onPointerDown, onPointerMove, pieceAt]
  );

  /** The remove badge belongs on the artwork's corner, not the cell's. */
  const badgeStyle = useCallback(
    (id: ArrangeId): React.CSSProperties => {
      const pos = layout?.[id];
      if (!pos?.artWPct || !pos?.artHPct) return {};
      return {
        top: `calc(${((100 - pos.artHPct) / 2).toFixed(2)}% - 14px)`,
        right: `calc(${((100 - pos.artWPct) / 2).toFixed(2)}% - 14px)`,
      };
    },
    [layout]
  );


  /**
   * Where everything sits right now, for the cut file.
   *
   * Taken when the piece goes in the bag. The stored layout knows the recesses
   * and whatever was dragged; the lettering, the symbol and the collar ride
   * the preview's own flow, and only the drawing knows where they came to rest
   * and where each line of text was broken.
   */
  const measurePlaced = useCallback((): PlacedMm | null => {
    const m = metrics();
    if (!m) return null;
    const out: PlacedMm = {};
    const round = (p: { xMm: number; yMm: number }) => ({
      xMm: Math.round(p.xMm * 10) / 10,
      yMm: Math.round(p.yMm * 10) / 10,
    });
    for (const id of ["clay", "vial", "photo", "symbol", "collar"] as const) {
      const el = slotRefs.current[id];
      if (!el?.isConnected) continue;
      const r = artOf(el, id).getBoundingClientRect();
      if (r.width > 0 && r.height > 0) out[id] = round(m.toMm(r));
    }
    // The slots are drawn at the two ends of the strap, so the strap's length
    // on screen is the distance to cut between them.
    const strap = slotRefs.current.collar?.getBoundingClientRect();
    if (out.collar && strap) {
      out.collar.spanMm = Math.round((strap.width / m.pxPerMm) * 10) / 10;
    }
    for (const id of ["name", "sub"] as const) {
      const el = slotRefs.current[id];
      if (!el?.isConnected) continue;
      const block = measureLines(el);
      if (block) out[id] = { ...round(m.toMm(block.rect)), lines: block.lines };
    }
    return out;
  }, [metrics]);

  return {
    isCustom,
    measurePlaced,
    interiorRef,
    slotProps,
    textProps,
    collarProps,
    badgeStyle,
    beginArrange,
    reset,
    warning,
    dragging,
    guides,
    interiorProps,
  };
}
