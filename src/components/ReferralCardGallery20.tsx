"use client";

import { useState } from "react";

export interface ReferralCardVariant {
  id: number;
  title: string;
  vibe: string;
  image: string;
}

export const REFERRAL_CARD_VARIANTS: ReferralCardVariant[] = [
  { id: 33, title: "33 · Two-Ring Charcoal Impress + Logo", vibe: "Pure matte charcoal cotton, two blind-impressed rings, white clay paw & Lasting Paws collar tag logo", image: "/images/referral-cards/card-33.jpg?v=2" },
  { id: 34, title: "34 · Deep Two-Ring Charcoal Impress", vibe: "Crisp raking-light two-ring charcoal blind-debossed recess cradling the white clay paw", image: "/images/referral-cards/card-34.jpg" },
  { id: 35, title: "35 · Wide Two-Ring Charcoal Impress", vibe: "Generously spaced two-ring matte charcoal impression with balanced centered back letter", image: "/images/referral-cards/card-35.jpg" },
  { id: 36, title: "36 · Centered Two-Ring Charcoal Impress", vibe: "Centered two-ring matte charcoal blind-debossed paw medallion above the serif headline", image: "/images/referral-cards/card-36.jpg" },
  { id: 27, title: "27 · Charcoal Stepped Circle Depth", vibe: "Pure 3-ring concentric circular depth recessed into matte charcoal around the white clay paw", image: "/images/referral-cards/card-27.jpg" },
  { id: 28, title: "28 · Hard Maple Circle Depth Rings", vibe: "3 stepped circular maple birch rings inset directly into the charcoal card with white clay paw", image: "/images/referral-cards/card-28.jpg" },
  { id: 29, title: "29 · Gold-Bevel Concentric Circle Depth", vibe: "4 concentric charcoal rings with gilded antique-gold bevel edges framing the white clay paw", image: "/images/referral-cards/card-29.jpg" },
  { id: 30, title: "30 · American Walnut Circle Depth", vibe: "Rich dark walnut 3-ring circular stepped recess directly on the charcoal card with white clay paw", image: "/images/referral-cards/card-30.jpg" },
  { id: 31, title: "31 · Headline Above Circular Paw Recess", vibe: "Serif headline upper-left balanced by the 3-ring maple circular clay paw medallion lower-right", image: "/images/referral-cards/card-31.jpg" },
  { id: 32, title: "32 · Split Maple & Charcoal Circle Depth", vibe: "Half hard-maple top with deep 3-ring circular clay paw recess divided by gold foil over charcoal", image: "/images/referral-cards/card-32.jpg" },
  { id: 21, title: "21 · White Clay Paw Beside Charcoal Card", vibe: "Real white clay paw disc resting beside #08 matte charcoal & gold referral card", image: "/images/referral-cards/card-21.jpg" },
  { id: 22, title: "22 · White Clay Paw Inset on Card Front", vibe: "Front features the white clay paw print in stepped birch wood above the headline", image: "/images/referral-cards/card-22.jpg" },
  { id: 23, title: "23 · White Clay Paw Resting on Front Corner", vibe: "Tactile white clay paw print resting right on the upper corner of the matte charcoal card", image: "/images/referral-cards/card-23.jpg" },
  { id: 24, title: "24 · Stepped Wood Recess + Clay Paw & Cards", vibe: "Real stepped birch wood recess holding the white clay paw alongside front & QR back", image: "/images/referral-cards/card-24.jpg" },
  { id: 25, title: "25 · Sympathy Envelope + White Clay Paw", vibe: "Open warm cream sympathy envelope paired with the charcoal QR card & white clay paw", image: "/images/referral-cards/card-25.jpg" },
  { id: 26, title: "26 · Embossed White Paw + Real Clay Disc", vibe: "Cream-embossed paw emblem on charcoal front with the real white clay disc between cards", image: "/images/referral-cards/card-26.jpg" },
  { id: 8, title: "08 · Subtle Debossed Paw Corners (Original)", vibe: "Tone-on-tone debossed paw corners with gold left bar & quiet typography", image: "/images/referral-cards/card-08.jpg" },
  { id: 1, title: "01 · Evening Charcoal & Gold Foil", vibe: "Deep matte charcoal stock, gold foil paw mark, cream-and-charcoal QR", image: "/images/referral-cards/card-01.jpg" },
  { id: 2, title: "02 · Charcoal Front / Cream Back", vibe: "High-contrast split stock: dark front with gold paw, warm cream letter back", image: "/images/referral-cards/card-02.jpg" },
  { id: 3, title: "03 · Botanical Sage & Gold Border", vibe: "Charcoal stock framed with muted sage corner sprigs & fine gold hairline", image: "/images/referral-cards/card-03.jpg" },
  { id: 4, title: "04 · Uncoated Cream Modern", vibe: "Warm uncoated cotton cream stock with charcoal serif & antique gold accents", image: "/images/referral-cards/card-04.jpg" },
  { id: 5, title: "05 · Gold Foil Letterpress Arch", vibe: "Slender geometric gold arch framing the paw mark on matte charcoal", image: "/images/referral-cards/card-05.jpg" },
  { id: 6, title: "06 · Sage Linen & Charcoal Back", vibe: "Muted sage textured linen front paired with deep charcoal back & cream QR", image: "/images/referral-cards/card-06.jpg" },
  { id: 7, title: "07 · Architectural Swiss Grid", vibe: "Zero-radius editorial grid with fine gold rules & two-tone uppercase display", image: "/images/referral-cards/card-07.jpg" },
  { id: 9, title: "09 · Charcoal & Gold Spine Band", vibe: "Warm cream card with a bold dark charcoal + gold vertical spine band", image: "/images/referral-cards/card-09.jpg" },
  { id: 10, title: "10 · Double-Rule Classic Sympathy", vibe: "Matte charcoal framed with classic double gold hairline rules & sage italic note", image: "/images/referral-cards/card-10.jpg" },
  { id: 11, title: "11 · Workshop Photo Strip Front", vibe: "Serene keepsake box photograph inset on matte charcoal front + QR back", image: "/images/referral-cards/card-11.jpg" },
  { id: 12, title: "12 · Gold Corner Crop Brackets", vibe: "Minimalist charcoal stationery framed by thin antique gold L-brackets", image: "/images/referral-cards/card-12.jpg" },
  { id: 13, title: "13 · Slate Texture + Gold Seal", vibe: "Tactile dark slate cardstock with a circular gold stamped paw emblem", image: "/images/referral-cards/card-13.jpg" },
  { id: 14, title: "14 · Cream Front / Muted Sage Back", vibe: "Warm uncoated cream front paired with serene muted sage back & dark QR", image: "/images/referral-cards/card-14.jpg" },
  { id: 15, title: "15 · Vertical Gold Thread", vibe: "Fine centered vertical gold line connecting paw mark, quote & wordmark", image: "/images/referral-cards/card-15.jpg" },
  { id: 16, title: "16 · Minimalist Monogram Crest", vibe: "Refined circular LP + paw gold crest on deep charcoal cotton stock", image: "/images/referral-cards/card-16.jpg" },
  { id: 17, title: "17 · Horizontal Split-Band", vibe: "Cream top & charcoal footer band on front, matching charcoal QR back", image: "/images/referral-cards/card-17.jpg" },
  { id: 18, title: "18 · Fine Botanical Sprig & Paw", vibe: "Delicate hand-drawn sage & gold wildflower sprig beside a small gold paw", image: "/images/referral-cards/card-18.jpg" },
  { id: 19, title: "19 · Brand Two-Tone Display Match", vibe: "Matches the website's bold condensed Cream + Gold two-tone headline style", image: "/images/referral-cards/card-19.jpg" },
  { id: 20, title: "20 · Ultra-Minimal Museum Cotton", vibe: "Borderless deep matte charcoal stock with wide negative space & tiny gold paw", image: "/images/referral-cards/card-20.jpg" },
];

export function ReferralCardGallery20() {
  const [selectedId, setSelectedId] = useState<number>(33);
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
            {REFERRAL_CARD_VARIANTS.length} REFERRAL CARD DESIGNS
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
        <img
          key={current.image}
          src={current.image}
          alt={`${current.title} — Front and back 4x6 referral card with QR code`}
          className="rc20-hero-img"
        />
        <p className="rc20-caption">
          Front and back, 4&times;6&Prime; with QR code to lastingpaws.example &middot; Hand-engraved in Schaumburg, Illinois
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
              <img src={v.image} alt={v.title} className="rc20-thumb-img" loading="lazy" />
              <span className="rc20-thumb-label">{v.title}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

