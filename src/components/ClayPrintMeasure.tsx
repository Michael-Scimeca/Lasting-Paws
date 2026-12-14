"use client";

import { useEffect, useState } from "react";
import styles from "./clay-print-measure.module.css";

/** ISO/IEC 7810 ID-1 — every credit, debit and insurance card is this wide. */
const CARD_WIDTH_MM = 85.6;

const STORAGE_KEY = "lp.pxPerMm";

interface Props {
  /** Called with the finished measurement in mm. */
  onMeasured?: (mm: number) => void;
  compact?: boolean;
}

/**
 * Lets a family measure their clinic's clay disc without a ruler: they hold any
 * bank card against the screen to calibrate, then size a circle to the print.
 * Clay discs aren't standardised, so this is what makes "cut to fit" possible.
 */
export function ClayPrintMeasure({ onMeasured, compact = false }: Props) {
  const [cardPx, setCardPx] = useState(340);
  const [discPx, setDiscPx] = useState(180);
  const [step, setStep] = useState<1 | 2>(1);
  const [saved, setSaved] = useState(false);

  // Remember the calibration — the screen doesn't change between visits.
  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const pxPerMm = Number(stored);
      if (Number.isFinite(pxPerMm) && pxPerMm > 0) setCardPx(pxPerMm * CARD_WIDTH_MM);
    }
  }, []);

  const pxPerMm = cardPx / CARD_WIDTH_MM;
  const discMm = discPx / pxPerMm;
  const discInches = discMm / 25.4;

  const confirm = () => {
    window.localStorage.setItem(STORAGE_KEY, String(pxPerMm));
    onMeasured?.(Number(discMm.toFixed(1)));
    setSaved(true);
  };

  return (
    <div className={`${styles.tool}${compact ? ` ${styles.compact}` : ""}`}>
      <ol className={styles.steps}>
        <li className={step === 1 ? styles.stepOn : undefined}>
          <button type="button" onClick={() => setStep(1)}>
            1 · Set the scale
          </button>
        </li>
        <li className={step === 2 ? styles.stepOn : undefined}>
          <button type="button" onClick={() => setStep(2)}>
            2 · Size the print
          </button>
        </li>
      </ol>

      {step === 1 ? (
        <div className={styles.panel}>
          <p className={styles.lead}>
            Hold any bank or insurance card flat against the screen and drag the slider until the
            outline matches it exactly. Every card is the same size, so this calibrates your screen.
          </p>
          <div
            className={styles.card}
            style={{ width: cardPx, height: cardPx * (53.98 / CARD_WIDTH_MM) }}
            aria-hidden="true"
          >
            <span>hold your card here</span>
          </div>
          <label className={styles.sliderLabel} htmlFor="lp-card-size">
            Match the card
          </label>
          <input
            id="lp-card-size"
            type="range"
            min={180}
            max={620}
            value={cardPx}
            onChange={(e) => {
              setCardPx(Number(e.target.value));
              setSaved(false);
            }}
            className={styles.slider}
          />
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setStep(2)}>
            That matches — next
          </button>
        </div>
      ) : (
        <div className={styles.panel}>
          <p className={styles.lead}>
            Now hold the clay print against the screen and size the circle until it covers the disc,
            edge to edge.
          </p>
          <div className={styles.discStage}>
            <div
              className={styles.disc}
              style={{ width: discPx, height: discPx }}
              aria-hidden="true"
            />
          </div>
          <label className={styles.sliderLabel} htmlFor="lp-disc-size">
            Size the clay disc
          </label>
          <input
            id="lp-disc-size"
            type="range"
            min={40}
            max={520}
            value={discPx}
            onChange={(e) => {
              setDiscPx(Number(e.target.value));
              setSaved(false);
            }}
            className={styles.slider}
          />

          <p className={styles.readout} aria-live="polite">
            <strong>
              {discMm.toFixed(0)} mm
            </strong>
            <span>({discInches.toFixed(2)}″ across)</span>
          </p>

          <button type="button" className="btn btn-primary btn-sm" onClick={confirm}>
            {saved ? "Measurement saved ✓" : "Use this measurement"}
          </button>
          <p className={styles.footnote}>
            Not sure it is exact? Send it anyway and photograph the print beside a ruler as well —
            we check both before cutting, and we will ask if they disagree.
          </p>
        </div>
      )}
    </div>
  );
}
