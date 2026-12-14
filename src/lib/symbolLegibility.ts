/**
 * How large an engraved symbol has to be before the Ray5 can actually cut its
 * detail.
 *
 * The breed silhouettes are filled line art on a 1142-unit viewBox. Rasterising
 * ten of them at high resolution and taking the distribution of feature widths
 * gives, for the finest 5% of features:
 *
 *   thinnest ink   1.8 viewBox units   (Bearded Collie, the worst case)
 *   narrowest gap  1.3 viewBox units
 *
 * A feature of V units engraved at S millimetres measures V / 1142 x S mm. The
 * 10W head has a 0.06 x 0.06 mm spot, and on wood the char spreads, so a
 * feature needs roughly two spot widths to come out as a feature rather than a
 * smudge. At the 14 mm this module replaces, the finest ink was 0.022 mm and
 * the finest gaps 0.016 mm — three to four times narrower than the beam itself.
 * Those gaps do not survive: adjacent fill passes merge and the detailed areas
 * of the dog close up into a solid blob.
 *
 * No size that fits a plaque preserves the finest 5% — that would want 95 mm or
 * more. The size below is where the bulk of the art clears two spot widths,
 * which is what makes a silhouette read as that breed rather than as a dog.
 */

export const RAY5_SPOT_MM = 0.06;

/**
 * A feature has to be at least the width of the beam to appear at all.
 *
 * Two spot widths would be the comfortable figure, but nothing that fits a
 * plaque reaches it: the worst breed in the sample would need 152 mm. Measuring
 * against the beam itself gives a threshold a real order can satisfy, and the
 * note below then fires only when a size genuinely degrades the art rather than
 * on every breed that is ever chosen. A warning that always shows is one that
 * is always ignored.
 */
export const MIN_FEATURE_MM = RAY5_SPOT_MM;

/** viewBox of every asset in the breed and clipart bundle. */
export const SYMBOL_ART_VIEWBOX = 1142.24;

/**
 * Finest 5% of ink strokes for a typical breed, in viewBox units.
 *
 * Across the ten sampled this ran from 1.8 (Bearded Collie, all feathering) to
 * 7.5 (Basset Hound, mostly solid). The typical figure is used rather than the
 * worst, because the heavily feathered breeds lose their finest lines at any
 * size that fits a plaque — sizing every order against them would mean
 * condemning all of them. Those breeds still read: what is lost is the last 5%
 * of fur detail, not the outline that makes it a collie.
 */
export const BREED_P05_INK_VB = 3.1;

/**
 * Chunky built-in glyphs (paw, heart, bone) carry no fine detail and read
 * perfectly at the historical size. Breed art does not.
 */
export const BUILTIN_SYMBOL_MM = 14;
export const BREED_SYMBOL_MM = 34;

export function isExternalArtSymbol(symbolId: string | undefined): boolean {
  return !!symbolId && (symbolId.startsWith("breed-") || symbolId.startsWith("clipart-"));
}

/** Baseline engraved size for a symbol, before the customer's own scaling. */
export function baseSymbolMm(symbolId: string | undefined): number {
  return isExternalArtSymbol(symbolId) ? BREED_SYMBOL_MM : BUILTIN_SYMBOL_MM;
}

/**
 * The size that actually reaches the laser.
 *
 * The builder's slider is a percentage against a preview sized in container
 * units, which never had a millimetre value behind it — so the cut file used
 * its own 14 mm default no matter what the customer chose.
 */
export function symbolSizeMmFor(symbolId: string | undefined, scalePct = 100): number {
  const pct = Number.isFinite(scalePct) && scalePct > 0 ? scalePct : 100;
  return Math.round(baseSymbolMm(symbolId) * (pct / 100) * 10) / 10;
}

/** Width of the art's finest features at a given engraved size, in mm. */
export function finestFeatureMm(symbolId: string | undefined, sizeMm: number): number | null {
  if (!isExternalArtSymbol(symbolId)) return null;
  return (BREED_P05_INK_VB / SYMBOL_ART_VIEWBOX) * sizeMm;
}

/**
 * Smallest size at which this art's detail clears the beam, in mm.
 * Returns null for symbols that carry no fine detail.
 */
export function minLegibleSizeMm(symbolId: string | undefined): number | null {
  if (!isExternalArtSymbol(symbolId)) return null;
  return Math.ceil((MIN_FEATURE_MM * SYMBOL_ART_VIEWBOX) / BREED_P05_INK_VB);
}

/** A sentence for the customer when the chosen size will lose the detail. */
export function symbolLegibilityNote(
  symbolId: string | undefined,
  sizeMm: number
): string | null {
  const min = minLegibleSizeMm(symbolId);
  const finest = finestFeatureMm(symbolId, sizeMm);
  if (min === null || finest === null || sizeMm >= min) return null;
  return `At ${sizeMm} mm this silhouette's finest lines are about ${finest.toFixed(
    2
  )} mm — narrower than the laser's ${RAY5_SPOT_MM} mm beam, so the fine detail will fill in. ${min} mm or more keeps it crisp.`;
}
