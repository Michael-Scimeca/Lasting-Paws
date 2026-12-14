/**
 * Physical dimensions & shape metadata shared by the catalog, EngravingPreview,
 * and ModularFrameBuilder so every product knows its exact true-to-life shape
 * (portrait, landscape, square, round, or wide strip) and inch/mm dimensions.
 */

export type ProductOrientationShape =
  | "portrait"
  | "landscape"
  | "square"
  | "round"
  | "wide";

export interface ProductSizeSpec {
  /** Horizontal display width in inches */
  widthIn: number;
  /** Vertical display height in inches */
  heightIn: number;
  /** Optional physical depth/thickness in inches (e.g. box or deep shadow box) */
  depthIn?: number;
  shape: ProductOrientationShape;
  /** Default clay disc diameter in inches if this piece holds a clay paw print */
  clayDiscIn?: number;
}

export interface PhysicalDimensions {
  widthIn: number;
  heightIn: number;
  depthIn?: number;
  widthMm: number;
  heightMm: number;
  /** Largest sibling variant width/height in mm so the overhead camera & scale props stay completely still when switching sizes */
  maxWidthMm: number;
  maxHeightMm: number;
  shape: ProductOrientationShape;
  isRound: boolean;
  diameterIn?: number;
  diameterMm?: number;
  clayDiscIn?: number;
  clayDiscMm?: number;
  /** Formatted imperial size, e.g. `8″ × 10″` or `3″ Ø` */
  imperialLabel: string;
  /** Formatted metric size, e.g. `203 × 254 mm` or `76 mm Ø` */
  metricLabel: string;
  /** Human shape badge, e.g. `Portrait`, `Landscape`, `Square`, `Round`, `Wide` */
  shapeLabel: string;
  /**
   * Relative scale (0.78 .. 1.0) compared against the largest variant of the
   * same product so switching e.g. 4×4″ → 5×5″ or 5×7″ → 8×10″ visibly resizes
   * the piece on screen.
   */
  variantScale: number;
  variantLabel?: string;
}

const IN_TO_MM = 25.4;

function fmtIn(n: number): string {
  const r = Math.round(n * 100) / 100;
  return `${r}″`;
}

export function inferOrientationShape(
  widthIn: number,
  heightIn: number,
  isRound = false
): ProductOrientationShape {
  if (isRound) return "round";
  const ratio = widthIn / Math.max(heightIn, 0.1);
  if (ratio >= 1.65) return "wide";
  if (Math.abs(ratio - 1) <= 0.08) return "square";
  return ratio > 1 ? "landscape" : "portrait";
}

export function shapeToLabel(shape: ProductOrientationShape): string {
  switch (shape) {
    case "portrait":
      return "Portrait";
    case "landscape":
      return "Landscape";
    case "square":
      return "Square";
    case "round":
      return "Round";
    case "wide":
      return "Wide";
  }
}

/**
 * Authoritative default physical dimensions for every product in the 41-item
 * catalog, preserving true portrait / square / landscape / wide / round shapes.
 */
export const PRODUCT_SIZE_DEFAULTS: Record<string, ProductSizeSpec> = {
  // Flagship + 8 Core Keepsakes
  "the-keepsake-case": { widthIn: 8, heightIn: 10, depthIn: 1.75, shape: "portrait", clayDiscIn: 3.75 },
  "fur-keepsake-box": { widthIn: 4, heightIn: 4, depthIn: 3, shape: "square" },
  "collar-holder-board": { widthIn: 6, heightIn: 8, depthIn: 0.5, shape: "portrait" },
  "paw-print-frame": { widthIn: 7, heightIn: 7, depthIn: 1.5, shape: "square", clayDiscIn: 4 },
  "live-edge-plaque": { widthIn: 6, heightIn: 8, depthIn: 0.75, shape: "portrait" },
  "memorial-ornament": { widthIn: 3, heightIn: 3, depthIn: 0.2, shape: "round" },
  "collar-tag-keychain": { widthIn: 1.25, heightIn: 1.25, depthIn: 0.06, shape: "round" },
  "slate-wall-plaque": { widthIn: 5, heightIn: 7, depthIn: 0.38, shape: "portrait" },
  "urn-box-plate": { widthIn: 3.5, heightIn: 1.5, depthIn: 0.06, shape: "wide" },

  // 32 Studio Keepsakes
  "fur-vial-stand": { widthIn: 5.5, heightIn: 4, depthIn: 1.75, shape: "landscape" },
  "photo-collar-frame": { widthIn: 10, heightIn: 8, depthIn: 1.25, shape: "landscape" },
  "nose-print-disc": { widthIn: 3.5, heightIn: 3.5, depthIn: 0.25, shape: "round" },
  "paw-fur-window": { widthIn: 6, heightIn: 6, depthIn: 0.65, shape: "square" },
  "leather-keychain": { widthIn: 2.75, heightIn: 1.25, depthIn: 0.13, shape: "wide" },
  "cat-whisker-box": { widthIn: 5.5, heightIn: 2.5, depthIn: 1.5, shape: "wide" },
  "desktop-photo-paw-easel": { widthIn: 7, heightIn: 5, depthIn: 0.5, shape: "landscape" },
  "slate-portrait-plaque": { widthIn: 7, heightIn: 9, depthIn: 0.38, shape: "portrait" },
  "silhouette-wall-sign": { widthIn: 10, heightIn: 8, depthIn: 0.5, shape: "landscape" },
  "portrait-magnet-tile": { widthIn: 2.5, heightIn: 2.5, depthIn: 0.25, shape: "square" },
  "tea-light-holder": { widthIn: 3.5, heightIn: 3.5, depthIn: 3.5, shape: "square" },
  "bookmark-token-set": { widthIn: 2, heightIn: 6, depthIn: 0.1, shape: "portrait" },
  "wind-chime-sail": { widthIn: 2.5, heightIn: 4.5, depthIn: 0.2, shape: "portrait" },
  "slate-garden-stake": { widthIn: 6, heightIn: 4, depthIn: 0.38, shape: "landscape" },
  "hardwood-photo-album": { widthIn: 9, heightIn: 7, depthIn: 1.25, shape: "landscape" },
  "slate-coaster-set": { widthIn: 4, heightIn: 4, depthIn: 0.25, shape: "square" },
  "photo-memory-cube": { widthIn: 4.5, heightIn: 4.5, depthIn: 4.5, shape: "square" },
  "window-suncatcher": { widthIn: 5, heightIn: 5, depthIn: 0.25, shape: "round" },
  "leather-memorial-cuff": { widthIn: 7.5, heightIn: 1, depthIn: 0.12, shape: "wide" },
  "large-memory-chest": { widthIn: 9, heightIn: 6, depthIn: 4, shape: "landscape" },
  "plant-pot-marker": { widthIn: 2.5, heightIn: 6, depthIn: 0.13, shape: "portrait" },
  "actual-ink-paw-tag": { widthIn: 2.25, heightIn: 3.75, depthIn: 0.19, shape: "portrait" },
  "collar-tag-valet-tray": { widthIn: 8, heightIn: 5.5, depthIn: 0.75, shape: "landscape" },
  "clinic-remembrance-plaque": { widthIn: 12, heightIn: 14, depthIn: 0.75, shape: "portrait" },
  "breed-silhouette-fur-window": { widthIn: 7, heightIn: 5.5, depthIn: 0.65, shape: "landscape" },
  "hinged-glass-memorial-cabinet": { widthIn: 9, heightIn: 11, depthIn: 2.5, shape: "portrait", clayDiscIn: 3.75 },
  "two-tier-memory-shelf": { widthIn: 12, heightIn: 12, depthIn: 4, shape: "square", clayDiscIn: 3.75 },
  "slotted-collar-vial-frame": { widthIn: 11, heightIn: 9, depthIn: 1.5, shape: "landscape" },
  "twin-paw-dual-photo-frame": { widthIn: 11, heightIn: 9, depthIn: 1.5, shape: "landscape", clayDiscIn: 3.5 },
  "scrabble-tile-shadow-box": { widthIn: 9, heightIn: 9, depthIn: 2, shape: "square" },
  "laser-cut-keepsake-shadow-box": { widthIn: 9, heightIn: 9, depthIn: 2, shape: "square" },
  "scallop-photo-clay-collar-frame": { widthIn: 10, heightIn: 8, depthIn: 1.75, shape: "landscape", clayDiscIn: 3.75 },
};

/** Extract clay disc diameter in inches from `pawMeasurement` like `3.75 inch` or `95 mm`. */
export function parseClayDiscInches(text?: string): number | null {
  if (!text) return null;
  const mmMatch = text.match(/(\d+(?:\.\d+)?)\s*mm\b/i);
  if (mmMatch) {
    const mm = Number.parseFloat(mmMatch[1]);
    if (Number.isFinite(mm) && mm >= 25 && mm <= 200) {
      return Math.round((mm / IN_TO_MM) * 100) / 100;
    }
  }
  const inMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:″|"|in(?:ch(?:es)?)?)/i);
  if (inMatch) {
    const inches = Number.parseFloat(inMatch[1]);
    if (Number.isFinite(inches) && inches >= 1.5 && inches <= 7.5) {
      return Math.round(inches * 100) / 100;
    }
  }
  return null;
}

export function resolveProductDimensions({
  productSlug,
  variantSize,
  allVariantSizes,
  variantLabel,
  defaultSize,
  isRoundShape = false,
  pawMeasurement,
}: {
  productSlug?: string;
  variantSize?: ProductSizeSpec;
  allVariantSizes?: (ProductSizeSpec | undefined)[];
  variantLabel?: string;
  defaultSize?: ProductSizeSpec;
  isRoundShape?: boolean;
  pawMeasurement?: string;
}): PhysicalDimensions {
  const fallback =
    defaultSize ??
    (productSlug ? PRODUCT_SIZE_DEFAULTS[productSlug] : undefined) ?? {
      widthIn: 10,
      heightIn: 8,
      shape: isRoundShape ? "round" : "landscape",
    };

  const spec = variantSize ?? fallback;
  const hasExplicitSpec = Boolean(variantSize || defaultSize || (productSlug && PRODUCT_SIZE_DEFAULTS[productSlug]));
  const isRound = hasExplicitSpec ? spec.shape === "round" : spec.shape === "round" || isRoundShape;
  const shape = inferOrientationShape(spec.widthIn, spec.heightIn, isRound);

  // Relative visual scaling across variants of the same product so switching
  // 4×4″ → 5×5″, 5×7″ → 8×10″, or 8×10″ → 10×12″ visibly resizes the piece!
  let variantScale = 1;
  const validSizes = (allVariantSizes ?? []).filter((s): s is ProductSizeSpec => Boolean(s));
  if (validSizes.length > 1) {
    const areas = validSizes.map((s) => Math.sqrt(s.widthIn * s.heightIn));
    const maxDiag = Math.max(...areas);
    const minDiag = Math.min(...areas);
    const curDiag = Math.sqrt(spec.widthIn * spec.heightIn);
    if (maxDiag > minDiag && maxDiag > 0) {
      const t = (curDiag - minDiag) / (maxDiag - minDiag);
      variantScale = 0.8 + t * 0.2;
    }
  }

  const widthMm = Math.round(spec.widthIn * IN_TO_MM);
  const heightMm = Math.round(spec.heightIn * IN_TO_MM);

  const maxWidthIn =
    validSizes.length > 0 ? Math.max(spec.widthIn, ...validSizes.map((s) => s.widthIn)) : spec.widthIn;
  const maxHeightIn =
    validSizes.length > 0 ? Math.max(spec.heightIn, ...validSizes.map((s) => s.heightIn)) : spec.heightIn;
  const maxWidthMm = Math.round(maxWidthIn * IN_TO_MM);
  const maxHeightMm = Math.round(maxHeightIn * IN_TO_MM);

  const parsedUserClay = parseClayDiscInches(pawMeasurement);
  const clayDiscIn = parsedUserClay ?? spec.clayDiscIn ?? fallback.clayDiscIn;
  const clayDiscMm = clayDiscIn ? Math.round(clayDiscIn * IN_TO_MM) : undefined;

  const imperialLabel = isRound
    ? `${fmtIn(spec.widthIn)} Ø`
    : `${fmtIn(spec.widthIn)} × ${fmtIn(spec.heightIn)}`;
  const metricLabel = isRound
    ? `${widthMm} mm Ø`
    : `${widthMm} × ${heightMm} mm`;

  return {
    widthIn: spec.widthIn,
    heightIn: spec.heightIn,
    depthIn: spec.depthIn,
    widthMm,
    heightMm,
    maxWidthMm,
    maxHeightMm,
    shape,
    isRound,
    diameterIn: isRound ? spec.widthIn : undefined,
    diameterMm: isRound ? widthMm : undefined,
    clayDiscIn,
    clayDiscMm,
    imperialLabel,
    metricLabel,
    shapeLabel: shapeToLabel(shape),
    variantScale,
    variantLabel,
  };
}

export interface StageBoxPct {
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
}

export interface StageScaleLayout {
  totalWidthMm: number;
  totalHeightMm: number;
  /** Aspect ratio (totalW / totalH) for the outer millimeter-accurate scene wrapper */
  aspectRatio: number;
  piece: StageBoxPct;
  pen: StageBoxPct;
  card: StageBoxPct;
}

export const REAL_PEN_MM = { width: 13.78, height: 140 };
export const REAL_CARD_MM = { width: 85.6, height: 53.98 };

/**
 * Computes exact percentage positions inside a single millimeter-proportional
 * tripod-camera viewport locked to the product's largest variant (`maxWidthMm × maxHeightMm`).
 *
 * Because the viewport dimensions never change between size variants of a product:
 *  - The ballpoint pen (13.78 × 140 mm) stays 100% still at the exact same pixel size.
 *  - The credit card (85.6 × 53.98 mm) stays 100% still at the exact same pixel size.
 *  - Only the keepsake piece smoothly grows or shrinks in honest real-world millimetres!
 */
export function computeStageScaleLayout(
  pieceWidthMm: number,
  pieceHeightMm: number,
  showScaleProps: boolean,
  maxWidthMm?: number,
  maxHeightMm?: number,
  topOverhangMm = 0,
  bottomOverhangMm = 0
): StageScaleLayout {
  const w = Math.max(10, pieceWidthMm);
  const h = Math.max(10, pieceHeightMm);
  const refW = Math.max(w, maxWidthMm ?? w);
  const refH = Math.max(h, maxHeightMm ?? h);
  const topOverhang = Math.max(0, topOverhangMm);
  const bottomOverhang = Math.max(0, bottomOverhangMm);

  if (!showScaleProps) {
    const totalH = refH + topOverhang + bottomOverhang;
    const pieceY = topOverhang + (refH - h) / 2;
    return {
      totalWidthMm: refW,
      totalHeightMm: totalH,
      aspectRatio: refW / totalH,
      piece: {
        leftPct: ((refW - w) / 2 / refW) * 100,
        topPct: (pieceY / totalH) * 100,
        widthPct: (w / refW) * 100,
        heightPct: (h / totalH) * 100,
      },
      pen: { leftPct: 0, topPct: 0, widthPct: 0, heightPct: 0 },
      card: { leftPct: 0, topPct: 0, widthPct: 0, heightPct: 0 },
    };
  }

  const gapX = Math.max(12, Math.min(20, Math.round(refW * 0.08)));
  const stackGapY = Math.max(24, Math.min(34, Math.round(refH * 0.1)));

  // Both real-scale props sit cleanly on the LEFT side (5.5″ pen stacked above 3.37″ card)
  // so nothing ever sits beneath the keepsake or obstructs hanging collars/hardware.
  const leftColW = REAL_CARD_MM.width;
  const sideWing = leftColW + gapX;

  const leftStackH = REAL_PEN_MM.height + stackGapY + REAL_CARD_MM.height;
  const baseRowH = Math.max(refH, leftStackH);
  const refPieceY = (baseRowH - refH) / 2;
  const extraTop = Math.max(0, topOverhang - refPieceY);
  const extraBottom = Math.max(0, bottomOverhang - refPieceY);

  // Mirror the left wing on the right so the keepsake is ALWAYS dead-center horizontally!
  const totalW = sideWing * 2 + refW;
  const totalH = baseRowH + extraTop + extraBottom;

  const pieceX = (totalW - w) / 2;
  const pieceY = extraTop + (baseRowH - h) / 2;

  const stackTop = (totalH - leftStackH) / 2;
  const penX = (leftColW - REAL_PEN_MM.width) / 2;
  const penY = stackTop;

  const cardX = 0;
  const cardY = stackTop + REAL_PEN_MM.height + stackGapY;

  return {
    totalWidthMm: totalW,
    totalHeightMm: totalH,
    aspectRatio: totalW / totalH,
    piece: {
      leftPct: (pieceX / totalW) * 100,
      topPct: (pieceY / totalH) * 100,
      widthPct: (w / totalW) * 100,
      heightPct: (h / totalH) * 100,
    },
    pen: {
      leftPct: (penX / totalW) * 100,
      topPct: (penY / totalH) * 100,
      widthPct: (REAL_PEN_MM.width / totalW) * 100,
      heightPct: (REAL_PEN_MM.height / totalH) * 100,
    },
    card: {
      leftPct: (cardX / totalW) * 100,
      topPct: (cardY / totalH) * 100,
      widthPct: (REAL_CARD_MM.width / totalW) * 100,
      heightPct: (REAL_CARD_MM.height / totalH) * 100,
    },
  };
}

/* ===========================================================================
   TRUE-SCALE INSERT SPECS
   ---------------------------------------------------------------------------
   Every one of these is a real object that exists on a shelf in Schaumburg.
   None of them changes when the customer picks a bigger frame — a 2 oz fur
   vial is the same vial in an 8×10 and a 10×12. Only the frame grows, and the
   extra maple shows as margin around an unchanged cluster.

   Sizes are OUTSIDE dimensions in inches unless noted.
   =========================================================================== */

export interface InsertSpec {
  /** Outside width in inches */
  widthIn: number;
  /** Outside height in inches */
  heightIn: number;
}

export const INSERT_SPECS = {
  /** Corked glass fur vial (art PNG aspect 273:760) */
  furVial: { widthIn: 0.87, heightIn: 2.42 },
  /** Twine-tied laser-cut fur shadow box (art PNG aspect 415:680) */
  furTwineBox: { widthIn: 1.45, heightIn: 2.38 },
  /** Square hardwood photo frame: 2.1" aperture + 0.25" moulding per side */
  photoFrame: { widthIn: 2.6, heightIn: 2.6 },
  /** Oval photo frame (art aspect 487:640), same 2.6" tall stock */
  photoFrameOval: { widthIn: 1.98, heightIn: 2.6 },
  /** Arched photo frame (art aspect 452:640), same 2.6" tall stock */
  photoFrameArch: { widthIn: 1.84, heightIn: 2.6 },
  /** Collar strap as it hangs across the slotted rail */
  collarStrap: { widthIn: 7.0, heightIn: 0.68 },
  /** Ink-paw engraving disc when clay is not used */
  inkPawDisc: { widthIn: 3.2, heightIn: 3.2 },
} as const satisfies Record<string, InsertSpec>;

/** Routed lip around the clay recess, per side, in inches. */
export const CLAY_RECESS_LIP_IN = 0.07;

/** Rabbet/safe margin from the inside edge of the moulding, in inches. */
export const INTERIOR_PADDING_IN = 0.25;

/** Minimum breathing room between two inserts in the top row, in inches. */
/**
 * Clear space between two inserts.
 *
 * Widened from 0.2" so the wall between the recesses they sit in clears
 * MIN_WALL_MM with room to spare. The old figure left about 6 mm at best,
 * which is the minimum itself — no margin for the drag or for rounding.
 */
export const INSERT_MIN_GAP_IN = 0.3;

/** Default clay disc when a product carries no explicit spec. */
export const DEFAULT_CLAY_DISC_IN = 3.75;

export interface InteriorFit {
  /** Usable opening inside the moulding, in inches */
  openingWidthIn: number;
  openingHeightIn: number;
  /** Width the widest row of inserts needs at true scale, in inches */
  requiredWidthIn: number;
  /** Height the rows need once stacked, in inches */
  requiredHeightIn: number;
  /** How many rows the inserts had to be packed into: 2 means the row wrapped */
  rowCount: number;
  /** Positive when the contents are wider than the opening */
  overflowIn: number;
  /** 1 when everything fits at true scale; < 1 when the row had to be compressed */
  fitScale: number;
  fits: boolean;
  /** Free margin left and right of the cluster at true scale, in inches */
  slackIn: number;
}

/**
 * Works out whether the chosen inserts physically fit the chosen frame.
 *
 * This is the honest answer the old percentage-based layout was hiding: it
 * silently shrank the contents until they fit, which is why an 8×10 and a
 * 10×12 looked identical apart from the border. Now the contents stay put and
 * we report the truth instead.
 */
export function computeInteriorFit({
  frameWidthIn,
  frameHeightIn,
  mouldingIn = 0,
  showClay,
  showVial,
  showPhoto,
  clayDiscIn = DEFAULT_CLAY_DISC_IN,
  vialVariant = "vial",
  photoVariant = "square",
  openingOverrideIn,
}: {
  frameWidthIn: number;
  frameHeightIn: number;
  mouldingIn?: number;
  showClay: boolean;
  showVial: boolean;
  showPhoto: boolean;
  clayDiscIn?: number;
  vialVariant?: "vial" | "twineBox";
  photoVariant?: "square" | "oval" | "arch";
  /**
   * The opening as the preview actually draws it.
   *
   * The constants below describe a 1" edge, the preview draws about 0.78",
   * and the cut file reserves 12-20 mm depending on the size — three ideas of
   * the same edge. The drawn one wins when it is available: it is what wraps
   * the inserts and what the overflow check measures, so anything else makes
   * this function disagree with the picture on screen, and it is the most
   * conservative of the three on every size we sell, so it never promises
   * room the cut file will not allow.
   */
  openingOverrideIn?: { widthIn: number; heightIn: number };
}): InteriorFit {
  const openingWidthIn = Math.max(
    1,
    openingOverrideIn?.widthIn ?? frameWidthIn - mouldingIn * 2 - INTERIOR_PADDING_IN * 2
  );
  const openingHeightIn = Math.max(
    1,
    openingOverrideIn?.heightIn ?? frameHeightIn - mouldingIn * 2 - INTERIOR_PADDING_IN * 2
  );

  const inserts: { widthIn: number; heightIn: number }[] = [];
  if (showClay) {
    const d = clayDiscIn + CLAY_RECESS_LIP_IN * 2;
    inserts.push({ widthIn: d, heightIn: d });
  }
  if (showVial) {
    inserts.push(
      vialVariant === "twineBox" ? INSERT_SPECS.furTwineBox : INSERT_SPECS.furVial
    );
  }
  if (showPhoto) {
    inserts.push(
      photoVariant === "oval"
        ? INSERT_SPECS.photoFrameOval
        : photoVariant === "arch"
          ? INSERT_SPECS.photoFrameArch
          : INSERT_SPECS.photoFrame
    );
  }

  // Inserts are physical objects at fixed sizes, so a set too wide for one row
  // wraps onto the next rather than being shrunk. Shrinking was what let an
  // 8 x 10 show a 3.75" disc squeezed into 2.9" of board: it looked fine and
  // could not be cut.
  const rows: { w: number; h: number }[] = [];
  for (const insert of inserts) {
    const current = rows[rows.length - 1];
    const widthWith = current ? current.w + INSERT_MIN_GAP_IN + insert.widthIn : insert.widthIn;
    if (current && widthWith <= openingWidthIn + 0.001) {
      current.w = widthWith;
      current.h = Math.max(current.h, insert.heightIn);
    } else {
      rows.push({ w: insert.widthIn, h: insert.heightIn });
    }
  }

  const round2 = (n: number) => Math.round(n * 100) / 100;
  const requiredWidthIn = round2(rows.reduce((w, r) => Math.max(w, r.w), 0));
  const requiredHeightIn = round2(
    rows.reduce((h, r) => h + r.h, 0) + Math.max(0, rows.length - 1) * INSERT_MIN_GAP_IN
  );

  const overflowRaw = requiredWidthIn - openingWidthIn;
  const heightOverflow = requiredHeightIn - openingHeightIn;
  const fits = overflowRaw <= 0.001 && heightOverflow <= 0.001;

  return {
    openingWidthIn: round2(openingWidthIn),
    openingHeightIn: round2(openingHeightIn),
    requiredWidthIn,
    requiredHeightIn,
    rowCount: rows.length,
    overflowIn: fits ? 0 : round2(Math.max(overflowRaw, heightOverflow)),
    // Only a set that cannot be made even when wrapped is scaled down, and
    // then only so the warning has something to point at.
    fitScale: fits
      ? 1
      : Math.max(
          0.6,
          Math.min(openingWidthIn / requiredWidthIn, openingHeightIn / requiredHeightIn)
        ),
    fits,
    slackIn: fits ? round2(openingWidthIn - requiredWidthIn) : 0,
  };
}
