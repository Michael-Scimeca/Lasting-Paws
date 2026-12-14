"use client";

import type { CSSProperties } from "react";
import {
  DEFAULT_RAISED_SHADOW,
  RAISED_SHADOW_PRESETS,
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
  className,
}: RaisedWoodTextProps) {
  const extrusionShadow = buildRaised3DTextShadow(finish, shadowConfig);
  const faceHighlight = buildRaisedFaceHighlightFilter(finish, shadowConfig);

  return (
    <span className={`${styles.wrap}${className ? ` ${className}` : ""}`} style={textStyle}>
      {/* Back 3D charred wood sidewall + directional studio cast shadow */}
      <span
        className={styles.backLayer}
        aria-hidden="true"
        style={{
          color: finish.edgeColor,
          textShadow: extrusionShadow,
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
 * Interactive workshop lighting & 3D wood-depth controls for raised wood letters.
 */
export function RaisedShadowControls({ value, onChange }: RaisedShadowControlsProps) {
  const update = (patch: Partial<RaisedShadowConfig>) => {
    onChange({ ...value, ...patch });
  };

  const isDefault =
    value.extrusionDepth === DEFAULT_RAISED_SHADOW.extrusionDepth &&
    value.angleDeg === DEFAULT_RAISED_SHADOW.angleDeg &&
    value.shadowDistance === DEFAULT_RAISED_SHADOW.shadowDistance &&
    value.shadowBlur === DEFAULT_RAISED_SHADOW.shadowBlur &&
    value.shadowOpacity === DEFAULT_RAISED_SHADOW.shadowOpacity;

  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}>
        <span className={styles.panelTitle}>3D Wood Depth &amp; Shadow Controls</span>
        <div className={styles.presetRow}>
          {RAISED_SHADOW_PRESETS.map((pr) => {
            const active =
              value.extrusionDepth === pr.config.extrusionDepth &&
              value.angleDeg === pr.config.angleDeg &&
              value.shadowDistance === pr.config.shadowDistance &&
              value.shadowBlur === pr.config.shadowBlur &&
              value.shadowOpacity === pr.config.shadowOpacity;
            return (
              <button
                key={pr.id}
                type="button"
                className={`${styles.presetBtn}${active ? ` ${styles.presetBtnActive}` : ""}`}
                onClick={() => onChange({ ...pr.config })}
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
            min={0}
            max={5.5}
            step={0.5}
            value={value.extrusionDepth}
            onChange={(e) => update({ extrusionDepth: Number(e.target.value) })}
          />
        </label>

        <label className={styles.sliderControl}>
          <span className={styles.sliderMeta}>
            <span>Light angle</span>
            <strong>{value.angleDeg}°</strong>
          </span>
          <input
            type="range"
            min={0}
            max={360}
            step={5}
            value={value.angleDeg}
            onChange={(e) => update({ angleDeg: Number(e.target.value) })}
          />
        </label>

        <label className={styles.sliderControl}>
          <span className={styles.sliderMeta}>
            <span>Shadow distance</span>
            <strong>{value.shadowDistance.toFixed(1)} px</strong>
          </span>
          <input
            type="range"
            min={0}
            max={14}
            step={0.5}
            value={value.shadowDistance}
            onChange={(e) => update({ shadowDistance: Number(e.target.value) })}
          />
        </label>

        <label className={styles.sliderControl}>
          <span className={styles.sliderMeta}>
            <span>Shadow blur</span>
            <strong>{value.shadowBlur.toFixed(1)} px</strong>
          </span>
          <input
            type="range"
            min={0}
            max={18}
            step={0.5}
            value={value.shadowBlur}
            onChange={(e) => update({ shadowBlur: Number(e.target.value) })}
          />
        </label>

        <label className={styles.sliderControl}>
          <span className={styles.sliderMeta}>
            <span>Shadow darkness</span>
            <strong>{Math.round(value.shadowOpacity * 100)}%</strong>
          </span>
          <input
            type="range"
            min={0}
            max={0.95}
            step={0.05}
            value={value.shadowOpacity}
            onChange={(e) => update({ shadowOpacity: Number(e.target.value) })}
          />
        </label>
      </div>
    </div>
  );
}

