"use client";

import {
  EngravingPreview,
  type EngravingPreviewState,
  type PreviewMaterial,
  type PreviewShape,
} from "./EngravingPreview";
import type { PhysicalDimensions } from "@/lib/dimensions";
import type { LetteringStyle, RaisedLetterFinishId } from "@/data/lettering";
import styles from "./modular-frame-builder.module.css";

interface Props {
  productSlug?: string;
  productName: string;
  studioImage: string;
  studioAlt: string;
  badge?: string;
  petName: string;
  dates: string;
  engravingNote: string;
  material: PreviewMaterial;
  shape: PreviewShape;
  dimensions?: PhysicalDimensions;
  letteringStyle?: LetteringStyle;
  raisedFinish?: RaisedLetterFinishId;
  onLetteringChange?: (style: LetteringStyle, finish: RaisedLetterFinishId) => void;
  viewMode: "builder" | "photo";
  onViewModeChange: (mode: "builder" | "photo") => void;
  section?: "full" | "stage" | "controls";
  previewState?: EngravingPreviewState;
}

export function EngravingStudio({
  productSlug,
  studioImage,
  studioAlt,
  badge,
  petName,
  dates,
  engravingNote,
  material,
  shape,
  dimensions,
  letteringStyle,
  raisedFinish,
  onLetteringChange,
  viewMode,
  onViewModeChange,
  section = "full",
  previewState,
}: Props) {
  if (section === "controls") {
    return (
      <EngravingPreview
        productSlug={productSlug}
        petName={petName}
        dates={dates}
        message={engravingNote}
        material={material}
        shape={shape}
        dimensions={dimensions}
        letteringStyle={letteringStyle}
        raisedFinish={raisedFinish}
        onLetteringChange={onLetteringChange}
        previewState={previewState}
        section="controls"
        note={null}
      />
    );
  }

  return (
    <div className={styles.root}>
      <div className={styles.headerBar}>
        <div className={styles.headerLeft}>
          <span className={styles.liveDot} aria-hidden="true" />
          <span className={styles.headerTitle}>
            {viewMode === "builder"
              ? `Engraving Studio · ${dimensions ? dimensions.imperialLabel : "Live"}`
              : "Workshop Studio Photo"}
          </span>
        </div>
        <div className={styles.headerRight} role="tablist" aria-label="Product view mode">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "builder"}
            className={`${styles.modeBtn}${viewMode === "builder" ? ` ${styles.modeBtnActive}` : ""}`}
            onClick={() => onViewModeChange("builder")}
          >
            Engraving Studio
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "photo"}
            className={`${styles.modeBtn}${viewMode === "photo" ? ` ${styles.modeBtnActive}` : ""}`}
            onClick={() => onViewModeChange("photo")}
          >
            Studio Photo
          </button>
        </div>
      </div>

      {viewMode === "photo" ? (
        <div className="lp-pdp-main-frame">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img decoding="async" src={studioImage} alt={studioAlt} className="lp-pdp-main-img" />
          {badge && <span className="lp-shop-badge">{badge}</span>}
        </div>
      ) : (
        <EngravingPreview
          productSlug={productSlug}
          petName={petName}
          dates={dates}
          message={engravingNote}
          material={material}
          shape={shape}
          dimensions={dimensions}
          letteringStyle={letteringStyle}
          raisedFinish={raisedFinish}
          onLetteringChange={onLetteringChange}
          previewState={previewState}
          section={section}
          note={null}
        />
      )}
    </div>
  );
}
