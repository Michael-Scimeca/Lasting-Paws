/**
 * Scanning-offset compensation for bidirectional raster engraving.
 *
 * A raster is burned in alternating directions, because turning the head round
 * at the end of every line and flying back would double the time. The head does
 * not stop where the controller thinks it does, though: at engraving speed there
 * is a small, consistent lag between the commanded position and where the beam
 * actually lands, from belt stretch and the finite stiffness of the gantry.
 *
 * On a left-to-right pass the burn lands slightly left of where it was asked
 * for. On the right-to-left pass straight after, it lands slightly right. The
 * two are therefore displaced from each other by twice the lag, and the result
 * is the doubled, embossed-looking edge that makes a diode portrait read as
 * blurred even when the dither and the focus are both right. It gets worse with
 * speed, which is why it tends to appear exactly when the operator speeds a long
 * photo job up.
 *
 * The fix is to shift each row along its own direction of travel. Each row is
 * moved by half the measured offset, rather than one direction being moved by
 * all of it, so the picture stays where it was placed on the blank instead of
 * walking sideways by half an offset.
 *
 * Nothing here knows about images. It works on the emitted G-code, so the
 * measured number is in the same units as the thing it corrects.
 */

export interface ScanOffsetResult {
  lines: string[];
  /** Rows whose X words were moved. */
  rowsShifted: number;
  /** Rows left alone because they were not a straight bidirectional sweep. */
  rowsSkipped: number;
}

interface Row {
  /** Index into `lines` of every line in this run. */
  idx: number[];
  /** Net X travel of the burn moves, which gives the direction. */
  dx: number;
  burns: number;
}

const NUM = "(-?\\d*\\.?\\d+)";

function wordOf(text: string, letter: string): number | null {
  const m = text.match(new RegExp(letter + "\\s*" + NUM, "i"));
  return m ? Number(m[1]) : null;
}

/**
 * Shifts raster rows along their direction of travel.
 *
 * `offsetMm` is the full doubling seen on the wood — measure the apparent width
 * of the ghosting, not half of it. Zero or a negative value returns the file
 * untouched rather than guessing a sign.
 */
export function applyScanOffset(lines: readonly string[], offsetMm: number): ScanOffsetResult {
  if (!(offsetMm > 0)) return { lines: [...lines], rowsShifted: 0, rowsSkipped: 0 };
  const half = offsetMm / 2;

  const out = [...lines];
  let spindle = 0;
  let s = 0;
  let x = 0;
  let y = 0;
  let motion: number | null = null;

  let row: Row | null = null;
  let rowY = 0;
  let rowsShifted = 0;
  let rowsSkipped = 0;

  const flush = () => {
    if (!row) return;
    /* A row is only compensated when it is what this is for: a straight sweep
     * with something actually burned on it. A single-move row has no direction
     * worth trusting, and a row with no burn is travel. */
    if (row.burns >= 2 && Math.abs(row.dx) > 0.001) {
      const shift = row.dx > 0 ? half : -half;
      for (const i of row.idx) {
        out[i] = out[i].replace(new RegExp("([Xx])\\s*" + NUM), (_m, letter: string, v: string) =>
          `${letter}${(Number(v) + shift).toFixed(3)}`
        );
      }
      rowsShifted += 1;
    } else if (row.burns > 0) {
      rowsSkipped += 1;
    }
    row = null;
  };

  for (let i = 0; i < lines.length; i += 1) {
    const text = lines[i].replace(/;.*$/, "").replace(/\([^)]*\)/g, "");
    if (!text.trim()) continue;

    const g = wordOf(text, "G");
    if (g === 0 || g === 1) motion = g;
    const m = wordOf(text, "M");
    if (m === 3 || m === 4) spindle = m;
    else if (m === 5) spindle = 0;
    const sv = wordOf(text, "S");
    if (sv != null) s = sv;

    const nx = wordOf(text, "X");
    const ny = wordOf(text, "Y");
    /* Anything that is not a plain linear move ends the row: an arc, a dwell or
     * a parameter write in the middle of a sweep means this is not the simple
     * raster this is safe to touch. */
    if (g === 2 || g === 3 || g === 4 || /^\s*[\$%]/.test(text)) {
      flush();
      if (nx != null) x = nx;
      if (ny != null) y = ny;
      continue;
    }
    if (nx == null && ny == null) continue;

    const x1 = nx ?? x;
    const y1 = ny ?? y;
    const lit = motion === 1 && spindle !== 0 && s > 0;

    if (!row || Math.abs(y1 - rowY) > 0.0005 || Math.abs(y1 - y) > 0.0005) {
      flush();
      row = { idx: [], dx: 0, burns: 0 };
      rowY = y1;
    }
    row.idx.push(i);
    if (lit) {
      row.dx += x1 - x;
      row.burns += 1;
    }

    x = x1;
    y = y1;
  }
  flush();

  return { lines: out, rowsShifted, rowsSkipped };
}
