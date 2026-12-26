"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Saving = "approve" | "change" | null;

/** The customer's answer to a proof: yes, or what to change. */
export function ProofActions({ reference, orderKey }: { reference: string; orderKey?: string }) {
  const router = useRouter();
  const [confirmed, setConfirmed] = useState(false);
  const [asking, setAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState<Saving>(null);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function send(action: "approve" | "change") {
    setSaving(action);
    setError("");
    try {
      const path = action === "approve" ? "approve" : "changes";
      const res = await fetch(`/api/orders/${encodeURIComponent(reference)}/${path}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "approve" ? { key: orderKey, confirmed } : { key: orderKey, message },
        ),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "We couldn't save that. Please try again, or email us.");
        return;
      }
      setDone(
        action === "approve"
          ? "Thank you. Your approval is recorded, and we'll start engraving."
          : "Thank you. We have your change, and we'll send a new proof before anything is cut.",
      );
      router.refresh();
    } catch {
      setError("We couldn't reach the workshop just now. Nothing was recorded. Please try again.");
    } finally {
      setSaving(null);
    }
  }

  if (done) {
    return (
      <p className="acct-approved" role="status">
        {done}
      </p>
    );
  }
  if (!orderKey) {
    return (
      <p className="acct-sub">
        Only the customer can answer this, from their private link. This is the workshop&rsquo;s view.
      </p>
    );
  }

  return (
    <div className="acct-proof-actions">
      <div className="check">
        <input
          type="checkbox"
          id="proof-confirm"
          checked={confirmed}
          onChange={(e) => setConfirmed(e.target.checked)}
        />
        <label htmlFor="proof-confirm">I&rsquo;ve checked the spelling and the dates.</label>
      </div>
      <button
        type="button"
        className="btn btn-primary"
        disabled={!confirmed || saving !== null}
        onClick={() => send("approve")}
      >
        {saving === "approve" ? "Saving…" : "Approve and start engraving"}
      </button>
      {!asking ? (
        <button type="button" className="btn btn-ghost" onClick={() => setAsking(true)}>
          Ask for a change
        </button>
      ) : (
        <form
          className="lp-form"
          style={{ width: "100%" }}
          onSubmit={(e) => {
            e.preventDefault();
            void send("change");
          }}
        >
          <div className="field">
            <label htmlFor="proof-change">What should be different?</label>
            <textarea
              id="proof-change"
              rows={4}
              maxLength={2000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-ghost" disabled={!message.trim() || saving !== null}>
            {saving === "change" ? "Sending…" : "Send this change"}
          </button>
        </form>
      )}
      {error && (
        <p className="lp-checkout-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
