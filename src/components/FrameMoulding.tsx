"use client";

import styles from "./frame-moulding.module.css";

export type MouldingFinish = "walnut" | "maple" | "charcoal" | "oak" | "cherry";

interface Props {
  /** Width of the moulding in the same units as the board, as a CSS length. */
  width: string;
  finish?: MouldingFinish;
  /** Softer, shallower profile for small pieces where a deep moulding looks wrong. */
  profile?: "stepped" | "flat";
  children: React.ReactNode;
  className?: string;
}

/**
 * A picture-frame moulding with real mitred corners and a stepped profile.
 *
 * A CSS border — even a thick one with a gradient — always reads as a flat band, because
 * the four sides meet square and every side is lit identically. A real moulding does two
 * things that give it away: the corners are cut at 45°, and each face catches the light
 * differently depending on which way it points.
 *
 * So each side is its own trapezoid clipped at 45°, carrying a gradient that runs across
 * the moulding's width: outer lip, cove, inner lip. With the light fixed at the upper left,
 * the top rail is brightest, the bottom darkest, and the two verticals sit between. That
 * asymmetry is what the eye reads as a solid object rather than a painted border.
 */
export function FrameMoulding({
  width,
  finish = "walnut",
  profile = "stepped",
  children,
  className,
}: Props) {
  return (
    <div
      className={`${styles.frame} ${styles[finish]} ${profile === "flat" ? styles.flat : ""} ${
        className ?? ""
      }`}
      style={{ ["--moulding" as string]: width }}
    >
      <span className={`${styles.rail} ${styles.top}`} aria-hidden="true" />
      <span className={`${styles.rail} ${styles.right}`} aria-hidden="true" />
      <span className={`${styles.rail} ${styles.bottom}`} aria-hidden="true" />
      <span className={`${styles.rail} ${styles.left}`} aria-hidden="true" />
      <span className={styles.rabbet} aria-hidden="true" />
      <div className={styles.inner}>{children}</div>
    </div>
  );
}
