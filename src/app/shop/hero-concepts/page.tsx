"use client";

import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";

interface HeroConcept {
  id: string;
  title: string;
  subtitle: string;
  image: string;
}

const CONCEPTS: HeroConcept[] = [
  {
    id: "01",
    title: "Architectural Engraving Blueprint Split",
    subtitle:
      "Deep charcoal panel with subtle gold wood-grain contours, 1px gold divider, and delicate technical callouts pointing to Stepped Clay Recess, Glass Fur Chamber, and Aged Brass Hook.",
    image: "/images/hero-concepts/hero_engraving_01.jpg",
  },
  {
    id: "02",
    title: "Laser-Charred Walnut Slab Split",
    subtitle:
      "Dark American black walnut left slab with recessed cream-and-gold headline lettering, separated by a brushed antique-brass inlay strip from the unobstructed hanging video.",
    image: "/images/hero-concepts/hero_engraving_02.jpg",
  },
  {
    id: "03",
    title: "Live Laser-Etch Beam Divider",
    subtitle:
      "Edge-to-edge split where the vertical divider is a razor-thin warm amber laser-engraving hairline beam with an artisanal ember pinpoint along the seam.",
    image: "/images/hero-concepts/hero_engraving_03.jpg",
  },
  {
    id: "04",
    title: "Craftsman Bench + Engraved Brass Ruler Footer",
    subtitle:
      "42/58 split anchored full-width by a precision engraved brass-and-charcoal ruler bar (0″–12″ ticks + 0.05mm laser precision workshop specs).",
    image: "/images/hero-concepts/hero_engraving_04.jpg",
  },
  {
    id: "05",
    title: "Stepped Laser-Cut Layered Frame",
    subtitle:
      "Echoes the Keepsake Case's own 4 stacked birch/walnut layers by framing the video inside 4 concentric stepped walnut, charcoal, and gold borders.",
    image: "/images/hero-concepts/hero_engraving_05.jpg",
  },
  {
    id: "06",
    title: "Dual-Story Split (Laser Inset + Finished Video)",
    subtitle:
      "Pairs a macro laser-engraving workshop inset (01 · Engraved to your approved proof) on the left with your Biscuit hanging video (02 · Finished & ready to hang) on the right.",
    image: "/images/hero-concepts/hero_engraving_06.jpg",
  },
  {
    id: "07",
    title: "Scaled Engraving Proof Card Overlap",
    subtitle:
      "Bridges a flat vector Scaled Laser Proof Sheet Card (8.0 IN × 10.0 IN, Clay Disc Ø 3.8″, Proof Approved) across the bottom of the vertical seam.",
    image: "/images/hero-concepts/hero_engraving_07.jpg",
  },
  {
    id: "08",
    title: "Full-Bleed Film + Engraved Bronze Nameplate Bar",
    subtitle:
      "Unobstructed full-bleed hanging video above paired with a brushed dark charcoal & antique-gold engraved plaque bar with double hairline frame and corner pins.",
    image: "/images/hero-concepts/hero_engraving_08.jpg",
  },
  {
    id: "09",
    title: "Split Wall + Vertical Material Swatch Spine",
    subtitle:
      "Runs a crisp vertical 4-swatch Workshop Material Spine (American Walnut, Hard Maple, Baltic Birch, Natural Slate) down the seam between copy and video.",
    image: "/images/hero-concepts/hero_engraving_09.jpg",
  },
  {
    id: "10",
    title: "Feathered Darkroom Gallery + Fine Line-Engraved Motif",
    subtitle:
      "Softly feathers Evening Charcoal into the warm video wall with a 10% antique-gold copperplate/laser-engraved watermark and minimal 3-step craft footer.",
    image: "/images/hero-concepts/hero_engraving_10.jpg",
  },
];

export default function HeroConceptsPage() {
  const [view, setView] = useState<"single" | "grid">("single");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % CONCEPTS.length));
      }
      if (e.key === "ArrowLeft") {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + CONCEPTS.length) % CONCEPTS.length
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex]);

  const activeLightbox = lightboxIndex !== null ? CONCEPTS[lightboxIndex] : null;

  return (
    <>
      <SiteHeader />
      <main id="main" style={{ paddingTop: 28, paddingBottom: 96 }}>
        <div className="wrap">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 16,
              marginBottom: 20,
              paddingBottom: 18,
              borderBottom: "1px solid var(--line)",
            }}
          >
            <div>
              <span
                style={{
                  display: "inline-block",
                  marginBottom: 6,
                  fontFamily: "var(--display)",
                  fontSize: "0.8rem",
                  fontWeight: 800,
                  letterSpacing: "0.14em",
                  textTransform: "uppercase",
                  color: "var(--yellow)",
                }}
              >
                Nano Banana Studio · /shop Hero Video Concepts
              </span>
              <h1 style={{ fontSize: "clamp(2rem, 4.2vw, 3.2rem)", margin: "0 0 8px" }}>
                10 ENGRAVING <span style={{ color: "var(--yellow)" }}>HERO CONCEPTS</span>
              </h1>
              <p className="lede narrow" style={{ margin: 0 }}>
                Click any mockup to inspect fullscreen (use Left / Right arrows to flip through).
                Tell me which number — or mix of details — to build live around your looping video.
              </p>
            </div>

            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <button
                type="button"
                className="pill-btn"
                aria-pressed={view === "single"}
                onClick={() => setView("single")}
              >
                Full Width
              </button>
              <button
                type="button"
                className="pill-btn"
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                2-Up Compare
              </button>
              <PawLink href="/shop" className="btn btn-ghost btn-sm">
                Back to /shop
              </PawLink>
            </div>
          </div>

          {/* Quick jump pills */}
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 26,
            }}
          >
            {CONCEPTS.map((c) => (
              <a
                key={c.id}
                href={`#concept-${c.id}`}
                style={{
                  padding: "6px 10px",
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  color: "var(--on-bg-soft)",
                  fontFamily: "var(--display)",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                }}
              >
                {c.id} · {c.title.split("(")[0].trim()}
              </a>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                view === "grid" ? "repeat(auto-fit, minmax(520px, 1fr))" : "1fr",
              gap: 28,
            }}
          >
            {CONCEPTS.map((c, idx) => (
              <article
                key={c.id}
                id={`concept-${c.id}`}
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--line)",
                  borderTop: "2px solid var(--yellow)",
                  scrollMarginTop: 96,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "14px 18px",
                    borderBottom: "1px solid var(--line)",
                  }}
                >
                  <div>
                    <span
                      style={{
                        fontFamily: "var(--display)",
                        fontSize: "0.86rem",
                        fontWeight: 800,
                        letterSpacing: "0.1em",
                        color: "var(--yellow)",
                        marginRight: 10,
                      }}
                    >
                      OPTION {c.id}
                    </span>
                    <strong
                      style={{
                        fontFamily: "var(--display)",
                        fontSize: "1.22rem",
                        letterSpacing: "0.05em",
                        textTransform: "uppercase",
                        color: "var(--on-bg)",
                      }}
                    >
                      {c.title}
                    </strong>
                    <p
                      style={{
                        margin: "5px 0 0",
                        fontSize: "0.88rem",
                        color: "var(--on-bg-soft)",
                        maxWidth: "82ch",
                      }}
                    >
                      {c.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setLightboxIndex(idx)}
                  >
                    Fullscreen
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: 0,
                    border: 0,
                    background: "#141715",
                    cursor: "zoom-in",
                  }}
                  aria-label={`Open Option ${c.id} fullscreen`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src={c.image}
                    alt={`Option ${c.id} — ${c.title}`}
                    style={{ width: "100%", height: "auto", display: "block" }}
                    loading={idx < 2 ? "eager" : "lazy"}
                  />
                </button>
              </article>
            ))}
          </div>
        </div>
      </main>

      {activeLightbox && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Option ${activeLightbox.id} fullscreen preview`}
          onClick={() => setLightboxIndex(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 2000,
            background: "rgba(12, 14, 13, 0.94)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 1480,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <div>
                <span
                  style={{
                    fontFamily: "var(--display)",
                    fontSize: "0.9rem",
                    fontWeight: 800,
                    letterSpacing: "0.1em",
                    color: "var(--yellow)",
                    marginRight: 10,
                  }}
                >
                  OPTION {activeLightbox.id} / 10
                </span>
                <strong
                  style={{
                    fontFamily: "var(--display)",
                    fontSize: "1.25rem",
                    letterSpacing: "0.05em",
                    textTransform: "uppercase",
                    color: "var(--on-bg)",
                  }}
                >
                  {activeLightbox.title}
                </strong>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex - 1 + CONCEPTS.length) % CONCEPTS.length)
                  }
                >
                  Prev
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setLightboxIndex((lightboxIndex + 1) % CONCEPTS.length)}
                >
                  Next
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setLightboxIndex(null)}
                >
                  Close
                </button>
              </div>
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img decoding="async"
              src={activeLightbox.image}
              alt={`Option ${activeLightbox.id} — ${activeLightbox.title}`}
              style={{
                width: "100%",
                maxHeight: "82vh",
                objectFit: "contain",
                border: "1px solid var(--line)",
                background: "#141715",
              }}
            />
          </div>
        </div>
      )}

      <SiteFooter />
    </>
  );
}

