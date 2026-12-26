/**
 * A strap, such as the leather cuff, is far too low to stack a symbol, a name
 * and dates on. They go side by side instead, in the preview and in the file.
 */
export function isStrap(widthMm: number, heightMm: number): boolean {
  return widthMm / Math.max(heightMm, 1) >= 5;
}

export interface StrapWanted {
  widthMm: number;
  heightMm: number;
  /** Sizes as chosen, mm. 0 for something that is not there. */
  symbolMm: number;
  nameMm: number;
  subMm: number;
  /** Length of each line, in em at its own size. */
  nameEm: number;
  subEm: number;
}

export interface StrapSizes {
  symbolMm: number;
  nameMm: number;
  subMm: number;
  gapMm: number;
}

/** The sizes that fit the strap's height and leave its ends clear for the stud. */
export function strapRow(w: StrapWanted): StrapSizes {
  const cap = (mm: number, share: number) => Math.min(mm, w.heightMm * share);
  const symbolMm = cap(w.symbolMm, 0.6);
  const nameMm = cap(w.nameMm, 0.62);
  const subMm = cap(w.subMm, 0.32);
  const gapMm = w.heightMm * 0.25;
  const parts = [symbolMm, nameMm * w.nameEm, subMm * w.subEm].filter((mm) => mm > 0);
  const length = parts.reduce((sum, mm) => sum + mm, 0) + gapMm * Math.max(0, parts.length - 1);
  const k = Math.min(1, (w.widthMm * 0.8) / Math.max(length, 1));
  return { symbolMm: symbolMm * k, nameMm: nameMm * k, subMm: subMm * k, gapMm: gapMm * k };
}
