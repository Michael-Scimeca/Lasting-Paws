/**
 * A true-proportion photorealistic size cue rendered beside a product in exact
 * real-world millimetres.
 *
 * Every reference asset in `public/images/scale-cues/` is cropped tight to its
 * physical outer edges and placed inside a pure millimetre SVG `viewBox`:
 *   - Ballpoint pen:   13.78 × 140.00 mm
 *   - US quarter:      24.26 ×  24.26 mm
 *   - Credit card:     85.60 ×  53.98 mm (ISO/IEC 7810 ID-1)
 *   - Light switch:    70.00 × 114.00 mm (US single-gang Decora plate)
 *
 * Because both the product and the reference object share the exact same
 * millimetre coordinate space, comparisons stay mathematically honest when
 * switching between sizes (e.g. 8×10″ vs 10×12″ or 1.25″ tag vs 3.5″ disc).
 *
 * Kept intentionally free of `"use client"` so Server Components can import
 * both `ScaleCue` and `SCALE_REFERENCES`.
 */

export type ScaleReferenceId = "pen" | "quarter" | "card" | "switch";

export type ScaleProductSurface = "birch-framed" | "birch" | "walnut" | "slate" | "metal";

interface ReferenceMeta {
  id: ScaleReferenceId;
  label: string;
  /** Exact real-world width in millimetres (matches tight-cropped PNG ratio). */
  widthMm: number;
  /** Exact real-world height in millimetres. */
  heightMm: number;
  /** Dead-flat edge-to-edge transparent studio PNG. */
  image: string;
  /** Human-readable real size string. */
  sizeNote: string;
  /** Where it reads best: a quarter is lost beside a wall plaque. */
  bestFor: string;
}

export const SCALE_REFERENCES: Record<ScaleReferenceId, ReferenceMeta> = {
  pen: {
    id: "pen",
    label: "Ballpoint pen",
    widthMm: 13.78,
    heightMm: 140,
    image: "/images/scale-cues/ref-pen.png",
    sizeNote: "5.5″ (140 mm)",
    bestFor: "Almost everything",
  },
  quarter: {
    id: "quarter",
    label: "US quarter",
    widthMm: 24.26,
    heightMm: 24.26,
    image: "/images/scale-cues/ref-quarter.png",
    sizeNote: "0.95″ (24.26 mm)",
    bestFor: "Tags, discs, keychains",
  },
  card: {
    id: "card",
    label: "Credit card",
    widthMm: 85.6,
    heightMm: 53.98,
    image: "/images/scale-cues/ref-card.png",
    sizeNote: "3.37×2.13″ (85.6×54 mm)",
    bestFor: "Desk pieces, boxes",
  },
  switch: {
    id: "switch",
    label: "Light switch",
    widthMm: 70,
    heightMm: 114,
    image: "/images/scale-cues/ref-switch.png",
    sizeNote: "2.75×4.5″ (70×114 mm)",
    bestFor: "Wall pieces",
  },
};

const SURFACE_TEXTURE: Record<ScaleProductSurface, string> = {
  "birch-framed": "/images/engraving-blanks/grain-birch.jpg",
  birch: "/images/engraving-blanks/grain-birch.jpg",
  walnut: "/images/engraving-blanks/grain-walnut.jpg",
  slate: "/images/engraving-blanks/grain-slate.jpg",
  metal: "/images/engraving-blanks/grain-metal.jpg",
};

interface Props {
  widthMm: number;
  heightMm: number;
  shape?: "rect" | "round";
  reference: ScaleReferenceId;
  /** Beside puts the reference to the right; below puts it under the piece. */
  layout?: "beside" | "below";
  /** Optional real studio surface or custom product image for the product shape. */
  surface?: ScaleProductSurface;
  productImage?: string;
  productLabel?: string;
  className?: string;
}

const ACCENT = "#b8924a";

function inches(mm: number): string {
  const inch = mm / 25.4;
  const rounded = Math.round(inch * 4) / 4;
  return `${rounded}"`;
}

function sanitizeId(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export function ScaleCue({
  widthMm,
  heightMm,
  shape = "rect",
  reference,
  layout = "beside",
  surface = "birch-framed",
  productImage,
  productLabel,
  className,
}: Props) {
  const ref = SCALE_REFERENCES[reference];
  const beside = layout === "beside";

  // Proportional gap so small pieces (32 mm tag) aren't pushed too far away while
  // large wall frames (305 mm) still have clean visual breathing room.
  const gapMm = Math.max(10, Math.min(26, Math.round(Math.max(widthMm, heightMm) * 0.08)));

  const totalW = beside ? widthMm + gapMm + ref.widthMm : Math.max(widthMm, ref.widthMm);
  const totalH = beside ? Math.max(heightMm, ref.heightMm) : heightMm + gapMm + ref.heightMm;

  // Both objects sit on a shared bottom baseline so the eye compares true heights cleanly.
  const prodX = beside ? 0 : (totalW - widthMm) / 2;
  const prodY = beside ? totalH - heightMm : 0;
  const refX = beside ? widthMm + gapMm : (totalW - ref.widthMm) / 2;
  const refY = beside ? totalH - ref.heightMm : heightMm + gapMm;

  const pad = Math.max(8, Math.round(Math.max(totalW, totalH) * 0.06));
  const uid = sanitizeId(
    `sc_${reference}_${widthMm}_${heightMm}_${shape}_${surface}_${layout}`
  );
  const clipId = `${uid}_clip`;
  const shadowId = `${uid}_sh`;
  const frameMm = surface === "birch-framed" && shape === "rect"
    ? Math.max(6, Math.min(18, Math.min(widthMm, heightMm) * 0.065))
    : 0;
  const textureHref = productImage ?? SURFACE_TEXTURE[surface];
  const radius = Math.min(widthMm, heightMm) / 2;

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${totalW + pad * 2} ${totalH + pad * 2}`}
      className={className}
      role="img"
      aria-label={`${productLabel ?? "This piece"} is ${inches(widthMm)} by ${inches(heightMm)}, shown at true millimeter scale beside a ${ref.label.toLowerCase()}`}
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <defs>
        <filter id={shadowId} x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow
            dx="0"
            dy={Math.max(1.2, Math.min(4.5, totalH * 0.015))}
            stdDeviation={Math.max(1.2, Math.min(4.2, totalH * 0.014))}
            floodColor="#000000"
            floodOpacity="0.52"
          />
        </filter>
        <clipPath id={clipId}>
          {shape === "round" ? (
            <circle cx={widthMm / 2} cy={heightMm / 2} r={radius} />
          ) : (
            <rect
              x={frameMm}
              y={frameMm}
              width={Math.max(1, widthMm - frameMm * 2)}
              height={Math.max(1, heightMm - frameMm * 2)}
              rx={surface === "slate" ? 1.5 : 0.8}
            />
          )}
        </clipPath>
      </defs>

      {/* Product at exact real-world millimetre size */}
      <g transform={`translate(${prodX} ${prodY})`} filter={`url(#${shadowId})`}>
        {frameMm > 0 && (
          <image
            href="/images/engraving-blanks/grain-walnut.jpg"
            x={0}
            y={0}
            width={widthMm}
            height={heightMm}
            preserveAspectRatio="xMidYMid slice"
          />
        )}

        <image
          href={textureHref}
          x={frameMm}
          y={frameMm}
          width={Math.max(1, widthMm - frameMm * 2)}
          height={Math.max(1, heightMm - frameMm * 2)}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />

        {/* Crisp outer hairline outline in brand gold so dark slate/metal stays distinct on dark bg */}
        {shape === "round" ? (
          <circle
            cx={widthMm / 2}
            cy={heightMm / 2}
            r={radius}
            fill="none"
            stroke={ACCENT}
            strokeWidth={Math.max(0.6, Math.min(2.2, totalH * 0.008))}
            strokeOpacity={0.75}
          />
        ) : (
          <rect
            x={0}
            y={0}
            width={widthMm}
            height={heightMm}
            rx={surface === "slate" ? 1.5 : 0.8}
            fill="none"
            stroke={ACCENT}
            strokeWidth={Math.max(0.6, Math.min(2.2, totalH * 0.008))}
            strokeOpacity={0.7}
          />
        )}
      </g>

      {/* Real-world Nano Banana reference object at exact millimetre scale */}
      <g transform={`translate(${refX} ${refY})`} filter={`url(#${shadowId})`}>
        <image
          href={ref.image}
          x={0}
          y={0}
          width={ref.widthMm}
          height={ref.heightMm}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
  );
}

interface DualProps {
  widthMm: number;
  heightMm: number;
  shape?: "rect" | "round";
  surface?: ScaleProductSurface;
  productImage?: string;
  productLabel?: string;
  className?: string;
}

/**
 * Combined true-millimetre scale comparison using BOTH everyday references at once:
 *  - Credit card (85.6 × 53.98 mm) centred directly BELOW the piece for horizontal WIDTH
 *  - Ballpoint pen (13.78 × 140 mm) aligned along the RIGHT side for vertical HEIGHT
 *
 * Every coordinate is in honest millimetres so switching size variants updates both
 * comparisons accurately in real time.
 */
export function ScaleDualCue({
  widthMm,
  heightMm,
  shape = "rect",
  surface = "birch-framed",
  productImage,
  productLabel,
  className,
}: DualProps) {
  const card = SCALE_REFERENCES.card;
  const pen = SCALE_REFERENCES.pen;

  const gapX = Math.max(12, Math.min(26, Math.round(Math.max(widthMm, heightMm) * 0.09)));
  const gapY = Math.max(12, Math.min(24, Math.round(Math.max(widthMm, heightMm) * 0.085)));

  const leftColW = Math.max(widthMm, card.widthMm);
  const topRowH = Math.max(heightMm, pen.heightMm);

  const totalW = leftColW + gapX + pen.widthMm;
  const totalH = topRowH + gapY + card.heightMm;

  const prodX = (leftColW - widthMm) / 2;
  const prodY = topRowH - heightMm;

  const penX = leftColW + gapX;
  const penY = topRowH - pen.heightMm;

  const cardX = (leftColW - card.widthMm) / 2;
  const cardY = topRowH + gapY;

  const pad = Math.max(10, Math.round(Math.max(totalW, totalH) * 0.055));
  const uid = sanitizeId(`sc_dual_${widthMm}_${heightMm}_${shape}_${surface}`);
  const clipId = `${uid}_clip`;
  const shadowId = `${uid}_sh`;
  const frameMm =
    surface === "birch-framed" && shape === "rect"
      ? Math.max(6, Math.min(18, Math.min(widthMm, heightMm) * 0.065))
      : 0;
  const textureHref = productImage ?? SURFACE_TEXTURE[surface];
  const radius = Math.min(widthMm, heightMm) / 2;
  const strokeW = Math.max(0.6, Math.min(2.2, totalH * 0.0065));
  const guideStroke = Math.max(0.5, Math.min(1.4, totalH * 0.004));

  return (
    <svg
      viewBox={`${-pad} ${-pad} ${totalW + pad * 2} ${totalH + pad * 2}`}
      className={className}
      role="img"
      aria-label={`${productLabel ?? "This piece"} is ${inches(widthMm)} wide by ${inches(heightMm)} tall, compared at true millimeter scale against a credit card for width and a ballpoint pen for height`}
      style={{ width: "100%", height: "100%", display: "block" }}
    >
      <defs>
        <filter id={shadowId} x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow
            dx="0"
            dy={Math.max(1.2, Math.min(4.5, totalH * 0.013))}
            stdDeviation={Math.max(1.2, Math.min(4.2, totalH * 0.012))}
            floodColor="#000000"
            floodOpacity="0.52"
          />
        </filter>
        <clipPath id={clipId}>
          {shape === "round" ? (
            <circle cx={widthMm / 2} cy={heightMm / 2} r={radius} />
          ) : (
            <rect
              x={frameMm}
              y={frameMm}
              width={Math.max(1, widthMm - frameMm * 2)}
              height={Math.max(1, heightMm - frameMm * 2)}
              rx={surface === "slate" ? 1.5 : 0.8}
            />
          )}
        </clipPath>
      </defs>

      {/* Subtle architectural baseline & alignment hairlines */}
      <line
        x1={prodX}
        y1={topRowH + gapY * 0.36}
        x2={penX + pen.widthMm}
        y2={topRowH + gapY * 0.36}
        stroke={ACCENT}
        strokeOpacity={0.28}
        strokeWidth={guideStroke}
        strokeDasharray={`${guideStroke * 4} ${guideStroke * 3}`}
      />

      {/* Product at exact real-world millimetre size */}
      <g transform={`translate(${prodX} ${prodY})`} filter={`url(#${shadowId})`}>
        {frameMm > 0 && (
          <image
            href="/images/engraving-blanks/grain-walnut.jpg"
            x={0}
            y={0}
            width={widthMm}
            height={heightMm}
            preserveAspectRatio="xMidYMid slice"
          />
        )}

        <image
          href={textureHref}
          x={frameMm}
          y={frameMm}
          width={Math.max(1, widthMm - frameMm * 2)}
          height={Math.max(1, heightMm - frameMm * 2)}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#${clipId})`}
        />

        {shape === "round" ? (
          <circle
            cx={widthMm / 2}
            cy={heightMm / 2}
            r={radius}
            fill="none"
            stroke={ACCENT}
            strokeWidth={strokeW}
            strokeOpacity={0.78}
          />
        ) : (
          <rect
            x={0}
            y={0}
            width={widthMm}
            height={heightMm}
            rx={surface === "slate" ? 1.5 : 0.8}
            fill="none"
            stroke={ACCENT}
            strokeWidth={strokeW}
            strokeOpacity={0.72}
          />
        )}
      </g>

      {/* Vertical Ballpoint Pen on the right for exact HEIGHT comparison */}
      <g transform={`translate(${penX} ${penY})`} filter={`url(#${shadowId})`}>
        <image
          href={pen.image}
          x={0}
          y={0}
          width={pen.widthMm}
          height={pen.heightMm}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>

      {/* Horizontal Credit Card below for exact WIDTH comparison */}
      <g transform={`translate(${cardX} ${cardY})`} filter={`url(#${shadowId})`}>
        <image
          href={card.image}
          x={0}
          y={0}
          width={card.widthMm}
          height={card.heightMm}
          preserveAspectRatio="xMidYMid meet"
        />
      </g>
    </svg>
  );
}
