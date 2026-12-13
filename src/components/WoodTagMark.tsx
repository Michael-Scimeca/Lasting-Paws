"use client";

import { useId } from "react";

export type WoodTagStyle =
  | "tiltedWood"
  | "horizontal"
  | "vertical"
  | "woodblock"
  | "liveEdge"
  | "bordered"
  | "twoTone"
  | "tilted"
  | "treeRing"
  | "singleLine"
  | "darkWalnut"
  | "layeredSlab"
  | "subline";

export interface WoodTagMarkProps {
  style: WoodTagStyle;
  className?: string;
  heightPx?: number;
  tilt?: number;
  pawScale?: number;
  grainWeight?: number;
  grainOpacity?: number;
  showRing?: boolean;
  tagColor?: string;
  ringColor?: string;
  pawColor?: string;
  grainColor?: string;
  secondaryWoodColor?: string;
}

// Clean arched collar tag body (matches #33 & tilted woodgrain screenshot silhouette)
const ARCH_TAG_PATH =
  "M 18 52 C 18 28 31 18 48 18 C 65 18 78 28 78 52 L 78 97 C 78 103.5 73 108 66 108 L 30 108 C 23 108 18 103.5 18 97 Z";

// Hand-hewn live-edge variation of the arched tag
const LIVE_EDGE_TAG_PATH =
  "M 19 52 C 18 39 22 27 32 21 C 40 16.5 56 16.5 64 21 C 74 27 78 39 77 52 C 78.5 65 76 78 78 92 C 78.5 101 73 107 65 107 C 54 106 42 108 31 107 C 23 107 17.5 101 18 92 C 20 79 17.5 66 19 52 Z";

// Inner engraved border groove
const ARCH_INNER_PATH =
  "M 23.5 53 C 23.5 33 34 24 48 24 C 62 24 72.5 33 72.5 53 L 72.5 95 C 72.5 99.5 69.5 102 65 102 L 31 102 C 26.5 102 23.5 99.5 23.5 95 Z";

function PawCutout({
  fill = "var(--bg)",
  cyOffset = 0,
  scale = 1,
}: {
  fill?: string;
  cyOffset?: number;
  scale?: number;
}) {
  return (
    <g
      fill={fill}
      transform={`translate(48 ${68 + cyOffset}) scale(${scale}) translate(-48 -68)`}
    >
      <ellipse cx="32.5" cy="60.5" rx="4.9" ry="6.7" transform="rotate(-22 32.5 60.5)" />
      <ellipse cx="42.4" cy="52.4" rx="5.1" ry="7.1" transform="rotate(-7 42.4 52.4)" />
      <ellipse cx="53.6" cy="52.4" rx="5.1" ry="7.1" transform="rotate(7 53.6 52.4)" />
      <ellipse cx="63.5" cy="60.5" rx="4.9" ry="6.7" transform="rotate(22 63.5 60.5)" />
      <path d="M 48 63.2 C 39.8 63.2 33.4 69.5 33.4 76.6 C 33.4 81.2 36.6 84.3 40.9 84.3 C 43.9 84.3 45.9 82.8 48 82.8 C 50.1 82.8 52.1 84.3 55.1 84.3 C 59.4 84.3 62.6 81.2 62.6 76.6 C 62.6 69.5 56.2 63.2 48 63.2 Z" />
    </g>
  );
}

function SplitRing({
  stroke = "var(--yellow)",
  holeFill = "var(--bg)",
  cy = 29,
  tall = false,
}: {
  stroke?: string;
  holeFill?: string;
  cy?: number;
  tall?: boolean;
}) {
  const topY = tall ? cy - 25 : cy - 21;
  const fullRingPath = `M 40.6 ${cy - 9.5} C 38.2 ${cy - 17} 40.4 ${topY} 48 ${topY} C 56.2 ${topY} 57.4 ${cy - 7} 49.5 ${cy + 1.2} C 47.2 ${cy + 3.2} 45 ${cy + 1.4} 45.4 ${cy - 0.8}`;

  return (
    <g>
      {/* Eyelet hole */}
      <circle cx="48" cy={cy} r="5.8" fill={holeFill} />
      {/* Continuous dark outline stroke around the entire ring so BOTH left & right sides separate cleanly from the gold tag */}
      <path
        d={fullRingPath}
        fill="none"
        stroke={holeFill}
        strokeWidth="7.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Single unbroken gold brass split ring */}
      <path
        d={fullRingPath}
        fill="none"
        stroke={stroke}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

/**
 * Faithful woodgrain pattern matching the tilted woodgrain collar tag reference:
 * fine horizontal grain lines, distinctive top-right oval knot beneath the eyelet,
 * and a rich concentric oval knot sweeping across the bottom-left/center.
 */
function ReferenceWoodGrain({
  stroke = "var(--bg)",
  weight = 1.55,
}: {
  stroke?: string;
  weight?: number;
}) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      {/* Upper arch grain */}
      <path d="M 22 25 C 31 23 36 25 41 24" />
      <path d="M 55 24 C 62 23 68 25 74 25" />
      <path d="M 16 31 C 26 29 34 32 41 30" />
      <path d="M 55 30 C 64 28 72 31 80 30" />
      <path d="M 16 36 C 28 34 38 36 47 34.5 C 58 33 69 35.5 80 34.5" />

      {/* Top-right oval wood knot beneath eyelet */}
      <path d="M 16 41 C 28 39 39 41 47 39.5" />
      <ellipse cx="60" cy="39.5" rx="9" ry="3.2" transform="rotate(-4 60 39.5)" />
      <ellipse cx="60.5" cy="39.5" rx="4.2" ry="1.4" transform="rotate(-4 60.5 39.5)" />
      <path d="M 70.5 39 C 74 38.5 77 39.5 80 39" />

      {/* Mid-grain parting gently around paw */}
      <path d="M 16 46 C 30 44 42 46 53 45 C 64 44 72 45.5 80 44.5" />
      <path d="M 16 51.5 C 24 50.5 29 52 33 51" />
      <path d="M 64 51 C 70 49.8 75 51.5 80 50.5" />
      <path d="M 16 57.5 C 21 56.5 25 58 28 57.5" />
      <path d="M 68 57 C 73 56 77 57.5 80 57" />
      <path d="M 16 64 C 21 63 24 64.5 27 64" />
      <path d="M 69 64.5 C 73 63.5 77 65 80 64.5" />
      <path d="M 16 70.5 C 22 69.5 26 71 29.5 70.5" />
      <path d="M 68 71 C 73 70 76 71.5 80 71" />
      <path d="M 16 77.5 C 22 76.5 27 78.5 31 77.5" />
      <path d="M 66 78 C 71 77 75 78.5 80 77.5" />
      <path d="M 16 83.5 C 24 82.5 29 84.5 35 83.8" />
      <path d="M 62 84 C 69 82.8 74 84.5 80 83.5" />

      {/* Lower sweeping grain + signature concentric oval wood knot */}
      <path d="M 16 89.5 C 28 87.5 39 90.5 51 89 C 62 87.5 71 90 80 88.5" />
      <path d="M 16 95 C 22 94 26 95.5 29 94.5" />
      <ellipse cx="42" cy="96.8" rx="11.5" ry="4.2" transform="rotate(-3 42 96.8)" />
      <ellipse cx="42.5" cy="96.8" rx="5.5" ry="1.9" transform="rotate(-3 42.5 96.8)" />
      <path d="M 55.5 95 C 64 93.5 72 95.5 80 94" />
      <path d="M 16 101.5 C 25 100 32 103.5 43 103 C 54 102.5 64 99 80 100" />
      <path d="M 20 106.5 C 34 105.5 48 106.5 62 104.5 C 69 103.5 75 104.5 80 104" />
    </g>
  );
}

function HorizontalGrainLines({
  stroke = "var(--bg)",
  weight = 1.45,
}: {
  stroke?: string;
  weight?: number;
}) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 16 32 C 26 30 34 33 41 31" />
      <path d="M 56 30 C 64 29 72 32 80 31" />
      <path d="M 16 39 C 28 37 36 42 48 40 C 60 38 68 41 80 39" />
      <path d="M 16 44 C 24 42 32 45 30 48 C 28 50.5 21 49 16 48" />
      <path d="M 16 53 C 24 51 28 54 31 53" />
      <path d="M 65 48 C 71 46.5 75 49 80 48" />
      <path d="M 69 57 C 74 56 77 58 80 57.5" />
      <path d="M 16 66 C 21 65 25 67 28 66" />
      <path d="M 68 68 C 73 67 76 69 80 68" />
      <path d="M 16 79 C 22 78 26 81 31 80" />
      <path d="M 66 80 C 71 79 75 81.5 80 80.5" />
      <path d="M 16 90 C 29 88 38 92 48 90 C 59 88 68 91 80 89" />
      <path d="M 16 96 C 27 94 35 97 44 96 C 53 95 62 98 80 96" />
      <path d="M 28 102 C 37 99.5 47 99.5 55 102.5 C 47 104.5 37 104.5 28 102 Z" />
      <path d="M 61 102 C 68 101 74 103 80 102" />
    </g>
  );
}

function VerticalGrainLines({
  stroke = "var(--bg)",
  weight = 1.5,
}: {
  stroke?: string;
  weight?: number;
}) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 24 22 C 22 44 26 62 23 108" />
      <path d="M 30 19 C 28 36 33 44 28 56 C 24 68 30 84 28 108" />
      <path d="M 36 18 C 35 31 38 40 36 47" />
      <path d="M 34 86 C 36 94 34 101 35 108" />
      <path d="M 42 36 C 43 41 42 44 43 47" />
      <path d="M 44 87 C 46 95 44 102 45 108" />
      <path d="M 53 36 C 52 41 53 44 52 47" />
      <path d="M 52 87 C 50 95 53 102 52 108" />
      <path d="M 60 18 C 61 31 58 40 60 47" />
      <path d="M 61 86 C 59 94 62 101 60 108" />
      <path d="M 67 19 C 69 36 64 46 69 59 C 73 71 67 85 68 108" />
      <path d="M 73 24 C 75 45 71 66 74 108" />
      <ellipse cx="26.5" cy="40" rx="2.4" ry="5.5" transform="rotate(8 26.5 40)" />
      <ellipse cx="69.5" cy="92" rx="2.5" ry="5.8" transform="rotate(-10 69.5 92)" />
    </g>
  );
}

function WoodblockSwirlLines({
  stroke = "var(--bg)",
  weight = 2.4,
}: {
  stroke?: string;
  weight?: number;
}) {
  return (
    <g fill="none" stroke={stroke} strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round">
      <path d="M 16 44 C 24 38 30 28 32 16" />
      <path d="M 16 54 C 28 46 35 37 39 18" />
      <ellipse cx="25.5" cy="31" rx="3.2" ry="6.2" transform="rotate(24 25.5 31)" />
      <path d="M 62 17 C 64 29 70 39 80 46" />
      <path d="M 69 20 C 71 29 75 35 80 39" />
      <path d="M 16 80 C 23 86 28 94 31 108" />
      <path d="M 16 90 C 21 95 24 100 26 108" />
      <path d="M 80 79 C 70 86 64 95 62 108" />
      <ellipse cx="70.5" cy="96.5" rx="3.3" ry="5.8" transform="rotate(28 70.5 96.5)" />
      <path d="M 38 108 C 43 97 53 97 58 108" />
      <path d="M 43 108 C 46 102 50 102 53 108" />
    </g>
  );
}

export function WoodTagMark({
  style,
  className = "lp-woodtag-svg",
  heightPx,
  tilt,
  pawScale = 1,
  grainWeight,
  grainOpacity = 100,
  showRing = true,
  tagColor = "var(--yellow)",
  ringColor,
  pawColor = "var(--bg)",
  grainColor = "var(--bg)",
  secondaryWoodColor = "var(--on-bg)",
}: WoodTagMarkProps) {
  const uid = useId().replace(/:/g, "");
  const clipId = `lp-wt-clip-${uid}`;
  const resolvedRingColor = ringColor ?? tagColor;
  const resolvedTilt =
    tilt !== undefined
      ? tilt
      : style === "tilted" || style === "tiltedWood"
      ? -9
      : 0;
  const tiltTransform = resolvedTilt !== 0 ? `rotate(${resolvedTilt} 48 26)` : undefined;
  const grainAlpha = Math.max(0, Math.min(1, grainOpacity / 100));
  const isTiltedWood = style === "tiltedWood";
  const isTreeRing = style === "treeRing";
  const vbX = isTreeRing ? 14 : isTiltedWood ? 22 : 17;
  const vbW = isTreeRing ? 68 : isTiltedWood ? 69 : 68;
  const vbH = 116;
  const tightViewBox = `${vbX} 0 ${vbW} ${vbH}`;
  const svgInlineStyle = heightPx
    ? { height: `${heightPx}px`, width: `${Math.round(heightPx * (vbW / vbH))}px` }
    : undefined;

  if (style === "treeRing") {
    return (
      <svg
        className={className}
        style={svgInlineStyle}
        viewBox={tightViewBox}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <circle cx="48" cy="68" r="36" />
          </clipPath>
        </defs>
        <g transform={tiltTransform}>
          <circle cx="48" cy="68" r="37.5" fill={tagColor} />
          <g
            clipPath={`url(#${clipId})`}
            fill="none"
            stroke={grainColor}
            strokeWidth={grainWeight ?? 1.55}
            opacity={grainAlpha}
            strokeLinecap="round"
          >
            <path d="M 48 34.5 C 67 34 82 49 81.5 68 C 81 87 66 102 48 101.5 C 29 101 14 86.5 14.5 68 C 15 49.5 29.5 35 48 34.5 Z" />
            <path d="M 48 39.8 C 63.5 39.2 76.5 52 76 68 C 75.5 83.5 63.5 96.5 48 96 C 32.5 95.5 19.5 83.5 20 68 C 20.5 52.5 32.5 40.3 48 39.8 Z" />
            <path d="M 48 45.2 C 60.8 44.8 70.8 55 70.4 68 C 70 80.8 60.5 90.8 48 90.5 C 35.5 90.2 25.5 80.5 25.8 68 C 26.1 55.2 35.5 45.5 48 45.2 Z" />
            <path d="M 69 93 L 78 99" strokeWidth={(grainWeight ?? 1.55) * 1.4} />
          </g>
          <circle cx="48" cy="70" r="20.5" fill={tagColor} />
          <PawCutout fill={pawColor} cyOffset={4} scale={0.95 * pawScale} />
          {showRing && <SplitRing stroke={resolvedRingColor} holeFill={pawColor} cy={38} />}
        </g>
      </svg>
    );
  }

  if (style === "darkWalnut") {
    return (
      <svg
        className={className}
        style={svgInlineStyle}
        viewBox={tightViewBox}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={ARCH_TAG_PATH} />
          </clipPath>
        </defs>
        <g transform={tiltTransform}>
          <path
            d={ARCH_TAG_PATH}
            fill={pawColor}
            stroke={tagColor}
            strokeWidth="3.2"
          />
          <g clipPath={`url(#${clipId})`} opacity={0.78 * grainAlpha}>
            <ReferenceWoodGrain stroke={tagColor} weight={grainWeight ?? 1.35} />
          </g>
          <PawCutout fill={tagColor} scale={pawScale} />
          {showRing && <SplitRing stroke={resolvedRingColor} holeFill={pawColor} />}
        </g>
      </svg>
    );
  }

  if (style === "twoTone") {
    return (
      <svg
        className={className}
        style={svgInlineStyle}
        viewBox={tightViewBox}
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={ARCH_TAG_PATH} />
          </clipPath>
        </defs>
        <g transform={tiltTransform}>
          <path d={ARCH_TAG_PATH} fill={secondaryWoodColor} />
          <g clipPath={`url(#${clipId})`} opacity={grainAlpha}>
            <path
              d="M 14 24 C 30 20 40 31 54 27 C 66 23 74 29 84 26 L 84 38 C 72 41 62 35 50 39 C 38 43 26 36 14 40 Z"
              fill={tagColor}
              stroke={grainColor}
              strokeWidth={grainWeight ?? 2}
            />
            <path
              d="M 14 46 C 28 42 36 49 48 46 C 60 43 70 48 84 44 L 84 56 C 72 59 62 54 48 57 C 34 60 24 53 14 57 Z"
              fill={tagColor}
              stroke={grainColor}
              strokeWidth={grainWeight ?? 2}
            />
            <path
              d="M 14 78 C 28 74 38 82 52 78 C 65 74 74 80 84 77 L 84 91 C 72 94 62 88 49 92 C 36 96 25 89 14 93 Z"
              fill={tagColor}
              stroke={grainColor}
              strokeWidth={grainWeight ?? 2}
            />
            <path
              d="M 14 98 C 32 95 46 102 62 98 C 72 95 78 99 84 98 L 84 112 L 14 112 Z"
              fill={tagColor}
              stroke={grainColor}
              strokeWidth={grainWeight ?? 2}
            />
            <ellipse
              cx="48"
              cy="68"
              rx="23"
              ry="22"
              fill={secondaryWoodColor}
              stroke={grainColor}
              strokeWidth={grainWeight ?? 2}
            />
          </g>
          <path d={ARCH_TAG_PATH} fill="none" stroke={tagColor} strokeWidth="2.4" />
          <PawCutout fill={pawColor} scale={pawScale} />
          {showRing && <SplitRing stroke={resolvedRingColor} holeFill={pawColor} />}
        </g>
      </svg>
    );
  }

  const tagPath = style === "liveEdge" ? LIVE_EDGE_TAG_PATH : ARCH_TAG_PATH;
  const keepRingUpright = style === "tiltedWood";

  return (
    <svg
      className={className}
      style={svgInlineStyle}
      viewBox={tightViewBox}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={tagPath} />
        </clipPath>
      </defs>

      <g transform={tiltTransform}>
        {style === "layeredSlab" && (
          <path
            d={ARCH_TAG_PATH}
            transform="translate(5.5 4.5)"
            fill={secondaryWoodColor}
            opacity="0.92"
          />
        )}

        <path d={tagPath} fill={tagColor} />

        {grainAlpha > 0 && (
          <g clipPath={`url(#${clipId})`} opacity={grainAlpha}>
            {style === "tiltedWood" && (
              <ReferenceWoodGrain stroke={grainColor} weight={grainWeight ?? 1.55} />
            )}
            {style === "vertical" && (
              <VerticalGrainLines stroke={grainColor} weight={grainWeight ?? 1.5} />
            )}
            {style === "woodblock" && (
              <WoodblockSwirlLines stroke={grainColor} weight={grainWeight ?? 2.4} />
            )}
            {(style === "horizontal" ||
              style === "liveEdge" ||
              style === "bordered" ||
              style === "tilted" ||
              style === "singleLine" ||
              style === "layeredSlab" ||
              style === "subline") && (
              <HorizontalGrainLines stroke={grainColor} weight={grainWeight ?? 1.45} />
            )}
          </g>
        )}

        {style === "bordered" && (
          <path d={ARCH_INNER_PATH} fill="none" stroke={grainColor} strokeWidth="2" />
        )}

        <PawCutout fill={pawColor} scale={pawScale} />

        {showRing && !keepRingUpright && (
          <SplitRing stroke={resolvedRingColor} holeFill={pawColor} />
        )}
      </g>

      {/* For tiltedWood, ring hangs naturally upright while the wooden tag swings beneath the eyelet */}
      {showRing && keepRingUpright && (
        <SplitRing stroke={resolvedRingColor} holeFill={pawColor} cy={29} tall />
      )}
    </svg>
  );
}
