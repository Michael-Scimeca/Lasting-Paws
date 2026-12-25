"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import {
  DEFAULT_RAISED_SHADOW,
  buildRaised3DTextShadow,
  buildRaisedFaceHighlightFilter,
  type RaisedLetterFinish,
  type RaisedShadowConfig,
} from "@/data/lettering";
import styles from "./raised-wood-text.module.css";

interface RaisedWoodTextProps {
  text: string;
  finish: RaisedLetterFinish;
  shadowConfig: RaisedShadowConfig;
  textStyle: CSSProperties;
  strokeThicknessPx?: number;
  className?: string;
}

/**
 * Photorealistic 2-layer 1/8" laser-cut raised wood lettering:
 *  - Back layer: silky sub-pixel laser-charred wood sidewall extrusion + directional cast drop shadow
 *  - Front layer: Nano Banana tight-grain macro wood photograph clipped cleanly to the typography
 *    with an opposing studio top-edge bevel highlight.
 */
export function RaisedWoodText({
  text,
  finish,
  shadowConfig,
  textStyle,
  strokeThicknessPx = 0,
  className,
  innerRef,
  dataClash,
  slotProps,
  badge,
}: RaisedWoodTextProps & {
  /** Lets the arrangement measure the raised lettering for collisions. */
  innerRef?: (node: HTMLSpanElement | null) => void;
  /** Paints the shared red clearance mark over the lettering. */
  dataClash?: "true";
  /** Drag, keyboard-nudge, and positioning props from useFrameArrange. */
  slotProps?: Omit<HTMLAttributes<HTMLSpanElement>, "className"> & {
    ref?: (node: HTMLElement | null) => void;
    "data-clash"?: string;
  };
  /** Optional remove badge rendered inside the moved wrapper. */
  badge?: ReactNode;
}) {
  const extrusionShadow = buildRaised3DTextShadow(finish, shadowConfig);
  const faceHighlight = buildRaisedFaceHighlightFilter(finish, shadowConfig);
  const hasStroke = strokeThicknessPx > 0.02;
  const {
    ref: slotRef,
    style: slotStyle,
    "data-clash": slotClash,
    ...restSlotProps
  } = slotProps ?? {};

  return (
    <span
      {...restSlotProps}
      ref={slotRef ?? innerRef}
      data-clash={slotClash ?? dataClash}
      className={`${styles.wrap}${className ? ` ${className}` : ""}`}
      style={{ ...textStyle, ...slotStyle }}
    >
      {badge}
      {/* Back 3D charred wood sidewall + directional studio cast shadow */}
      <span
        className={styles.backLayer}
        aria-hidden="true"
        style={{
          color: finish.edgeColor,
          textShadow: extrusionShadow,
          WebkitTextStroke: hasStroke
            ? `${strokeThicknessPx.toFixed(2)}px ${finish.edgeColor}`
            : undefined,
          paintOrder: hasStroke ? "stroke fill" : undefined,
        }}
      >
        {text}
      </span>

      {/* Front real Nano Banana wood grain face clipped cleanly to the letters */}
      <span
        className={styles.faceLayer}
        style={{
          backgroundColor: finish.faceColor,
          backgroundImage: `url(${finish.textureImage})`,
          filter: faceHighlight,
          WebkitTextStroke: hasStroke
            ? `${(strokeThicknessPx * 0.72).toFixed(2)}px ${finish.faceColor}`
            : undefined,
          paintOrder: hasStroke ? "stroke fill" : undefined,
        }}
      >
        {text}
      </span>
    </span>
  );
}

interface RaisedShadowControlsProps {
  value: RaisedShadowConfig;
  onChange: (next: RaisedShadowConfig) => void;
}

/**
 * Physical 3D wood thickness & studio preview light-angle controls for raised wood letters.
 * Cast shadow distance, blur, and darkness derive automatically from physical wood thickness.
 */
export function RaisedShadowControls({ value, onChange }: RaisedShadowControlsProps) {
  const applyThickness = (extrusionDepth: number) => {
    const ratio = extrusionDepth / DEFAULT_RAISED_SHADOW.extrusionDepth;
    onChange({
      ...value,
      extrusionDepth,
      shadowDistance: Number((DEFAULT_RAISED_SHADOW.shadowDistance * Math.max(0.35, ratio)).toFixed(1)),
      shadowBlur: Number((DEFAULT_RAISED_SHADOW.shadowBlur * Math.max(0.55, 0.45 + ratio * 0.55)).toFixed(1)),
      shadowOpacity: DEFAULT_RAISED_SHADOW.shadowOpacity,
    });
  };

  const isDefault =
    value.extrusionDepth === DEFAULT_RAISED_SHADOW.extrusionDepth &&
    value.angleDeg === DEFAULT_RAISED_SHADOW.angleDeg;

  const thicknessPresets = [
    { id: "eighth", label: "1/8″ Standard", depth: 2.5 },
    { id: "quarter", label: "1/4″ Thick", depth: 4.5 },
  ];

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>3D Wood Thickness</span>
        <div className={styles.presetRow}>
          {thicknessPresets.map((pr) => {
            const active = Math.abs(value.extrusionDepth - pr.depth) < 0.1;
            return (
              <button
                key={pr.id}
                type="button"
                className={`${styles.presetBtn}${active ? ` ${styles.presetBtnActive}` : ""}`}
                onClick={() => applyThickness(pr.depth)}
              >
                {pr.label}
              </button>
            );
          })}
          {!isDefault && (
            <button
              type="button"
              className={styles.resetBtn}
              onClick={() => onChange({ ...DEFAULT_RAISED_SHADOW })}
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className={styles.sliderGrid}>
        <label className={styles.sliderControl}>
          <span className={styles.sliderMeta}>
            <span>Wood thickness</span>
            <strong>{value.extrusionDepth.toFixed(1)} px</strong>
          </span>
          <input
            type="range"
            min={1}
            max={5.5}
            step={0.5}
            value={value.extrusionDepth}
            onChange={(e) => applyThickness(Number(e.target.value))}
          />
        </label>

        <label className={styles.sliderControl}>
          <span className={styles.sliderMeta}>
            <span>Preview light angle</span>
            <strong>{value.angleDeg}°</strong>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={value.angleDeg}
            onChange={(e) => onChange({ ...value, angleDeg: Number(e.target.value) })}
          />
        </label>
      </div>
    </div>
  );
}

