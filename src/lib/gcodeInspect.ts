/**
 * Reading a G-code file back before it is allowed to burn.
 *
 * `inspectMachine` asks the Ray5 whether it is set up correctly. This asks the
 * opposite question — whether the *file* is safe to hand it — and the two catch
 * different failures. A file can be perfectly valid G-code and still ruin the
 * blank: written in inches, laid out past the bed, left with the beam lit at the
 * end, or dwelling in one spot with power on.
 *
 * It works on text rather than on a `JobPlan`, so the same rules cover a file
 * the operator loaded from the TF card or exported from LightBurn — the two
 * routes that never pass through our CAM and so are checked by nothing else.
 *
 * Every finding is a plain sentence naming the line, what is wrong, and what it
 * means for the piece. A `stop` is something that cannot be undone once it has
 * burned; a `warn` comes out worse but recoverable; a `note` is for the record.
 */

export type GcodeSeverity = "stop" | "warn" | "note";

export interface GcodeFinding {
  severity: GcodeSeverity;
  /** Stable id so the UI can group or suppress without matching on prose. */
  code: string;
  message: string;
  /** 1-based line in the file, when the finding comes from one line. */
  line?: number;
}

export interface GcodeBox {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface GcodeReport {
  /** False means do not arm this file. */
  safe: boolean;
  findings: GcodeFinding[];
  /** Of laser-on moves only — what actually marks the wood. Null when nothing burns. */
  burn: GcodeBox | null;
  /** Of every move including travel — what the gantry must be able to reach. */
  travel: GcodeBox | null;
  /** Highest S commanded anywhere in the file. */
  maxS: number;
  /** Millimetres of laser-on motion. */
  burnMm: number;
  /** Millimetres of rapid and laser-off motion. */
  travelMm: number;
  /**
   * Seconds of laser-on motion at the commanded feeds. A floor, not an estimate:
   * it ignores acceleration, so a raster of many short lines runs longer than this.
   * `estimateSeconds` from libopenlaser models the planner and should be preferred
   * where a compiled job is in hand.
   */
  burnSecondsFloor: number;
  moves: number;
}

export interface InspectOptions {
  /** Usable travel, mm. The Ray5 10W is 400 x 400. */
  bedWidth: number;
  bedHeight: number;
  /** The machine's $30. Power is scaled against this, so an S above it saturates. */
  maxS: number;
  /**
   * Below this feed, a burn move lingers long enough in one place to char or
   * catch rather than engrave. mm/min.
   */
  minBurnFeed?: number;
  /** Fraction of maxS at or above which `minBurnFeed` is enforced. */
  highPowerFraction?: number;
}

const DEFAULTS = {
  minBurnFeed: 200,
  highPowerFraction: 0.6,
} as const;

interface Modal {
  motion: 0 | 1 | 2 | 3 | null;
  absolute: boolean;
  inches: boolean;
  /** 3 = constant, 4 = dynamic, 0 = off. */
  spindle: 0 | 3 | 4;
  s: number;
  f: number;
  x: number;
  y: number;
  /**
   * What G92 has added to the file's own zero, mm. `x` and `y` are always where
   * the head really is on the bed.
   */
  shiftX: number;
  shiftY: number;
}

const WORD = /([A-Za-z])\s*([+-]?\d*\.?\d+)/g;

function stripComments(raw: string): string {
  // ; to end of line, and ( ... ) anywhere.
  let out = "";
  let depth = 0;
  for (let i = 0; i < raw.length; i += 1) {
    const c = raw[i];
    if (c === "(") depth += 1;
    else if (c === ")") depth = Math.max(0, depth - 1);
    else if (depth === 0) {
      if (c === ";") break;
      out += c;
    }
  }
  return out;
}

function grow(box: GcodeBox | null, x: number, y: number): GcodeBox {
  if (!box) return { minX: x, minY: y, maxX: x, maxY: y };
  box.minX = Math.min(box.minX, x);
  box.minY = Math.min(box.minY, y);
  box.maxX = Math.max(box.maxX, x);
  box.maxY = Math.max(box.maxY, y);
  return box;
}

/**
 * Exact bounds of an arc, not just its endpoints.
 *
 * A quarter-turn bulges past both of its ends, so taking endpoints alone
 * under-reports the box — which is the one direction a bed check must never err
 * in. Each axis extreme is a quadrant point, so the arc's box is its endpoints
 * plus whichever of the four compass points it actually sweeps through.
 */
function arcBox(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  clockwise: boolean
): Array<[number, number]> {
  const r = Math.hypot(x0 - cx, y0 - cy);
  const pts: Array<[number, number]> = [
    [x0, y0],
    [x1, y1],
  ];
  let a0 = Math.atan2(y0 - cy, x0 - cx);
  let a1 = Math.atan2(y1 - cy, x1 - cx);
  const TAU = Math.PI * 2;
  if (clockwise) {
    while (a1 > a0) a1 -= TAU;
  } else {
    while (a1 < a0) a1 += TAU;
  }
  // A full circle (identical endpoints) sweeps every quadrant point.
  const full = Math.abs(x1 - x0) < 1e-9 && Math.abs(y1 - y0) < 1e-9;
  for (let k = -8; k <= 8; k += 1) {
    const a = (k * Math.PI) / 2;
    const within = full || (clockwise ? a <= a0 && a >= a1 : a >= a0 && a <= a1);
    if (within) pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

/** How far the head travels along an arc, mm. Same ends means all the way round. */
function arcLength(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  clockwise: boolean
): number {
  const TAU = Math.PI * 2;
  let sweep = Math.atan2(y1 - cy, x1 - cx) - Math.atan2(y0 - cy, x0 - cx);
  if (clockwise) sweep = -sweep;
  sweep = ((sweep % TAU) + TAU) % TAU;
  if (sweep < 1e-9) sweep = TAU;
  return sweep * Math.hypot(x0 - cx, y0 - cy);
}

/** The middle of an arc given by its radius, worked out the way GRBL does. */
function centreFromRadius(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  radius: number,
  clockwise: boolean
): [number, number] {
  const x = x1 - x0;
  const y = y1 - y0;
  let h = -Math.sqrt(Math.max(0, 4 * radius * radius - x * x - y * y)) / Math.hypot(x, y);
  if (!clockwise) h = -h;
  if (radius < 0) h = -h;
  return [x0 + (x - y * h) / 2, y0 + (y + x * h) / 2];
}

export function inspectGcode(lines: readonly string[], options: InspectOptions): GcodeReport {
  const minBurnFeed = options.minBurnFeed ?? DEFAULTS.minBurnFeed;
  const highPowerFraction = options.highPowerFraction ?? DEFAULTS.highPowerFraction;

  const findings: GcodeFinding[] = [];
  const seen = new Set<string>();
  /** One finding per kind of problem, naming the first line it happens on. */
  const once = (severity: GcodeSeverity, code: string, message: string, line?: number) => {
    if (seen.has(code)) return;
    seen.add(code);
    findings.push({ severity, code, message, line });
  };

  const m: Modal = {
    motion: null,
    absolute: true,
    inches: false,
    spindle: 0,
    s: 0,
    f: 0,
    x: 0,
    y: 0,
    shiftX: 0,
    shiftY: 0,
  };

  let burn: GcodeBox | null = null;
  let travel: GcodeBox | null = null;
  let maxS = 0;
  let burnMm = 0;
  let travelMm = 0;
  let burnSecondsFloor = 0;
  let moves = 0;
  let sawInches = false;
  let laserOnAtEnd = false;
  let sawSpindle = false;
  let constantPowerBurn = false;

  for (let i = 0; i < lines.length; i += 1) {
    const text = stripComments(lines[i]);
    if (!text.trim()) continue;
    const ln = i + 1;

    let nx: number | null = null;
    let ny: number | null = null;
    let ni: number | null = null;
    let nj: number | null = null;
    let nr: number | null = null;
    let dwell: number | null = null;
    let dwells = false;
    /** The X and Y on this line set a zero or name a stored place; nothing goes there. */
    let setting: "zero" | "clear" | "stored" | null = null;
    let motionThisLine: Modal["motion"] = null;

    WORD.lastIndex = 0;
    let w: RegExpExecArray | null;
    while ((w = WORD.exec(text))) {
      const letter = w[1].toUpperCase();
      const value = Number(w[2]);
      if (!Number.isFinite(value)) continue;
      switch (letter) {
        case "G":
          if (value === 0 || value === 1 || value === 2 || value === 3) {
            motionThisLine = value as Modal["motion"];
            m.motion = motionThisLine;
          } else if (value === 20) {
            m.inches = true;
            sawInches = true;
          } else if (value === 21) {
            m.inches = false;
          } else if (value === 90) {
            m.absolute = true;
          } else if (value === 91) {
            m.absolute = false;
          } else if (value === 4) {
            dwells = true;
          } else if (value === 92) {
            setting = "zero";
          } else if (value === 92.1) {
            setting = "clear";
          } else if (value === 10 || value === 28 || value === 28.1 || value === 30 || value === 30.1) {
            setting = "stored";
          }
          break;
        case "M":
          if (value === 3 || value === 4) {
            m.spindle = value as 3 | 4;
            sawSpindle = true;
          } else if (value === 5) {
            m.spindle = 0;
          }
          break;
        case "S":
          m.s = value;
          maxS = Math.max(maxS, value);
          break;
        case "F":
          if (value > 0) m.f = value;
          break;
        case "X":
          nx = value;
          break;
        case "Y":
          ny = value;
          break;
        case "I":
          ni = value;
          break;
        case "J":
          nj = value;
          break;
        case "R":
          nr = value;
          break;
        case "P":
          dwell = value;
          break;
        default:
          break;
      }
    }

    if (dwells) {
      if (m.spindle !== 0 && m.s > 0) {
        once(
          "stop",
          "dwell-laser-on",
          `Line ${ln} dwells${dwell != null ? ` for ${dwell}s` : ""} with the beam still lit at S${m.s}. ` +
            `The head does not move during a dwell, so it burns a hole straight through at that point. ` +
            `Put an M5 before it.`,
          ln
        );
      }
      continue;
    }

    const unit = m.inches ? 25.4 : 1;
    if (setting) {
      if (setting === "zero") {
        if (nx != null) m.shiftX = m.x - nx * unit;
        if (ny != null) m.shiftY = m.y - ny * unit;
      } else if (setting === "clear") {
        m.shiftX = 0;
        m.shiftY = 0;
      }
      continue;
    }

    const curved = ni != null || nj != null || nr != null;
    const motion = motionThisLine ?? (nx != null || ny != null || curved ? m.motion : null);
    const isArc = (motion === 2 || motion === 3) && curved;
    // A full circle names only its middle, so an arc may have no X or Y.
    if (motion == null || (nx == null && ny == null && !isArc)) continue;

    const x1 = nx == null ? m.x : m.absolute ? nx * unit + m.shiftX : m.x + nx * unit;
    const y1 = ny == null ? m.y : m.absolute ? ny * unit + m.shiftY : m.y + ny * unit;

    // In GRBL laser mode a G0 never fires, whatever S says; G1/G2/G3 burn when
    // the spindle is on and S is above zero.
    const lit = motion !== 0 && m.spindle !== 0 && m.s > 0;
    const straight = Math.hypot(x1 - m.x, y1 - m.y);
    const clockwise = motion === 2;
    const centre: [number, number] | null = !isArc
      ? null
      : ni != null || nj != null
        ? [m.x + (ni ?? 0) * unit, m.y + (nj ?? 0) * unit]
        : straight > 0
          ? centreFromRadius(m.x, m.y, x1, y1, (nr ?? 0) * unit, clockwise)
          : null;
    const dist = centre ? arcLength(m.x, m.y, x1, y1, centre[0], centre[1], clockwise) : straight;

    const touch: Array<[number, number]> = centre
      ? arcBox(m.x, m.y, x1, y1, centre[0], centre[1], clockwise)
      : [
          [m.x, m.y],
          [x1, y1],
        ];

    for (const [px, py] of touch) {
      travel = grow(travel, px, py);
      if (lit) burn = grow(burn, px, py);
    }

    moves += 1;
    if (lit) {
      burnMm += dist;
      if (m.f > 0) burnSecondsFloor += (dist / m.f) * 60;
      if (m.spindle === 3) constantPowerBurn = true;
      if (
        options.maxS > 0 &&
        m.s >= options.maxS * highPowerFraction &&
        m.f > 0 &&
        m.f < minBurnFeed
      ) {
        once(
          "warn",
          "slow-at-high-power",
          `Line ${ln} burns at F${m.f} mm/min with S${m.s} — that is ` +
            `${Math.round((m.s / options.maxS) * 100)}% power moving slower than ` +
            `${minBurnFeed} mm/min. The beam lingers long enough to char rather than ` +
            `engrave, and on resinous wood that is how a fire starts. Stay with the machine.`,
          ln
        );
      }
    } else {
      travelMm += dist;
    }

    m.x = x1;
    m.y = y1;
  }

  /* Whether the beam is left lit is the modal state the file ends in, not
   * something a move line says. S is usually set once on the M4 line and never
   * repeated, so looking for it on moves missed the exact case this is for:
   * M4 S500, cut, then G0 home with no M5. */
  laserOnAtEnd = m.spindle !== 0 && m.s > 0;

  if (sawInches) {
    once(
      "stop",
      "inches",
      "This file switches to inches (G20). Every coordinate here is read as millimetres, " +
        "so the bed check below is meaningless and the job would run 25.4 times oversize. " +
        "Re-export it in millimetres (G21)."
    );
  }

  if (!sawSpindle && moves > 0) {
    once(
      "warn",
      "no-spindle",
      "Nothing in this file turns the laser on (no M3 or M4), so it would trace the whole " +
        "job without marking. Check it was exported for a laser and not a router."
    );
  }

  if (laserOnAtEnd) {
    once(
      "stop",
      "laser-on-at-end",
      "The file ends with the beam still commanded on — there is no M5 or S0 at the end. " +
        "The laser would stay lit after the last move. Add M5 to the end."
    );
  }

  if (constantPowerBurn) {
    once(
      "warn",
      "constant-power",
      "This file burns with M3 (constant power). The head slows at every corner and at the " +
        "end of every line, and at constant power those places take more heat, so corners and " +
        "edges come out darker. M4 scales power with speed and is what engraving wants."
    );
  }

  if (maxS > options.maxS) {
    once(
      "stop",
      "s-over-max",
      `The file commands S${maxS}, above the machine's $30 of ${options.maxS}. ` +
        `Everything at or above ${options.maxS} runs at full power regardless of the ` +
        `percentage asked for, so the piece burns darker than the proof.`
    );
  }

  const bedCheck = (box: GcodeBox | null, what: string, code: string, severity: GcodeSeverity) => {
    if (!box) return;
    const over: string[] = [];
    if (box.minX < -0.001) over.push(`${(-box.minX).toFixed(1)} mm left of X0`);
    if (box.minY < -0.001) over.push(`${(-box.minY).toFixed(1)} mm below Y0`);
    if (box.maxX > options.bedWidth + 0.001)
      over.push(`${(box.maxX - options.bedWidth).toFixed(1)} mm past X${options.bedWidth}`);
    if (box.maxY > options.bedHeight + 0.001)
      over.push(`${(box.maxY - options.bedHeight).toFixed(1)} mm past Y${options.bedHeight}`);
    if (over.length === 0) return;
    once(
      severity,
      code,
      `${what} runs ${over.join(", ")} on a ${options.bedWidth}×${options.bedHeight} mm bed. ` +
        (severity === "stop"
          ? "The gantry would hit its end stops partway through and the rest of the job would be cut in the wrong place."
          : "The head travels off the bed between cuts, which stalls against the end stops even though nothing burns there.")
    );
  };

  bedCheck(burn, "The burn", "burn-off-bed", "stop");
  bedCheck(travel, "The head", "travel-off-bed", "warn");

  if (moves === 0) {
    once("stop", "empty", "This file contains no movement at all — there is nothing to burn.");
  }

  return {
    safe: !findings.some((f) => f.severity === "stop"),
    findings,
    burn,
    travel,
    maxS,
    burnMm,
    travelMm,
    burnSecondsFloor,
    moves,
  };
}
