"use client";

import { useEffect, useState } from "react";
import { estimateArrival, formatArrival, nextOccasion } from "@/lib/leadTime";
import { useStoreSettings } from "./StoreSettingsProvider";
import styles from "./arrival-estimate.module.css";

interface Props {
  /** Hide the occasion line when the piece can't be a gift (clinic pieces). */
  showOccasion?: boolean;
  className?: string;
}

/**
 * "Order today, arrives between …" — computed from the same timeline the
 * Shipping page publishes, and only ever on the cautious end.
 */
export function ArrivalEstimate({ showOccasion = true, className }: Props) {
  // Dates are worked out in the browser so a cached page can't show a stale one.
  const { settings } = useStoreSettings();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;

  const window = estimateArrival(settings);
  const occasion = showOccasion ? nextOccasion(settings) : null;

  return (
    <div className={`${styles.wrap}${className ? ` ${className}` : ""}`}>
      <p className={styles.line}>
        <span className={styles.label}>Order today</span>
        <strong>arrives {formatArrival(window)}</strong>
      </p>
      <p className={styles.sub}>
        Assumes you approve your proof when it lands — the clock starts at approval, not now.
      </p>

      {occasion && (
        <p className={occasion.makesIt ? styles.inTime : styles.tooLate}>
          {occasion.makesIt ? (
            <>
              In time for {occasion.occasion.label}. Last day to order is{" "}
              {occasion.cutoff.toLocaleDateString("en-US", {
                weekday: "long",
                month: "long",
                day: "numeric",
                timeZone: "UTC",
              })}
              .
            </>
          ) : (
            <>
              Too late to promise {occasion.occasion.label} delivery. Tell us in the notes if the
              date matters and we will say plainly whether we can make it — we would rather say no
              than let you down.
            </>
          )}
        </p>
      )}
    </div>
  );
}
