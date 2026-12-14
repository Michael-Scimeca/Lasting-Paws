"use client";

import type { useRay5 } from "./useRay5";

/**
 * The connection header: live dot, activity, progress, firmware and the settings verdict.
 * Shared so the order panel and the test grid report machine state identically — if the
 * two ever disagreed about whether the laser was connected, one of them would be lying.
 */
export function Ray5MachineStatus({
  ray5,
  title,
}: {
  ray5: ReturnType<typeof useRay5>;
  title: string;
}) {
  const { status, check, error, connected } = ray5;
  return (
    <>
      <div className="lp-ray5-head">
        <span className={`lp-ray5-dot${connected ? " is-live" : ""}`} aria-hidden="true" />
        <strong>{title}</strong>
        <span className="lp-ray5-state">
          {connected ? `Connected · ${status.activity}` : "Not connected"}
          {status.progress != null ? ` · ${Math.round(status.progress)}%` : ""}
        </span>
      </div>

      {check && (
        <div className="lp-ray5-check">
          <span className={check.safe ? "lp-ray5-ok" : "lp-ray5-bad"}>
            {check.safe ? "Machine settings OK" : "Machine settings need fixing"}
          </span>{" "}
          <span className="lp-ray5-fw">{check.firmware}</span>
        </div>
      )}
      {check?.problems.map((m) => (
        <p key={m} className="lp-cut-warn">
          {m}
        </p>
      ))}
      {check?.notes.map((m) => (
        <p key={m} className="lp-cut-note">
          {m}
        </p>
      ))}
      {status.error && <p className="lp-cut-warn">{status.error}</p>}
      {error && <p className="lp-cut-warn">{error}</p>}
    </>
  );
}
