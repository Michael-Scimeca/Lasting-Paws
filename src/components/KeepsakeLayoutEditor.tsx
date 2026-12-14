"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import {
  BOARDS,
  checkLayout,
  clampToBoard,
  defaultElements,
  innerArea,
  layoutToSvg,
  toCutList,
  type BoardSpec,
  type LayoutElement,
} from "@/lib/keepsakeLayout";
import { FrameMoulding, type MouldingFinish } from "./FrameMoulding";

/**
 * Arrange the piece, then cut exactly what you arranged.
 *
 * The preview elsewhere positions its inserts with CSS percentages, which looks right but
 * cannot be taken to the bench: "41% from the left" is not a measurement. Here every
 * element has a real position in millimetres from the board's bottom-left corner — the same
 * origin the laser uses — so dragging something is editing the cut file, not decorating a
 * picture of one.
 *
 * Dragging snaps to whole millimetres and stops at the frame border, because a recess that
 * runs under the moulding cannot be cut.
 */
export function KeepsakeLayoutEditor() {
  const [boardId, setBoardId] = useState(BOARDS[0].id);
  const board: BoardSpec = BOARDS.find((b) => b.id === boardId) ?? BOARDS[0];
  const [elements, setElements] = useState<LayoutElement[]>(() => defaultElements(BOARDS[0]));
  const [finish, setFinish] = useState<MouldingFinish>("walnut");
  const [selected, setSelected] = useState<string | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: string; dxMm: number; dyMm: number } | null>(null);

  const warnings = useMemo(() => checkLayout(elements, board), [elements, board]);
  const cutList = useMemo(() => toCutList(elements), [elements]);
  const blocking = warnings.filter((w) => w.severity === "blocking");

  const changeBoard = (id: string) => {
    const next = BOARDS.find((b) => b.id === id) ?? BOARDS[0];
    setBoardId(id);
    setElements(defaultElements(next));
  };

  /** Pointer position as millimetres on the board, Y measured up from the bottom. */
  const toMm = useCallback(
    (clientX: number, clientY: number) => {
      const el = boardRef.current;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        xMm: ((clientX - r.left) / r.width) * board.widthMm,
        yMm: ((r.bottom - clientY) / r.height) * board.heightMm,
      };
    },
    [board]
  );

  const onPointerDown = (e: React.PointerEvent, el: LayoutElement) => {
    if (el.locked) return;
    const p = toMm(e.clientX, e.clientY);
    if (!p) return;
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { id: el.id, dxMm: p.xMm - el.xMm, dyMm: p.yMm - el.yMm };
    setSelected(el.id);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toMm(e.clientX, e.clientY);
    if (!p) return;
    setElements((prev) =>
      prev.map((el) =>
        el.id === d.id
          ? clampToBoard({ ...el, xMm: p.xMm - d.dxMm, yMm: p.yMm - d.dyMm }, board)
          : el
      )
    );
  };

  const endDrag = (e: React.PointerEvent) => {
    if (drag.current) (e.target as Element).releasePointerCapture?.(e.pointerId);
    drag.current = null;
  };

  /** Arrow keys nudge by 1 mm, or 5 mm with shift — finer than any mouse. */
  const onKeyDown = (e: React.KeyboardEvent, el: LayoutElement) => {
    const step = e.shiftKey ? 5 : 1;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      removeElement(el.id);
      return;
    }
    const m = moves[e.key];
    if (!m) return;
    e.preventDefault();
    setElements((prev) =>
      prev.map((x) =>
        x.id === el.id ? clampToBoard({ ...x, xMm: x.xMm + m[0], yMm: x.yMm + m[1] }, board) : x
      )
    );
  };

  /**
   * Not every piece carries every element — a frame ordered without the fur vial
   * simply has no vial pocket, and the cut file must not contain one. Removing is
   * therefore a real layout operation, not an undo.
   *
   * Deleting is paired with putting back: without that, recovering one wrongly
   * deleted pocket would mean Reset, which discards the whole arrangement.
   * A restored element returns at its default position, then clamps to the
   * current board, so it can never come back outside the border.
   */
  const removeElement = (id: string) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
    setSelected((cur) => (cur === id ? null : cur));
  };

  const restoreElement = (id: string) => {
    const spec = defaultElements(board).find((el) => el.id === id);
    if (!spec) return;
    setElements((prev) =>
      prev.some((el) => el.id === id)
        ? prev
        : [...prev, clampToBoard(spec, board)].sort(
            (a, b) =>
              defaultElements(board).findIndex((d) => d.id === a.id) -
              defaultElements(board).findIndex((d) => d.id === b.id)
          )
    );
    setSelected(id);
  };

  /** Elements this board can carry that are not currently on it. */
  const removed = useMemo(
    () => defaultElements(board).filter((d) => !elements.some((el) => el.id === d.id)),
    [board, elements]
  );

  const setSize = (id: string, patch: Partial<LayoutElement>) => {
    setElements((prev) =>
      prev.map((el) => (el.id === id ? clampToBoard({ ...el, ...patch }, board) : el))
    );
  };

  const downloadSvg = () => {
    const svg = layoutToSvg(elements, board);
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `layout-${board.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const area = innerArea(board);
  const pct = (v: number, total: number) => `${(v / total) * 100}%`;

  return (
    <div className="lp-lay">
      <div className="lp-cut-row">
        <label>
          <span>Blank</span>
          <select value={boardId} onChange={(e) => changeBoard(e.target.value)}>
            {BOARDS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label} — {b.widthMm}×{b.heightMm} mm
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Frame finish</span>
          <select value={finish} onChange={(e) => setFinish(e.target.value as MouldingFinish)}>
            <option value="walnut">Walnut</option>
            <option value="maple">Maple</option>
            <option value="oak">Oak</option>
            <option value="cherry">Cherry</option>
            <option value="charcoal">Charcoal</option>
          </select>
        </label>
      </div>

      <div className="lp-lay-split">
        <div className="lp-lay-stage">
          <div
            className="lp-lay-piece"
            style={{ aspectRatio: `${board.widthMm} / ${board.heightMm}` }}
          >
            <FrameMoulding width={`${(board.borderMm / board.widthMm) * 100}%`} finish={finish}>
              <div
                ref={boardRef}
                className="lp-lay-board"
                onPointerMove={onPointerMove}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
              >
                {/* The border nothing may cross */}
                <span
                  className="lp-lay-safe"
                  style={{
                    left: pct(area.minX, board.widthMm),
                    right: pct(board.widthMm - area.maxX, board.widthMm),
                    top: pct(board.heightMm - area.maxY, board.heightMm),
                    bottom: pct(area.minY, board.heightMm),
                  }}
                  aria-hidden="true"
                />

                {elements.map((el) => (
                  <div
                    key={el.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${el.label}, ${el.xMm} by ${el.yMm} millimetres`}
                    className={`lp-lay-el lp-lay-${el.kind}${
                      selected === el.id ? " is-selected" : ""
                    }${el.shape === "circle" ? " is-round" : ""}`}
                    style={{
                      left: pct(el.xMm - el.widthMm / 2, board.widthMm),
                      top: pct(board.heightMm - el.yMm - el.heightMm / 2, board.heightMm),
                      width: pct(el.widthMm, board.widthMm),
                      height: pct(el.heightMm, board.heightMm),
                    }}
                    onPointerDown={(e) => onPointerDown(e, el)}
                    onKeyDown={(e) => onKeyDown(e, el)}
                  >
                    <span className="lp-lay-tag">
                      {el.shape === "circle"
                        ? `Ø${el.widthMm}`
                        : `${el.widthMm}×${el.heightMm}`}
                    </span>
                    {/* Remove sits on the piece rather than in a side list, so
                        the thing you delete is the thing you pointed at. The
                        pointer-down guard stops the badge starting a drag. */}
                    <button
                      type="button"
                      className="lp-lay-elDel"
                      title={`Remove ${el.label}`}
                      aria-label={`Remove ${el.label}`}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeElement(el.id);
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </FrameMoulding>
          </div>
          <p className="lp-cut-note">
            Drag to move. Click one and use the arrow keys to nudge 1 mm, or 5 mm with shift.
            The dashed line is the {board.borderMm} mm frame border — nothing can be cut past it.
          </p>
        </div>

        <div className="lp-lay-side">
          <h3>Cut list</h3>
          <p className="lp-cut-note" style={{ marginTop: 0 }}>
            Measured from the bottom-left corner of the {board.widthMm} × {board.heightMm} mm
            blank, the same origin the laser homes to.
          </p>

          <table className="lp-lay-table">
            <thead>
              <tr>
                <th>Element</th>
                <th>X</th>
                <th>Y</th>
                <th>Size</th>
                <th>Operation</th>
              </tr>
            </thead>
            <tbody>
              {cutList.map((r) => (
                <tr key={r.label}>
                  <td>{r.label}</td>
                  <td>{r.centreXMm}</td>
                  <td>{r.centreYMm}</td>
                  <td>{r.sizeMm}</td>
                  <td>{r.operation}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 style={{ marginTop: 18 }}>Sizes</h3>
          {elements.map((el) => (
            <div key={el.id} className="lp-lay-size">
              <span>{el.label}</span>
              <input
                type="number"
                min={5}
                max={board.widthMm}
                value={el.widthMm}
                onChange={(e) =>
                  setSize(el.id, {
                    widthMm: Number(e.target.value) || el.widthMm,
                    ...(el.shape === "circle"
                      ? { heightMm: Number(e.target.value) || el.heightMm }
                      : {}),
                  })
                }
              />
              {el.shape === "rect" && (
                <input
                  type="number"
                  min={5}
                  max={board.heightMm}
                  value={el.heightMm}
                  onChange={(e) => setSize(el.id, { heightMm: Number(e.target.value) || el.heightMm })}
                />
              )}
              <input
                type="number"
                min={0}
                max={20}
                value={el.depthMm}
                title="Depth in mm"
                onChange={(e) => setSize(el.id, { depthMm: Number(e.target.value) || 0 })}
              />
            </div>
          ))}

          {removed.length > 0 && (
            <div className="lp-lay-restore">
              <span className="lp-lay-restore-label">Removed — click to put back</span>
              <div className="lp-lay-restore-row">
                {removed.map((el) => (
                  <button
                    key={el.id}
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => restoreElement(el.id)}
                  >
                    + {el.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {warnings.map((w) => (
            <p key={w.message} className={w.severity === "blocking" ? "lp-cut-warn" : "lp-cut-note"}>
              {w.message}
            </p>
          ))}

          <div className="lp-cut-actions">
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={downloadSvg}
              /* An empty board has no blocking warnings, so without the second
                 test "Download cut file" would happily emit a file with nothing
                 in it but the border. */
              disabled={blocking.length > 0 || elements.length === 0}
            >
              Download cut file
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setElements(defaultElements(board))}
            >
              Reset layout
            </button>
          </div>
          {blocking.length > 0 && (
            <p className="lp-cut-note">Fix the blocking warnings above before cutting.</p>
          )}
          {elements.length === 0 && (
            <p className="lp-cut-note">
              Nothing left on the board — put at least one element back to cut a file.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
