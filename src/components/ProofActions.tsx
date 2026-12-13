"use client";

import { useState } from "react";
import { ACCOUNT_BACKEND_READY } from "@/lib/account/config";

export function ProofActions({ reference }: { reference: string }) {
  const [confirmed, setConfirmed] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  async function approve() {
    if (!ACCOUNT_BACKEND_READY) {
      setDone("Preview only — nothing was recorded.");
      return;
    }
    await fetch(`/api/orders/${reference}/approve`, { method: "POST" });
    setDone("Approved. We'll start engraving.");
  }

  if (done) return <p className="acct-approved">{done}</p>;

  return (
    <div className="acct-proof-actions">
      <div className="check">
        <input
          type="checkbox"
          id="proof-confirm"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
        />
        <label htmlFor="proof-confirm">
          I&rsquo;ve checked the spelling and the dates.
        </label>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={!confirmed}
        onClick={approve}
      >
        Approve — start engraving
      </button>
      <a className="btn btn-ghost" href="mailto:hello@lastingpaws.example">
        Ask for a change
      </a>
    </div>
  );
}
