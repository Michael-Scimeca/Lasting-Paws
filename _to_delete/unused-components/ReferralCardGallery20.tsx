"use client";

import { useState } from "react";

export interface ReferralCardVariant {
  id: number;
  title: string;
  vibe: string;
  image: string;
}

export const REFERRAL_CARD_VARIANTS: ReferralCardVariant[] = [
  { id: 38, title: "38 · Two-Tier Counter Stand + Business Cards", vibe: "Upright 4×6 matte charcoal clay-paw display slotted into dark walnut with a built-in front pocket of matching 3.5×2″ take-home business cards", image: "/images/referral-cards/card-38.jpg" },
  { id: 37, title: "37 · Upright Counter Display Stand", vibe: "Rigid 4×6 matte charcoal two-ring clay-paw sign slotted cleanly into a weighted dark American walnut & brass plinth", image: "/images/referral-cards/card-37.jpg" },
  { id: 39, title: "39 · Matching Take-Home Business Cards (3.5×2″)", vibe: "600gsm uncoated flat matte charcoal cotton front & back business cards with gold foil rule, collar-tag mark & QR code", image: "/images/referral-cards/card-39.jpg?v=2" },
  { id: 40, title: "40 · Walnut Business Card Counter Holder", vibe: "Compact dark walnut & brass countertop holder stocked with matching flat 3.5×2″ charcoal take-home business cards", image: "/images/referral-cards/card-40.jpg?v=2" },
  { id: 33, title: "33 · Two-Ring Charcoal Impress (Lower-Right)", vibe: "Pure matte charcoal cotton 4×6 card with two blind-impressed rings cradling the white clay paw & QR back", image: "/images/referral-cards/card-33.jpg" },
];

export function ReferralCardGallery20() {
  const [selectedId, setSelectedId] = useState<number>(38);
  const currentIdx = Math.max(
    0,
    REFERRAL_CARD_VARIANTS.findIndex((v) => v.id === selectedId)
  );
  const current = REFERRAL_CARD_VARIANTS[currentIdx] ?? REFERRAL_CARD_VARIANTS[0];

  const step = (delta: number) => {
    const nextIdx =
      (currentIdx + delta + REFERRAL_CARD_VARIANTS.length) % REFERRAL_CARD_VARIANTS.length;
    setSelectedId(REFERRAL_CARD_VARIANTS[nextIdx].id);
  };

  return (
    <div className="rc20-wrap">
      <div className="rc20-bar">
        <div className="rc20-bar-meta">
          <span className="rc20-badge">
            {REFERRAL_CARD_VARIANTS.length} COUNTER STAND &amp; CARD DESIGNS
          </span>
          <strong className="rc20-title">{current.title}</strong>
          <span className="rc20-vibe">{current.vibe}</span>
        </div>
        <div className="rc20-bar-actions">
          <button type="button" className="rc20-ctl" onClick={() => step(-1)}>
            Prev
          </button>
          <button type="button" className="rc20-ctl" onClick={() => step(1)}>
            Next
          </button>
        </div>
      </div>

      {/* Large Selected Spread Preview */}
      <div className="rc20-stage">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img decoding="async" loading="lazy"
          key={current.image}
          src={current.image}
          alt={`${current.title} — Front and back 4x6 referral card with QR code`}
          className="rc20-hero-img"
        />
        <p className="rc20-caption">
          {current.id === 39 || current.id === 40
            ? "Matching 3.5×2″ matte charcoal business cards with QR code to lastingpaws.example · Hand-engraved in Schaumburg, Illinois"
            : current.id === 37 || current.id === 38
            ? "Solid American walnut counter stand + 4×6″ display & 3.5×2″ take-home cards · Hand-engraved in Schaumburg, Illinois"
            : "Front and back, 4×6″ with QR code to lastingpaws.example · Hand-engraved in Schaumburg, Illinois"}
        </p>
      </div>

      {/* All 20 Clickable Thumbnail Cards */}
      <div className="rc20-grid" role="tablist" aria-label="20 referral card concepts">
        {REFERRAL_CARD_VARIANTS.map((v) => {
          const isSelected = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              className={`rc20-thumb-card${isSelected ? " is-active" : ""}`}
              onClick={() => setSelectedId(v.id)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img decoding="async" src={v.image} alt={v.title} className="rc20-thumb-img" loading="lazy" />
              <span className="rc20-thumb-label">{v.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

