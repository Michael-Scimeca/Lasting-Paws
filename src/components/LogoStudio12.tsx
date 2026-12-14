"use client";

import { useState } from "react";
import {
  BrandLogo,
  LOGO_VARIANTS,
  LogoVariantId,
  WOOD_TAG_LIVE_VARIANTS,
  saveLogoVariant,
  useSelectedLogoVariant,
} from "./BrandLogo";
import { LogoCustomStudio } from "./LogoCustomStudio";

export interface NanoLogoConcept {
  id: number;
  name: string;
  vibe: string;
  image: string;
}

export const WOOD_TAG_NANO_BONUS: NanoLogoConcept[] = [
  { id: 650, name: "Bonus A · Two-Tone Birch & Walnut Tag (Render)", vibe: "Alternating gold & cream wood-swirl inlay layers inside hanging collar tag", image: "/images/logos/logo-65.jpg" },
  { id: 660, name: "Bonus B · Tilted Woodgrain Collar Tag (Render)", vibe: "Woodgrain arched collar tag swinging gently at 10° from its top brass split ring", image: "/images/logos/logo-66.jpg" },
];

export const WOOD_SWIRL_LOGO_CONCEPTS: NanoLogoConcept[] = [
  { id: 49, name: "49 · Classic Wood-Swirl Plaque", vibe: "Raw-edge gold plaque with flowing wood-knot swirls & centered paw cutout", image: "/images/logos/logo-49.jpg" },
  { id: 50, name: "50 · Fine Etched Swirl Plaque", vibe: "Delicate laser-etched wood swirls curving gracefully around a clean paw halo", image: "/images/logos/logo-50.jpg" },
  { id: 51, name: "51 · Bold Woodblock Swirl Plaque", vibe: "Chunky linocut wood-knot swirls engineered to stay crisp at favicon size", image: "/images/logos/logo-51.jpg" },
  { id: 52, name: "52 · Inverted Gold-Inlay Swirl Plaque", vibe: "Dark charcoal raw-edge plaque with gold wood-swirl lines & solid gold paw", image: "/images/logos/logo-52.jpg" },
  { id: 53, name: "53 · Dual-Tone Gold & Cream Swirl", vibe: "Alternating gold and cream layered wood-swirl bands around a charcoal paw", image: "/images/logos/logo-53.jpg" },
  { id: 54, name: "54 · Diagonal Cathedral Knot Plaque", vibe: "Sweeping diagonal wood-grain swirls & open oval knot parting around the paw", image: "/images/logos/logo-54.jpg" },
  { id: 55, name: "55 · Square Keepsake Wood-Swirl Plaque", vibe: "Balanced square raw-edge plaque with open organic wood knots & paw cutout", image: "/images/logos/logo-55.jpg" },
  { id: 56, name: "56 · Live-Edge Wood Slab Plaque", vibe: "Natural undulating live-edge slab with carved wood swirls & centered paw", image: "/images/logos/logo-56.jpg" },
  { id: 57, name: "57 · Layered Slab Depth Swirl Plaque", vibe: "Offset double-layer plaque showing physical wood thickness + knot swirls", image: "/images/logos/logo-57.jpg" },
  { id: 58, name: "58 · Wood-Swirl Plaque + Single-Line", vibe: "Raw-edge wood-swirl plaque beside horizontal single-line LASTING PAWS", image: "/images/logos/logo-58.jpg" },
  { id: 59, name: "59 · Minimal Corner-Swirl Plaque", vibe: "Restrained organic wood-swirl arcs hugging corners around a bold paw cutout", image: "/images/logos/logo-59.jpg" },
  { id: 60, name: "60 · Wood-Swirl Plaque + Hand-Engraved", vibe: "Raw-edge wood-swirl plaque beside stacked LASTING PAWS & HAND-ENGRAVED subline", image: "/images/logos/logo-60.jpg" },
];

export const LAYERED_DEPTH_LOGO_CONCEPTS: NanoLogoConcept[] = [
  { id: 37, name: "37 · Topo-Layered Brass Collar Tag", vibe: "Arched brass collar tag carved with flowing topographic contour lines & paw cutout", image: "/images/logos/logo-37.jpg" },
  { id: 38, name: "38 · Concentric Depth-Cut Paw", vibe: "Paw print built from 5 nested concentric relief contour rings like stacked wood layers", image: "/images/logos/logo-38.jpg" },
  { id: 39, name: "39 · Stacked Elevation Collar Tag", vibe: "4 stepped concentric laser-cut tag outlines stepping down to a recessed gold paw", image: "/images/logos/logo-39.jpg" },
  { id: 40, name: "40 · Contour-Carved Round Medallion", vibe: "Circular brass pet ID medallion with flowing organic elevation waves around paw", image: "/images/logos/logo-40.jpg" },
  { id: 41, name: "41 · Multi-Layer Wood & Brass Tag", vibe: "Layered gold, cream & sage contour bands stepping inward around a paw cutout", image: "/images/logos/logo-41.jpg" },
  { id: 42, name: "42 · Topo Fingerprint Paw Emblem", vibe: "Paw print rendered in organic topographic wood-ring contour linework", image: "/images/logos/logo-42.jpg" },
  { id: 43, name: "43 · Shield Tag with Depth Contours", vibe: "Tapered shield-cut brass tag filled with flowing contour relief lines & paw cutout", image: "/images/logos/logo-43.jpg" },
  { id: 44, name: "44 · Octagon Relief Depth Tag", vibe: "Chamfered octagonal brass tag with concentric depth waves beside single-line lockup", image: "/images/logos/logo-44.jpg" },
  { id: 45, name: "45 · Layered Keepsake Frame & Tag", vibe: "Stepped laser-cut square shadowbox frame with concentric depth rings & hanging tag", image: "/images/logos/logo-45.jpg" },
  { id: 46, name: "46 · Ripple-Echo Paw Cutout Tag", vibe: "Minimalist brass collar tag with 4 concentric depth rings radiating from the paw", image: "/images/logos/logo-46.jpg" },
  { id: 47, name: "47 · Carved Canyon Elevation Plaque", vibe: "Rectangular engraved plaque of horizontal topographic layers parted by a gold paw", image: "/images/logos/logo-47.jpg" },
  { id: 48, name: "48 · Topo Brass Tag + Hand-Engraved", vibe: "Contour-layered brass collar tag with stacked LASTING PAWS & HAND-ENGRAVED subline", image: "/images/logos/logo-48.jpg" },
];

export const ENGRAVING_LOGO_CONCEPTS: NanoLogoConcept[] = [
  { id: 25, name: "25 · Brass Tag + Single-Line Lockup", vibe: "Classic arched brass tag with paw cutout beside horizontal LASTING PAWS", image: "/images/logos/logo-25.jpg" },
  { id: 26, name: "26 · Chamfered Octagon Tag", vibe: "Beveled octagonal antique gold tag with key ring & negative-space paw", image: "/images/logos/logo-26.jpg" },
  { id: 27, name: "27 · Double-Line Engraved Tag", vibe: "Hollow antique gold tag with fine engraved inner groove & solid gold paw", image: "/images/logos/logo-27.jpg" },
  { id: 28, name: "28 · Laser-Spark Brass Tag", vibe: "Hanging brass tag with a tiny cream laser-beam spark etching the top edge", image: "/images/logos/logo-28.jpg" },
  { id: 29, name: "29 · Round Engraved Coin Tag", vibe: "Circular antique gold pet ID disc with inner engraved ring & paw cutout", image: "/images/logos/logo-29.jpg" },
  { id: 30, name: "30 · Tilted Hanging Brass Tag", vibe: "Arched gold tag hanging at a gentle 12° tilt from its brass split ring", image: "/images/logos/logo-30.jpg" },
  { id: 31, name: "31 · Bone-Shaped Engraved Tag", vibe: "Minimalist flat antique gold dog-bone tag with ring & negative-space paw", image: "/images/logos/logo-31.jpg" },
  { id: 32, name: "32 · Shield-Cut Collar Tag", vibe: "Tapered crest-shaped hanging brass tag with fine engraved inner border", image: "/images/logos/logo-32.jpg" },
  { id: 33, name: "33 · Woodgrain Etched Tag", vibe: "Arched gold tag with subtle horizontal laser-etched woodgrain behind paw", image: "/images/logos/logo-33.jpg" },
  { id: 34, name: "34 · Raw-Edge Slate Plaque", vibe: "Chipped slate plaque silhouette with clean engraved gold paw & wordmark", image: "/images/logos/logo-34.jpg" },
  { id: 35, name: "35 · Keepsake Frame + Collar Tag", vibe: "Square engraved keepsake frame icon with a collar tag hanging underneath", image: "/images/logos/logo-35.jpg" },
  { id: 36, name: "36 · Brass Tag + Hand-Engraved Subtext", vibe: "Arched brass collar tag beside stacked LASTING PAWS & HAND-ENGRAVED subline", image: "/images/logos/logo-36.jpg" },
];

export const NANO_LOGO_CONCEPTS: NanoLogoConcept[] = [
  { id: 22, name: "22 · Brass Collar Tag Cutout (Original)", vibe: "Minimalist hanging collar tag silhouette with cut-out paw + LASTING PAWS", image: "/images/logos/logo-22.jpg" },
  { id: 13, name: "13 · Paw + Heart Negative Space", vibe: "Gold paw mark whose main pad forms a subtle heart beside LASTING PAWS", image: "/images/logos/logo-13.jpg" },
  { id: 14, name: "14 · Dog & Cat Line-Art Emblem", vibe: "Continuous gold dog & cat profile silhouette framed beside LASTING PAWS", image: "/images/logos/logo-14.jpg" },
  { id: 15, name: "15 · Botanical Woodblock Crest", vibe: "Heirloom gold paw framed by sage olive sprigs above LASTING PAWS", image: "/images/logos/logo-15.jpg" },
  { id: 16, name: "16 · Circular Workshop Seal", vibe: "Double-ring gold workshop medallion seal + hand-engraved keepsakes lockup", image: "/images/logos/logo-16.jpg" },
  { id: 17, name: "17 · Architectural LP Monogram", vibe: "Geometric gold LP monogram with a negative-space paw + LASTING PAWS", image: "/images/logos/logo-17.jpg" },
  { id: 18, name: "18 · Paw & Golden Crescent Halo", vibe: "Serene gold paw cradled by a slender crescent arc & cream star", image: "/images/logos/logo-18.jpg" },
  { id: 19, name: "19 · Craftsman Shield Crest", vibe: "Flat architectural gold shield holding a crisp paw print beside LASTING PAWS", image: "/images/logos/logo-19.jpg" },
  { id: 20, name: "20 · Vintage Workshop Stamp", vibe: "Framed rectangular craft emblem with top paw & SCHAUMBURG, IL caption", image: "/images/logos/logo-20.jpg" },
  { id: 21, name: "21 · Precision Faceted Paw", vibe: "Angular laser-cut geometric antique gold paw mark beside LASTING PAWS", image: "/images/logos/logo-21.jpg" },
  { id: 23, name: "23 · Twin Paw Trail Flourish", vibe: "Two graduated gold paw prints stepping diagonally into LASTING PAWS", image: "/images/logos/logo-23.jpg" },
  { id: 24, name: "24 · Infinity Loop & Paw Mark", vibe: "Delicate continuous gold infinity mark cradling a small paw beside LASTING PAWS", image: "/images/logos/logo-24.jpg" },
];

export function LogoStudio12() {
  const activeVariant = useSelectedLogoVariant();
  const [appliedToast, setAppliedToast] = useState<number | null>(null);
  const [selectedConcept, setSelectedConcept] = useState<NanoLogoConcept | null>(null);

  const pickLogo = (id: LogoVariantId) => {
    saveLogoVariant(id);
    setAppliedToast(id);
    setTimeout(() => setAppliedToast((cur) => (cur === id ? null : cur)), 1800);
  };

  return (
    <section style={{ paddingTop: 16, paddingBottom: 88 }}>
      <div className="wrap">
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: "clamp(2.4rem, 4.8vw, 3.8rem)", marginBottom: 10 }}>
            Woodgrain Collar Tag &amp; <span className="accent-gold">Logo Studio</span>
          </h1>
          <p className="lede" style={{ maxWidth: 760, margin: 0 }}>
            Customize the exact sizes, tilt angle, woodgrain, spacing, and colors for both the{" "}
            <strong>left woodgrain tag</strong> and <strong>right wordmark</strong> — changes
            update your live navbar &amp; footer immediately.
          </p>
        </div>

        {/* Interactive Live Customizer for Left Tag + Right Text */}
        <LogoCustomStudio />

        {selectedConcept && (
          <div className="logo12-lightbox" role="region" aria-label="Selected logo concept">
            <div className="logo12-lightbox-head">
              <div>
                <strong>{selectedConcept.name}</strong>
                <span>{selectedConcept.vibe}</span>
              </div>
              <button
                type="button"
                className="rc20-ctl"
                onClick={() => setSelectedConcept(null)}
              >
                Close
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img decoding="async"
              src={selectedConcept.image}
              alt={selectedConcept.name}
              className="logo12-lightbox-img"
            />
          </div>
        )}

        {/* Part 1: NEW 12 Live Vector SVG Woodgrain Collar Tag Series (61-72) */}
        <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
          Woodgrain Collar Tag — Live SVG Series <span className="accent-gold">(61–72)</span>
        </h2>
        <p className="lede" style={{ maxWidth: 740, margin: "0 0 18px", fontSize: "0.96rem" }}>
          Click any card below to preview it <strong>live in the navbar and footer</strong> right now — crisp vector SVG synced to your live site colors.
        </p>
        <div className="logo12-grid">
          {WOOD_TAG_LIVE_VARIANTS.map((item) => {
            const isSelected = activeVariant === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isSelected ? " is-active" : ""}`}
                onClick={() => pickLogo(item.id)}
              >
                <div className="logo12-stage logo12-woodtag-stage">
                  <BrandLogo variant={item.id} scale="showcase" />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">
                      {appliedToast === item.id
                        ? "Applied ✓"
                        : isSelected
                        ? "Active in Header"
                        : "Use Logo"}
                    </span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Bonus Nano Banana Woodgrain Tag Renders */}
        <div style={{ marginTop: 32, marginBottom: 16 }}>
          <h3 style={{ fontSize: "clamp(1.2rem, 2.2vw, 1.5rem)", marginBottom: 6 }}>
            Bonus Nano Banana Woodgrain Tag Renders
          </h3>
        </div>
        <div className="logo12-grid">
          {WOOD_TAG_NANO_BONUS.map((item) => {
            const isExpanded = selectedConcept?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isExpanded ? " is-active" : ""}`}
                onClick={() => setSelectedConcept(isExpanded ? null : item)}
              >
                <div className="logo12-nano-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src={item.image}
                    alt={item.name}
                    className="logo12-nano-img"
                    loading="lazy"
                  />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">{isExpanded ? "Viewing" : "Inspect"}</span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Part 2: Wood-Swirl Plaque Series (49-60) */}
        <div style={{ marginTop: 56, marginBottom: 16 }}>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
            Wood-Swirl Plaque Series <span className="accent-gold">(49–60)</span>
          </h2>
        </div>
        <div className="logo12-grid">
          {WOOD_SWIRL_LOGO_CONCEPTS.map((item) => {
            const isExpanded = selectedConcept?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isExpanded ? " is-active" : ""}`}
                onClick={() => setSelectedConcept(isExpanded ? null : item)}
              >
                <div className="logo12-nano-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src={item.image}
                    alt={item.name}
                    className="logo12-nano-img"
                    loading="lazy"
                  />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">{isExpanded ? "Viewing" : "Inspect"}</span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Part 2: Layered Depth & Contour Series (37-48) */}
        <div style={{ marginTop: 56, marginBottom: 16 }}>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
            Layered Depth &amp; Contour Series <span className="accent-gold">(37–48)</span>
          </h2>
        </div>
        <div className="logo12-grid">
          {LAYERED_DEPTH_LOGO_CONCEPTS.map((item) => {
            const isExpanded = selectedConcept?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isExpanded ? " is-active" : ""}`}
                onClick={() => setSelectedConcept(isExpanded ? null : item)}
              >
                <div className="logo12-nano-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src={item.image}
                    alt={item.name}
                    className="logo12-nano-img"
                    loading="lazy"
                  />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">{isExpanded ? "Viewing" : "Inspect"}</span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Part 2: Engraved Tag & Craft Series (25-36) */}
        <div style={{ marginTop: 56, marginBottom: 16 }}>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
            Engraved Tag &amp; Craft Series <span className="accent-gold">(25–36)</span>
          </h2>
        </div>
        <div className="logo12-grid">
          {ENGRAVING_LOGO_CONCEPTS.map((item) => {
            const isExpanded = selectedConcept?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isExpanded ? " is-active" : ""}`}
                onClick={() => setSelectedConcept(isExpanded ? null : item)}
              >
                <div className="logo12-nano-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src={item.image}
                    alt={item.name}
                    className="logo12-nano-img"
                    loading="lazy"
                  />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">{isExpanded ? "Viewing" : "Inspect"}</span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Part 2: Previous Nano Banana Concepts (13-24) */}
        <div style={{ marginTop: 56, marginBottom: 16 }}>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
            Earlier Nano Banana Concepts <span className="accent-gold">(13–24)</span>
          </h2>
        </div>
        <div className="logo12-grid">
          {NANO_LOGO_CONCEPTS.map((item) => {
            const isExpanded = selectedConcept?.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isExpanded ? " is-active" : ""}`}
                onClick={() => setSelectedConcept(isExpanded ? null : item)}
              >
                <div className="logo12-nano-stage">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src={item.image}
                    alt={item.name}
                    className="logo12-nano-img"
                    loading="lazy"
                  />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">{isExpanded ? "Viewing" : "Inspect"}</span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>

        {/* Part 3: Live Vector Header Lockups (01-12) */}
        <div style={{ marginTop: 56, marginBottom: 16 }}>
          <h2 style={{ fontSize: "clamp(1.6rem, 3vw, 2.2rem)", marginBottom: 6 }}>
            Live Vector Header Lockups <span className="accent-gold">(01–12)</span>
          </h2>
        </div>
        <div className="logo12-grid">
          {LOGO_VARIANTS.map((item) => {
            const isSelected = activeVariant === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`logo12-card${isSelected ? " is-active" : ""}`}
                onClick={() => pickLogo(item.id)}
              >
                <div className="logo12-stage">
                  <BrandLogo variant={item.id} scale="showcase" />
                </div>
                <div className="logo12-meta">
                  <div className="logo12-meta-top">
                    <strong>{item.name}</strong>
                    <span className="logo12-pill">
                      {appliedToast === item.id
                        ? "Applied ✓"
                        : isSelected
                        ? "Active in Header"
                        : "Use Logo"}
                    </span>
                  </div>
                  <small>{item.vibe}</small>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
