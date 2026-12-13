"use client";

import { useCallback, useEffect, useState } from "react";

interface StyleOption {
  id: number;
  short: string;
  name: string;
  vibe: string;
}

const OPTIONS: StyleOption[] = [
  { id: 1, short: "01 · Two-Tone Gold", name: "01 · Split Two-Tone Gold Punchline", vibe: "Tracked gold eyebrow with dash + cream lead sentence & gold punchline" },
  { id: 2, short: "02 · Gold Stamp", name: "02 · Solid Gold Stamp + Bottom Rule", vibe: "Sharp gold micro-badge above balanced display type with a 3px gold divider" },
  { id: 3, short: "03 · Left Gold Bar", name: "03 · Architectural Left Gold Bar", vibe: "4px vertical gold edge anchoring eyebrow & headline together" },
  { id: 4, short: "04 · Outlined Line", name: "04 · Solid Cream + Hollow Gold Outline", vibe: "Editorial studio poster contrast with gold-stroked second sentence" },
  { id: 5, short: "05 · Highlight Bar", name: "05 · Marker Kicker + Gold Highlight", vibe: "Hand-lettered eyebrow with solid gold marker highlight on the final phrase" },
  { id: 6, short: "06 · Index Rule", name: "06 · Numbered Editorial Index Header", vibe: "01 / FOR VETERINARY TEAMS index bar + full hairline above balanced type" },
  { id: 7, short: "07 · Gold Underline", name: "07 · Charcoal Slab + Heavy Gold Underline", vibe: "Flat #282D2A card block with bold 4px gold underline on the payoff" },
  { id: 8, short: "08 · Dim-to-Bright", name: "08 · Muted Lead → Bright Payoff", vibe: "Softened first sentence so 'WE MAKE WHAT IT GOES IN.' pops instantly" },
  { id: 9, short: "09 · Tight Stack", name: "09 · Monumental Tight Condensed Stack", vibe: "Ultra-tight 0.88 leading, dual kicker tag, zero orphan word" },
  { id: 10, short: "10 · Quiet Editorial", name: "10 · Calm Title Case + Gold Accent", vibe: "Wide-tracked gold kicker + respectful Title Case with subtle gold underline" },
];

export function HeadlineStyleLab10() {
  const [active, setActive] = useState<number>(1);

  const step = useCallback((delta: number) => {
    setActive((cur) => ((cur - 1 + delta + OPTIONS.length) % OPTIONS.length) + 1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "ArrowRight") step(1);
      else if (e.code === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step]);

  const meta = OPTIONS[active - 1];

  return (
    <div className="hl10-wrap">
      <div className="hl10-bar">
        <div className="hl10-bar-top">
          <div className="hl10-bar-info">
            <span className="hl-badge-dark">10 Headline Styles</span>
            <strong className="hl-bar-title">{meta.name}</strong>
            <span className="hl-bar-vibe">{meta.vibe}</span>
          </div>
          <div className="hl-bar-actions">
            <button type="button" className="hl-ctl-btn" onClick={() => step(-1)}>
              Prev
            </button>
            <button type="button" className="hl-ctl-btn" onClick={() => step(1)}>
              Next
            </button>
          </div>
        </div>
        <div className="sv-switcher-tabs" style={{ padding: "8px 0 0" }}>
          {OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`sv-tab-btn${active === opt.id ? " is-active" : ""}`}
              onClick={() => setActive(opt.id)}
            >
              {opt.short}
            </button>
          ))}
        </div>
      </div>

      {/* Rendered Headline Option */}
      <div className={`hl10-stage hl10-v${active}`}>
        {active === 1 && (
          <>
            <p className="hl10-kicker-dash">For veterinary teams</p>
            <h1 className="hl10-h1">
              You already give families the paw print.{" "}
              <span className="hl10-gold">We make what it goes in.</span>
            </h1>
          </>
        )}

        {active === 2 && (
          <>
            <span className="hl10-stamp">For veterinary teams</span>
            <h1 className="hl10-h1">
              You already give families the paw print. We make what it goes in.
            </h1>
            <div className="hl10-rule-gold" />
          </>
        )}

        {active === 3 && (
          <div className="hl10-left-bar">
            <p className="eyebrow" style={{ color: "var(--mint)", marginBottom: 8 }}>
              For veterinary teams
            </p>
            <h1 className="hl10-h1" style={{ marginBottom: 0 }}>
              You already give families the paw print.{" "}
              <span className="hl10-gold">We make what it goes in.</span>
            </h1>
          </div>
        )}

        {active === 4 && (
          <>
            <p className="hl10-kicker-clean">For veterinary teams</p>
            <h1 className="hl10-h1">
              You already give families the paw print.{" "}
              <span className="hl10-outline">We make what it goes in.</span>
            </h1>
          </>
        )}

        {active === 5 && (
          <>
            <p className="eyebrow" style={{ color: "var(--yellow)" }}>
              For veterinary teams
            </p>
            <h1 className="hl10-h1">
              You already give families the paw print.{" "}
              <span className="hl10-mark">We make what it goes in.</span>
            </h1>
          </>
        )}

        {active === 6 && (
          <>
            <div className="hl10-index-row">
              <span>01</span>
              <span>For veterinary teams</span>
              <span className="hl10-index-line" />
              <span>Schaumburg, IL</span>
            </div>
            <h1 className="hl10-h1">
              You already give families the paw print. We make what it goes in.
            </h1>
          </>
        )}

        {active === 7 && (
          <div className="hl10-slab">
            <p className="hl10-kicker-clean" style={{ color: "var(--mint)" }}>
              For veterinary teams
            </p>
            <h1 className="hl10-h1" style={{ marginBottom: 0 }}>
              You already give families the paw print.{" "}
              <span className="hl10-underline">We make what it goes in.</span>
            </h1>
          </div>
        )}

        {active === 8 && (
          <>
            <p className="hl10-kicker-dash">For veterinary teams</p>
            <h1 className="hl10-h1">
              <span className="hl10-muted">You already give families the paw print.</span>{" "}
              <span>
                We make what it goes in<span className="hl10-gold">.</span>
              </span>
            </h1>
          </>
        )}

        {active === 9 && (
          <>
            <div className="hl10-meta-pair">
              <span className="hl10-stamp-dark">For veterinary teams</span>
              <span className="hl10-stamp-outline">Zero referral fees</span>
            </div>
            <h1 className="hl10-h1 hl10-tight">
              You already give families the paw print. We make what it goes in.
            </h1>
          </>
        )}

        {active === 10 && (
          <>
            <p className="hl10-kicker-wide">For Veterinary Teams</p>
            <h1 className="hl10-h1 hl10-quiet">
              You already give families the paw print. We make{" "}
              <span className="hl10-underline-soft">what it goes in.</span>
            </h1>
          </>
        )}
      </div>
    </div>
  );
}
