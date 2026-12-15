/**
 * What has to happen to a photograph before it is dithered.
 *
 * libopenlaser's image settings already carry gamma, brightness, contrast and the
 * error-diffusion kernels, and those are the right knobs once the picture is in
 * range. They cannot fix a picture that is not: a phone photo of a dog is usually
 * flat, with its darkest pixel nowhere near black, and dithering that directly
 * spends the whole tonal range of the wood on the middle third of the image.
 *
 * Two steps fix it, and both have to run BEFORE the dither, not after. Sharpening
 * a dithered image sharpens the dither pattern. Stretching the levels of a
 * dithered image does nothing at all, because by then every pixel is 0 or 255.
 *
 * Everything here works on 8-bit RGBA in place and is deliberately plain: it runs
 * on a full-resolution photo in a browser, so the separable box blur below is
 * three passes of integer adds rather than a gaussian kernel.
 */

export interface LevelsOptions {
  /**
   * Fraction of pixels allowed to clip at each end, 0-0.1. The darkest and
   * lightest 0.5% of a photograph are almost always noise, specular glints or
   * dust, and letting them define the range is what leaves the real subject
   * occupying the middle of it.
   */
  clipPercent: number;
  /**
   * Tones at or above this, after the stretch, are forced to pure white so they
   * fire at zero power. On bare wood the alternative is a faint all-over
   * stipple in what should be blank grain: technically a highlight, in practice
   * a dirty background.
   */
  whiteClip: number;
}

export interface UnsharpOptions {
  /** Blur radius in pixels at the output resolution. 1-2 suits engraving. */
  radiusPx: number;
  /** 0 = off, 1 = full. Above about 1.2 the halos become visible as burn lines. */
  amount: number;
  /**
   * Minimum local difference, 0-255, before a pixel is sharpened at all. This is
   * what stops sharpening from amplifying sensor noise in flat fur and sky.
   */
  thresholdLevels: number;
}

export const DEFAULT_LEVELS: LevelsOptions = { clipPercent: 0.005, whiteClip: 247 };
export const DEFAULT_UNSHARP: UnsharpOptions = {
  radiusPx: 1.5,
  amount: 0.6,
  thresholdLevels: 4,
};

/** ITU-R BT.601 luma, which is what every dither in this chain reads. */
export function toGrayscale(rgba: Uint8ClampedArray): void {
  for (let i = 0; i < rgba.length; i += 4) {
    const y = (rgba[i] * 299 + rgba[i + 1] * 587 + rgba[i + 2] * 114) / 1000;
    rgba[i] = rgba[i + 1] = rgba[i + 2] = y;
  }
}

/**
 * Stretches the tonal range so the darkest kept pixel is black and the lightest
 * is white, then forces near-white to white.
 *
 * Returns the black and white points it chose, which are worth showing: a photo
 * whose points come back at 0 and 255 had nothing to gain here, and one whose
 * points are close together was very flat and may look harsh afterwards.
 */
export function autoLevels(
  rgba: Uint8ClampedArray,
  options: LevelsOptions = DEFAULT_LEVELS
): { black: number; white: number } {
  const hist = new Uint32Array(256);
  const pixels = rgba.length / 4;
  for (let i = 0; i < rgba.length; i += 4) hist[rgba[i]] += 1;

  const drop = Math.floor(pixels * Math.min(0.1, Math.max(0, options.clipPercent)));
  let black = 0;
  let seen = 0;
  for (let v = 0; v < 256; v += 1) {
    seen += hist[v];
    if (seen > drop) {
      black = v;
      break;
    }
  }
  let white = 255;
  seen = 0;
  for (let v = 255; v >= 0; v -= 1) {
    seen += hist[v];
    if (seen > drop) {
      white = v;
      break;
    }
  }
  // A flat or single-tone image would divide by zero; leave it alone instead.
  if (white - black < 8) return { black, white };

  const scale = 255 / (white - black);
  const lut = new Uint8ClampedArray(256);
  for (let v = 0; v < 256; v += 1) {
    const stretched = (v - black) * scale;
    lut[v] = stretched >= options.whiteClip ? 255 : Math.max(0, Math.min(255, stretched));
  }
  for (let i = 0; i < rgba.length; i += 4) {
    const v = lut[rgba[i]];
    rgba[i] = rgba[i + 1] = rgba[i + 2] = v;
  }
  return { black, white };
}

/** One pass of a separable box blur over the red channel, into `out`. */
function boxBlurGray(
  src: Uint8ClampedArray,
  out: Uint8ClampedArray,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.max(1, Math.round(radius));
  const span = r * 2 + 1;
  const tmp = new Uint16Array(w * h);

  for (let y = 0; y < h; y += 1) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x += 1) sum += src[(row + Math.min(w - 1, Math.max(0, x))) * 4];
    for (let x = 0; x < w; x += 1) {
      tmp[row + x] = sum / span;
      const outX = Math.min(w - 1, Math.max(0, x - r));
      const inX = Math.min(w - 1, Math.max(0, x + r + 1));
      sum += src[(row + inX) * 4] - src[(row + outX) * 4];
    }
  }
  for (let x = 0; x < w; x += 1) {
    let sum = 0;
    for (let y = -r; y <= r; y += 1) sum += tmp[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y += 1) {
      out[(y * w + x) * 4] = sum / span;
      const outY = Math.min(h - 1, Math.max(0, y - r));
      const inY = Math.min(h - 1, Math.max(0, y + r + 1));
      sum += tmp[inY * w + x] - tmp[outY * w + x];
    }
  }
}

/**
 * Local contrast, applied as the difference between the image and a blurred copy.
 *
 * Engraved wood has no tonal subtlety to spare: at a 0.1 mm line interval a dog's
 * whiskers and the edge of an iris are a pixel or two wide, and the dither will
 * throw them away unless they are already emphatic. Sharpening before the dither
 * is what keeps them.
 */
export function unsharpMask(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  options: UnsharpOptions = DEFAULT_UNSHARP
): void {
  if (options.amount <= 0 || w < 3 || h < 3) return;
  const blurred = new Uint8ClampedArray(rgba.length);
  boxBlurGray(rgba, blurred, w, h, options.radiusPx);
  const threshold = Math.max(0, options.thresholdLevels);
  for (let i = 0; i < rgba.length; i += 4) {
    const diff = rgba[i] - blurred[i];
    if (Math.abs(diff) < threshold) continue;
    const v = Math.max(0, Math.min(255, rgba[i] + diff * options.amount));
    rgba[i] = rgba[i + 1] = rgba[i + 2] = v;
  }
}

export interface PrepOptions {
  levels: LevelsOptions | null;
  unsharp: UnsharpOptions | null;
}

export interface PrepReport {
  /** False when the levels pass was switched off, so the points below mean nothing. */
  levelsApplied: boolean;
  black: number;
  white: number;
  /** True when the levels pass ran and found nothing worth stretching. */
  alreadyFullRange: boolean;
}

/**
 * The whole pre-dither pass, in the only order that works: grey, then stretch,
 * then sharpen. Sharpening before the stretch would have its halos stretched too.
 */
export function preparePhotoPixels(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  options: PrepOptions
): PrepReport {
  toGrayscale(rgba);
  let black = 0;
  let white = 255;
  if (options.levels) {
    const pts = autoLevels(rgba, options.levels);
    black = pts.black;
    white = pts.white;
  }
  if (options.unsharp) unsharpMask(rgba, w, h, options.unsharp);
  return {
    levelsApplied: options.levels != null,
    black,
    white,
    alreadyFullRange: options.levels != null && black === 0 && white === 255,
  };
}
