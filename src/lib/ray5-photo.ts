/**
 * Photo engraving: a customer's picture compiled into a burnable job.
 *
 * The published tables have no photo settings for this machine class — every image-mode
 * preset in the library belongs to a different brand of laser — so the operator sets the
 * numbers here and finds them with the test grid. What this module adds is the part that
 * cannot be guessed: a preview of exactly which pixels will fire, at the same dither and
 * tone settings the job will use. Photo engraving is slow and one-shot, and the difference
 * between a good portrait and a muddy one is visible before you burn, not after.
 *
 * Browser-only: decoding an image needs the DOM.
 */
import type { JobPlan } from "libopenlaser/cam";
import type { ImageSettings, MachineProfile, Project } from "libopenlaser/project";
import { ray5Profile } from "./ray5";
import { inspectGcode } from "./gcodeInspect";
import { preparePhotoPixels, type PrepOptions, type PrepReport } from "./photoPrep";
import { applyScanOffset } from "./scanOffset";

export interface PhotoPlanOptions {
  blob: Blob;
  name: string;
  /** Finished size on the blank, mm. */
  widthMm: number;
  heightMm: number;
  /** Where the image sits on the bed, mm from bottom-left. */
  xMm: number;
  yMm: number;
  speed: number;
  power: number;
  /** Percent floor for grayscale mode; ignored by the dither algorithms. */
  minPower: number;
  passes: number;
  settings: ImageSettings;
  /**
   * Levels and sharpening, applied to the pixels before the dither sees them.
   * The preview runs the identical pass, which is the only thing that keeps the
   * proof on screen and the burn on the wood the same picture.
   */
  prep: PrepOptions;
  /**
   * Measured bidirectional ghosting on the wood, mm. 0 leaves the file alone.
   * Applied after compiling, because it is a correction to where the head
   * actually goes rather than anything about the picture.
   */
  scanOffsetMm: number;
}

export interface PhotoPlan {
  plan: JobPlan;
  profile: MachineProfile;
  pixels: { width: number; height: number };
  prep: PrepReport;
  /** Raster rows moved by the scan-offset correction, and rows it declined to move. */
  scan: { shifted: number; skipped: number };
  blocking: string[];
  advisory: string[];
}

/** Pixel dimensions of an image, for sizing it before anything is compiled. */
export async function readPhotoSize(blob: Blob): Promise<{ width: number; height: number }> {
  const { decodeImage } = await import("libopenlaser/import");
  const source = await decodeImage(blob);
  return { width: source.width, height: source.height };
}

/**
 * The burn map as the machine will see it: one value per pixel, 0 = laser off,
 * 255 = full layer power. Rendered to a canvas this is a true proof — it is the same
 * pipeline the toolpath uses, just capped in resolution for the screen.
 */
export async function photoPreview(
  blob: Blob,
  settings: ImageSettings,
  power: number,
  minPower: number,
  widthMm: number,
  heightMm: number,
  prep: PrepOptions
): Promise<{ width: number; height: number; burn: Uint8ClampedArray; prep: PrepReport }> {
  const [{ ditherPreview }, { decodeImage }] = await Promise.all([
    import("libopenlaser/cam"),
    import("libopenlaser/import"),
  ]);
  const source = await decodeImage(blob);
  const report = preparePhotoPixels(source.data, source.width, source.height, prep);
  return {
    ...ditherPreview(source, settings, { power, minPower }, widthMm, heightMm),
    prep: report,
  };
}

export async function planPhoto(options: PhotoPlanOptions): Promise<PhotoPlan> {
  const [{ compileJob }, P, I, { translation }] = await Promise.all([
    import("libopenlaser/cam"),
    import("libopenlaser/project"),
    import("libopenlaser/import"),
    import("libopenlaser/geometry"),
  ]);
  const { addLayer, addObjects, createProject, defaultLayer, makeId } = P;

  const profile = await ray5Profile();
  const source = await I.decodeImage(options.blob);
  /* In place, and before compileJob: CAM reads the pixels out of the asset map
   * below rather than re-decoding the blob, so this is the one point where the
   * burn and the proof cannot drift apart. */
  const prep = preparePhotoPixels(source.data, source.width, source.height, options.prep);

  const assetId = makeId();
  const layerId = makeId();

  let doc: Project = createProject({ name: options.name });
  doc = addLayer(
    doc,
    defaultLayer({
      id: layerId,
      name: "photo",
      color: "#000000",
      mode: "image",
      speed: options.speed,
      power: options.power,
      minPower: options.minPower,
      passes: options.passes,
      image: options.settings,
    })
  );

  doc = addObjects(
    doc,
    [
      {
        id: makeId(),
        layerId,
        name: options.name,
        locked: false,
        visible: true,
        kind: "image",
        assetId,
        width: options.widthMm,
        height: options.heightMm,
        transform: translation(options.xMm, options.yMm),
      },
    ],
    [
      {
        id: assetId,
        mime: options.blob.type || "image/png",
        name: options.name,
        data: options.blob,
        widthPx: source.width,
        heightPx: source.height,
      },
    ]
  );

  // CAM reads pixels from this map rather than from the asset blob.
  const compiled = compileJob({
    project: doc,
    profile,
    assets: new Map([[assetId, source]]),
  });

  /* The correction goes on last and the file is then checked as corrected, so
   * the bed test sees the lines that will really run rather than the ones that
   * were compiled. */
  const scan = applyScanOffset(compiled.gcode, options.scanOffsetMm);
  const plan = { ...compiled, gcode: scan.lines };

  const fileCheck = inspectGcode(plan.gcode, {
    bedWidth: profile.bedWidth,
    bedHeight: profile.bedHeight,
    maxS: profile.maxS,
  });

  return {
    plan,
    profile,
    pixels: { width: source.width, height: source.height },
    prep,
    scan: { shifted: scan.rowsShifted, skipped: scan.rowsSkipped },
    blocking: [
      ...plan.warnings.filter((w) => w.blocking).map((w) => w.message),
      ...fileCheck.findings.filter((f) => f.severity === "stop").map((f) => f.message),
    ],
    advisory: plan.warnings.filter((w) => !w.blocking).map((w) => w.message),
  };
}
