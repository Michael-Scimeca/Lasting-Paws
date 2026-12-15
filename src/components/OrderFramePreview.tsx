"use client";

import { ModularFrameBuilder, type ModularFrameConfig } from "./ModularFrameBuilder";
import type { PhysicalDimensions } from "@/lib/dimensions";
import styles from "./order-frame-preview.module.css";

interface OrderFramePreviewProps {
  config: ModularFrameConfig;
  dimensions?: PhysicalDimensions;
  productSlug: string;
  productName: string;
  petName: string;
  dates: string;
  engravingNote: string;
  /** Falls back to this when the line has no frame build stored. */
  fallbackImage: string;
  alt: string;
  /** How big a box to draw it in. The drawing scales; it does not re-flow. */
  size?: "receipt" | "bag" | "drawer" | "bench";
}

/**
 * The piece the customer actually built, replayed on their receipt.
 *
 * The order summary used to show the catalogue photograph, which is a picture
 * of a different plaque with a different pet's name on it. Someone who has
 * just spent ten minutes choosing walnut over maple and dragging the paw where
 * they wanted it is shown none of that back.
 *
 * This renders the real builder from the stored arrangement rather than a
 * snapshot taken at checkout. The preview uses photographed moulding art,
 * blend modes and 3D transforms that a DOM-to-canvas capture reproduces badly,
 * and a stored bitmap would also be fixed at one size and go stale the moment
 * the preview is improved. Replaying the config keeps the receipt and the
 * product page the same drawing, by construction.
 */
export function OrderFramePreview({
  config,
  dimensions,
  productSlug,
  productName,
  petName,
  dates,
  engravingNote,
  fallbackImage,
  alt,
  size = "receipt",
}: OrderFramePreviewProps) {
  return (
    <div
      className={`${styles.shell} ${styles[size]}`}
      role="img"
      aria-label={alt}
    >
      <div className={styles.inner}>
        <ModularFrameBuilder
          productSlug={productSlug}
          productName={productName}
          studioImage={fallbackImage}
          studioAlt={alt}
          petName={petName}
          dates={dates}
          engravingNote={engravingNote}
          dimensions={dimensions}
          config={config}
          onChange={() => {}}
          viewMode="builder"
          onViewModeChange={() => {}}
          section="stage"
          readOnly
        />
      </div>
    </div>
  );
}
