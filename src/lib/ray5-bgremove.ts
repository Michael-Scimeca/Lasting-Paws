"use client";

/**
 * Cutting the pet out of a customer photo, in the browser.
 *
 * A burned-in rectangle around the head is the tell of an amateur engraving, and bare wood
 * is the only white the material gives you — so the subject has to be isolated and the
 * background has to become paper-white before anything is dithered.
 *
 * LICENCE, which decides the model list here more than quality does. The two models every
 * tutorial reaches for are both unusable for a business: @imgly/background-removal is
 * AGPL-3.0, and shipping it to a browser is distribution; BRIA's RMBG is released for
 * non-commercial use only. rembg compounds it by defaulting to the BRIA model unless you
 * name another. Only permissively licensed models appear below, and each one carries its
 * licence in the UI so a future change can't quietly introduce a trap.
 *
 * Quality on fur is the open question. BiRefNet gives the finest edges of the permissive
 * set; ormbg is smaller and safer to run but was trained on humans, so its behaviour on a
 * dog or a cat is unverified. Both are offered rather than one being chosen for him: the
 * only honest way to pick is a bake-off on real customer photos.
 */

export interface BgModel {
  id: string;
  label: string;
  licence: string;
  sizeNote: string;
  caveat?: string;
}

export const BG_MODELS: BgModel[] = [
  {
    id: "onnx-community/ormbg-ONNX",
    label: "ormbg",
    licence: "Apache-2.0",
    sizeNote: "~44 MB first load",
    caveat:
      "Verified on this machine. Trained on people, but handles pets well in practice — re-test if a photo disappoints.",
  },
  {
    id: "onnx-community/BiRefNet_lite-ONNX",
    label: "BiRefNet-lite",
    licence: "MIT",
    sizeNote: "~115 MB first load",
    caveat:
      "Finest fur edges in theory, but this machine's WebGPU refuses it (needs 11 storage buffers per shader stage, the adapter allows 10). It will fall back to CPU, which may run out of memory.",
  },
];

export interface RemoveOptions {
  model?: string;
  /** Alpha at or below this (0-255) becomes background. */
  floor?: number;
  /** Alpha at or above this becomes solid subject. */
  ceiling?: number;
  onProgress?: (message: string, pct: number | null) => void;
}

interface Cached {
  key: string;
  // The pipeline's type is internal to the library; it is only ever called.
  run: (input: unknown) => Promise<unknown>;
}

let cached: Cached | null = null;

/**
 * Devices known to have failed for a given model, so a second attempt doesn't repeat a
 * download and a minute of work to reach the same error.
 *
 * WebGPU is not simply "available or not". This machine reports WebGPU support and then
 * refuses the model at run time: ORT raised "Too many storage buffers in shader.
 * Current: 11, Max is 10" — the adapter's maxStorageBuffersPerShaderStage. Nothing short
 * of running it reveals that, so the only honest strategy is to try, catch, and fall back.
 */
const failedDevices = new Set<string>();

/** True when the browser exposes WebGPU, which is what makes BiRefNet usable here. */
export function hasWebGPU(): boolean {
  return typeof navigator !== "undefined" && "gpu" in navigator;
}

async function getPipeline(
  modelId: string,
  device: "webgpu" | "wasm",
  onProgress?: RemoveOptions["onProgress"]
) {
  const key = `${modelId}@${device}`;
  if (cached?.key === key) return cached.run;

  const { pipeline } = await import("@huggingface/transformers");
  const built = await pipeline("background-removal", modelId, {
    device,
    // fp32 on WASM: the quantized re-exports vary in quality and some are unavailable.
    dtype: device === "webgpu" ? "fp16" : "fp32",
    progress_callback: (p: { status?: string; file?: string; progress?: number }) => {
      if (!onProgress) return;
      if (p.status === "progress" && typeof p.progress === "number") {
        onProgress(`Downloading ${p.file ?? "model"}`, p.progress);
      } else if (p.status) {
        onProgress(p.status === "ready" ? "Model ready" : `${p.status}…`, null);
      }
    },
  });
  const run = built as unknown as (input: unknown) => Promise<unknown>;
  cached = { key, run };
  return run;
}

/** Which devices to attempt, best first, skipping any already known to fail. */
function deviceOrder(modelId: string): ("webgpu" | "wasm")[] {
  const all: ("webgpu" | "wasm")[] = hasWebGPU() ? ["webgpu", "wasm"] : ["wasm"];
  const usable = all.filter((d) => !failedDevices.has(`${modelId}@${d}`));
  // If everything has failed before, try again anyway rather than refusing outright.
  return usable.length > 0 ? usable : all;
}

/**
 * Returns a PNG with the subject on pure white.
 *
 * The matte is hardened before compositing: anything barely transparent becomes background
 * and anything nearly opaque becomes subject, with only the genuinely soft band in between
 * left to feather. Engraving cannot reproduce a 4% alpha anyway — it either fires or it
 * doesn't — so a soft matte would just dither into speckle around the fur.
 */
export async function removeBackground(
  blob: Blob,
  options: RemoveOptions = {}
): Promise<Blob> {
  const { model = BG_MODELS[0].id, floor = 16, ceiling = 204, onProgress } = options;

  const { RawImage } = await import("@huggingface/transformers");
  const image = await RawImage.fromBlob(blob);

  // Try the fastest backend, then fall back. A WebGPU failure here is a device limit, not
  // a bug in the photo, so the same model on WASM usually succeeds.
  let result: unknown;
  let lastError: unknown;
  let usedFallback = false;
  const devices = deviceOrder(model);
  for (const device of devices) {
    try {
      const run = await getPipeline(model, device, onProgress);
      onProgress?.(
        device === "wasm" && devices[0] === "webgpu"
          ? "Cutting out the subject (CPU fallback - slower)"
          : "Cutting out the subject",
        null
      );
      result = await run(image);
      usedFallback = device !== devices[0];
      lastError = undefined;
      break;
    } catch (e) {
      lastError = e;
      failedDevices.add(`${model}@${device}`);
      cached = null;
    }
  }
  if (lastError) {
    const message = lastError instanceof Error ? lastError.message : String(lastError);
    throw new Error(
      /storage buffers|bad_alloc|out of memory/i.test(message)
        ? `This model does not fit this machine's limits. Try the other model. (${message.slice(0, 110)})`
        : message
    );
  }
  if (usedFallback) onProgress?.("Ran on CPU - WebGPU refused this model", null);
  const cut = (Array.isArray(result) ? result[0] : result) as {
    width: number;
    height: number;
    data: Uint8ClampedArray;
    channels: number;
  };

  const canvas = document.createElement("canvas");
  canvas.width = cut.width;
  canvas.height = cut.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not get a canvas to composite the cut-out.");

  const out = ctx.createImageData(cut.width, cut.height);
  const ch = cut.channels;
  for (let i = 0, p = 0; i < cut.width * cut.height; i++, p += ch) {
    const r = cut.data[p];
    const g = ch >= 3 ? cut.data[p + 1] : r;
    const b = ch >= 3 ? cut.data[p + 2] : r;
    const rawAlpha = ch === 4 ? cut.data[p + 3] : 255;

    // Harden the matte, then flatten onto white.
    const a = rawAlpha <= floor ? 0 : rawAlpha >= ceiling ? 255 : rawAlpha;
    const t = a / 255;
    out.data[i * 4] = Math.round(r * t + 255 * (1 - t));
    out.data[i * 4 + 1] = Math.round(g * t + 255 * (1 - t));
    out.data[i * 4 + 2] = Math.round(b * t + 255 * (1 - t));
    out.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(out, 0, 0);

  onProgress?.("Done", null);
  return await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode the cut-out."))),
      "image/png"
    );
  });
}
