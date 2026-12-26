/**
 * Sending a cut file straight to the LONGER Ray5 over USB.
 *
 * The browser talks to the laser itself: libopenlaser speaks GRBL over the Web Serial
 * API, so there is no driver, no TF card and no LightBurn in the loop. What makes this
 * safe to trust is that it burns *the same SVG the admin downloads* — the file is fetched
 * from /api/admin/cutfile with the identical query, so the job on the bed is the proof
 * that was approved, not a second rendering of it.
 *
 * Everything here is browser-only (SVG import needs DOMParser) and every libopenlaser
 * import is dynamic, so none of it is evaluated while Next prerenders on the server.
 */
import type { JobPlan } from "libopenlaser/cam";
import type { HandshakeResult } from "libopenlaser/machine";
import type { Layer, MachineProfile, MaterialPreset, Project } from "libopenlaser/project";
import { CUT_LAYERS } from "./cutLayers";
import { inspectGcode, type GcodeReport } from "./gcodeInspect";
import { customPresets } from "./ray5-presets";

/** Optical power of the machine, which is what the published material tables key off. */
const RAY5_WATTS = 10;

/** Which operation a cut-file colour stands for. Mirrors CUT_LAYERS in lib/cutLayers.ts. */
export type BurnRole = "engrave" | "cut" | "score" | "applique";

export interface PlannedLayer {
  id: string;
  name: string;
  color: string;
  role: BurnRole;
  /** 'fill' for engraved text and symbols, 'line' for cut and score outlines. */
  mode: Layer["mode"];
  speed: number;
  power: number;
  passes: number;
  /** Set when the settings came from a published table rather than the layer defaults. */
  presetName?: string;
  presetSource?: string;
  /** Present when the customer's burn-darkness request changed this layer's power. */
  darkness?: {
    requestedPercent: number;
    powerBefore: number;
    powerAfter: number;
    /** True when power hit 100% before the request was met in full. */
    short: boolean;
  };
}

export interface BurnPlan {
  profile: MachineProfile;
  plan: JobPlan;
  layers: PlannedLayer[];
  /** The sheet this job is for. */
  sheet: BurnSheet;
  /** The piece also has raised parts, which run on a sheet of their own. */
  hasRaised: boolean;
  /** Blocking warnings must stop the run; the rest are advisory. */
  blocking: string[];
  advisory: string[];
  /**
   * The emitted G-code read back and checked on its own terms.
   *
   * CAM warns about what it could not translate; this catches what it translated
   * perfectly into something that must not be run — a job laid out past the bed,
   * a beam left lit at the end, a dwell with power on. The same check is exposed
   * for files that never came through CAM at all.
   */
  fileCheck: GcodeReport;
}

function normaliseHex(color: string): string {
  return color.trim().toLowerCase();
}

/**
 * Black burns, red cuts, blue scores, green is appliqué — anything else engraves.
 *
 * Appliqué used to fall through to the engrave branch, because this only knew red
 * and blue. That was the worst available outcome: the raised name is a stroke and
 * would have been traced at engrave power instead of cut, and a raised symbol or
 * date line is a filled path, so it would have been raster-burned straight into
 * the customer's backer — the one surface in the job that cannot be re-cut.
 */
function roleForColor(color: string): BurnRole {
  const hex = normaliseHex(color);
  if (hex === normaliseHex(CUT_LAYERS.cut)) return "cut";
  if (hex === normaliseHex(CUT_LAYERS.score)) return "score";
  if (hex === normaliseHex(CUT_LAYERS.applique)) return "applique";
  return "engrave";
}

let profileCache: MachineProfile | null = null;

/**
 * The Ray5 as libopenlaser ships it: 400 x 400 mm, bottom-left origin, 115200 baud,
 * S0-S1000. `laserWatts` is ours to set — the preset carries only the bed size, and the
 * material tables need the wattage to pick the right class.
 */
export async function ray5Profile(): Promise<MachineProfile> {
  if (profileCache) return profileCache;
  const { defaultMachineProfile, presetProfileFields, searchPresets } = await import(
    "libopenlaser/project"
  );
  const preset = searchPresets("Ray5").find((p) => /5W|10W/i.test(p.model)) ?? searchPresets("Ray5")[0];
  profileCache = defaultMachineProfile({
    ...(preset ? presetProfileFields(preset) : { bedWidth: 400, bedHeight: 400 }),
    name: "LONGER Ray5 10W",
    laserType: "diode",
    laserWatts: RAY5_WATTS,
  });
  return profileCache;
}

/**
 * Published starting settings for a 10 W diode, split by operation. These are the tables
 * the manufacturers put out, each with its `source` — a starting point for a test burn on
 * scrap, never a guarantee for a customer's blank.
 */
export async function materialOptions(): Promise<{ engrave: MaterialPreset[]; cut: MaterialPreset[] }> {
  const { presetBasis, presetsFor } = await import("libopenlaser/project");
  const basis = presetBasis(await ray5Profile());
  return { engrave: presetsFor(basis, "engrave"), cut: presetsFor(basis, "cut") };
}

/**
 * Which sheet is on the bed. A raised piece is cut from its own 1/8" stock, so
 * an order with raised lettering is two runs, never one.
 */
export type BurnSheet = "board" | "raised";

/**
 * The order operations run in. The board is burned and scored while it is
 * still one solid sheet, and cut last: once it is cut free it can shift, and
 * whatever burns after that lands in the wrong place.
 */
const ROLE_ORDER: BurnRole[] = ["engrave", "score", "cut", "applique"];

/**
 * A score is a line to glue to, not a cut. The library starts every line layer
 * at full power, which would go most of the way through the board, so scores
 * get their own starting point until a preset is chosen.
 */
const SCORE_DEFAULT = { speed: 1500, power: 25, passes: 1 };

export interface PlanBurnOptions {
  /** The same /api/admin/cutfile URL the Download SVG button points at. */
  cutFileUrl: string;
  /** Shown on the layer and used to name objects. */
  reference: string;
  /** The board itself, or the sheet the raised pieces are cut from. */
  sheet?: BurnSheet;
  engravePresetId?: string;
  cutPresetId?: string;
  /**
   * The customer's burn-darkness setting, 55-135, as stored on the order.
   * Applies to engraved layers only: cut, score and appliqué are depth
   * operations and their power is what severs the stock.
   */
  engraveDarknessPercent?: number;
  signal?: AbortSignal;
}

/**
 * Fetches the approved cut file and compiles it to G-code for the Ray5.
 *
 * Colour carries the operation through the whole chain: the SVG fills engraved text in
 * black and strokes cut lines in red, which libopenlaser turns into a fill-mode layer and
 * a line-mode layer respectively. That is exactly the split the published presets expect,
 * so a preset never silently converts an engrave into an outline — and if one ever would,
 * the layer's own mode wins and we say so.
 */
export async function planBurn(options: PlanBurnOptions): Promise<BurnPlan> {
  const {
    cutFileUrl,
    reference,
    sheet = "board",
    engravePresetId,
    cutPresetId,
    engraveDarknessPercent,
    signal,
  } = options;

  const [{ compileJob }, project, importMod] = await Promise.all([
    import("libopenlaser/cam"),
    import("libopenlaser/project"),
    import("libopenlaser/import"),
  ]);
  const { addLayer, addObjects, createProject, makeId, presetById, presetLayerPatch, updateLayer } =
    project;

  const response = await fetch(cutFileUrl, { signal, cache: "no-store" });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `The cut file endpoint returned ${response.status}. ${detail.slice(0, 200)}`.trim()
    );
  }
  const svg = await response.text();

  const imported = importMod.importSvg(svg);
  const built = importMod.buildProjectObjectsFromSvg(imported, [], makeId, { name: reference });

  let doc: Project = createProject({ name: reference });
  const layers = built.layersToAdd
    .map((layer) => {
      const role = roleForColor(layer.color);
      return {
        ...layer,
        // Only the engrave layer is shaded in. A raised symbol is drawn filled,
        // but what the machine does with it is cut round it.
        mode: role === "engrave" ? layer.mode : ("line" as const),
        output: (role === "applique") === (sheet === "raised"),
      };
    })
    .sort(
      (a, b) =>
        ROLE_ORDER.indexOf(roleForColor(a.color)) - ROLE_ORDER.indexOf(roleForColor(b.color))
    );
  const hasRaised = layers.some((l) => roleForColor(l.color) === "applique");
  for (const layer of layers) doc = addLayer(doc, layer);
  doc = addObjects(doc, built.objects, built.assets);

  // Apply the chosen settings per role, keeping each layer's own mode.
  const planned: PlannedLayer[] = [];
  for (const layer of doc.layers) {
    if (!layer.output) continue;
    const role = roleForColor(layer.color);
    // Appliqué cuts clean through 1/8" stock, so it takes the cut settings, not
    // the engrave ones.
    const presetId =
      role === "cut" || role === "applique" ? cutPresetId : engravePresetId;

    // Settings found on the bench win when chosen, and are resolved first: an id starting
    // "own-" is never a library preset.
    const own = presetId?.startsWith("own-") ? customPresets.byId(presetId) : undefined;
    const preset = !own && presetId ? presetById(presetId) : undefined;

    let settled = layer;
    if (own) {
      doc = updateLayer(doc, layer.id, {
        speed: own.speed,
        power: own.power,
        passes: own.passes,
      });
      settled = doc.layers.find((l) => l.id === layer.id) ?? layer;
    } else if (preset) {
      const patch = presetLayerPatch(layer, preset);
      // A cut preset would turn a fill into a line; the file's own mode is the intent.
      doc = updateLayer(doc, layer.id, { ...patch, mode: layer.mode });
      settled = doc.layers.find((l) => l.id === layer.id) ?? layer;
    } else if (role === "score") {
      doc = updateLayer(doc, layer.id, SCORE_DEFAULT);
      settled = doc.layers.find((l) => l.id === layer.id) ?? layer;
    }

    /* The customer's burn-darkness slider only ever tinted the preview; it never
     * reached the machine, so a plaque ordered at 135% burned exactly like one
     * ordered at 55%. Darkness on wood is power, so it is applied as a trim on
     * the engrave layer's power.
     *
     * Power is the knob and speed is deliberately left alone. Taking darkness out
     * of speed means a slower head, and a slower head at high power is the
     * char-and-catch condition inspectGcode refuses files for. When the request
     * runs past 100% power it is met as far as it goes and the shortfall is
     * reported, rather than quietly slowing the job to make up the difference. */
    let darkness: PlannedLayer["darkness"];
    if (
      role === "engrave" &&
      typeof engraveDarknessPercent === "number" &&
      Number.isFinite(engraveDarknessPercent) &&
      Math.round(engraveDarknessPercent) !== 100
    ) {
      const powerBefore = settled.power;
      const wanted = powerBefore * (engraveDarknessPercent / 100);
      const powerAfter = Math.round(Math.min(100, Math.max(1, wanted)) * 10) / 10;
      if (powerAfter !== powerBefore) {
        doc = updateLayer(doc, settled.id, { power: powerAfter });
        settled = doc.layers.find((l) => l.id === settled.id) ?? settled;
      }
      darkness = {
        requestedPercent: Math.round(engraveDarknessPercent),
        powerBefore,
        powerAfter,
        short: wanted > 100.05,
      };
    }

    planned.push({
      id: settled.id,
      name: settled.name,
      color: settled.color,
      role,
      mode: settled.mode,
      speed: settled.speed,
      power: settled.power,
      passes: settled.passes,
      presetName: own
        ? `${own.material} (yours)`
        : preset
          ? `${preset.material}${preset.thicknessMm ? ` · ${preset.thicknessMm} mm` : ""}`
          : undefined,
      presetSource: preset?.source,
      darkness,
    });
  }

  const profile = await ray5Profile();
  const plan = compileJob({ project: doc, profile, assets: new Map() });

  /* Read our own output back before it is allowed near the machine. The file is
   * checked rather than the plan so the identical rules cover a file the operator
   * loaded from the TF card or exported from LightBurn, which pass through none
   * of the above. */
  const fileCheck = inspectGcode(plan.gcode, {
    bedWidth: profile.bedWidth,
    bedHeight: profile.bedHeight,
    maxS: profile.maxS,
  });

  return {
    profile,
    plan,
    layers: planned,
    sheet,
    hasRaised,
    blocking: [
      ...plan.warnings.filter((w) => w.blocking).map((w) => w.message),
      ...fileCheck.findings.filter((f) => f.severity === "stop").map((f) => f.message),
    ],
    advisory: [
      ...(sheet === "raised"
        ? ["This run cuts the raised pieces. Put the 1/8\" sheet on the bed, not the board."]
        : hasRaised
          ? ["This run is the board only. The raised pieces are a second run on 1/8\" stock."]
          : []),
      ...plan.warnings.filter((w) => !w.blocking).map((w) => w.message),
      ...fileCheck.findings.filter((f) => f.severity !== "stop").map((f) => f.message),
      ...planned
        .filter((l) => l.darkness?.short)
        .map(
          (l) =>
            `${l.name} was asked for ${l.darkness!.requestedPercent}% burn darkness, which ` +
            `needs more than full power on this preset. It is set to 100% and will come out ` +
            `lighter than the customer asked for. A slower preset is the way to get the rest; ` +
            `do not slow this one by hand at full power.`
        ),
    ],
    fileCheck,
  };
}

/**
 * G-code that walks the job's outline so the operator can check placement before
 * anything burns. libopenlaser clamps framing to 5% power whatever the profile asks for.
 */
export async function frameLines(
  burn: Pick<BurnPlan, "plan" | "profile">
): Promise<string[] | null> {
  if (!burn.plan.bounds) return null;
  const { buildFrameGcode } = await import("libopenlaser/machine");
  return buildFrameGcode(burn.plan.bounds, burn.profile, burn.plan.yAxis);
}

export interface MachineCheck {
  /** False means the job must not be armed: the first burn would be wrong, not just imperfect. */
  safe: boolean;
  firmware: string;
  /** Each a plain sentence naming the setting, what it is, and what it should be. */
  problems: string[];
  notes: string[];
}

/**
 * Reads the machine's own `$` settings and decides whether this job may be armed.
 *
 * GRBL's handshake already fetches `$$`, so this costs nothing extra. Three settings
 * decide whether a first burn is correct, and all three are silent failures — the job
 * runs, the plaque comes out wrong:
 *
 *  - `$30` is the machine's max S value. CAM scales power against the profile's `maxS`,
 *    so if the firmware says 255 and we emit S1000, every move saturates and the piece
 *    burns at full power regardless of the percentage asked for.
 *  - `$32` is laser mode. With it off, GRBL keeps the beam lit through G0 travel moves
 *    between letters, which scorches the blank and is a fire risk unattended.
 *  - `$130`/`$131` are the axis travels. If they are smaller than the profile's bed, a
 *    job that passes the bounds check here still runs the gantry into its end stops.
 *
 * None of these can be inferred from the file, which is why they are checked against the
 * machine rather than assumed.
 */
export function inspectMachine(
  handshake: HandshakeResult | null,
  profile: MachineProfile,
  settings: { numericSetting: (s: Record<number, string>, n: number) => number | null }
): MachineCheck {
  const firmware = handshake
    ? `${handshake.firmware.name} ${handshake.firmware.version}`
    : "unknown firmware";
  if (!handshake) {
    return {
      safe: false,
      firmware,
      problems: ["The machine did not report its settings, so the job cannot be checked."],
      notes: [],
    };
  }

  const problems: string[] = [];
  const notes: string[] = [];

  const maxS = settings.numericSetting(handshake.settings, 30);
  if (maxS == null) {
    problems.push("The machine did not report $30 (max S value), so power cannot be verified.");
  } else if (maxS !== profile.maxS) {
    problems.push(
      `$30 is ${maxS}, but this job scales power against ${profile.maxS}. ` +
        `Every burn would come out at the wrong power. Set $30=${profile.maxS}.`
    );
  }

  if (handshake.laserModeOff) {
    problems.push(
      "$32 (laser mode) is off, so the beam stays lit while the head travels between cuts. Set $32=1."
    );
  }

  if (handshake.bedSizeMismatch) {
    const { width, height } = handshake.bedSizeMismatch;
    problems.push(
      `The machine reports a ${width}\u00d7${height} mm travel but the job is laid out for ` +
        `${profile.bedWidth}\u00d7${profile.bedHeight} mm. Check $130 and $131 before running.`
    );
  }

  const homing = settings.numericSetting(handshake.settings, 22);
  if (homing === 0) {
    notes.push("Homing ($22) is off — this machine has no limit switches, so jobs run from where the head sits.");
  }

  return { safe: problems.length === 0, firmware, problems, notes };
}

export function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const m = Math.floor(total / 60);
  const s = total % 60;
  if (m === 0) return `${s}s`;
  if (m < 60) return `${m}m ${String(s).padStart(2, "0")}s`;
  return `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m`;
}
