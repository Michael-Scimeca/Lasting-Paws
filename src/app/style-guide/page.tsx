import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StoryCalloutCard } from "@/components/StoryCalloutCard";
import { BlobMaskedImage } from "@/components/BlobMaskedImage";
import { OrderForm } from "@/components/OrderForm";
import { WaxSealBrandGallery } from "@/components/WaxSealBrandGallery";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Style Guide — Lasting Paws Design System",
  description:
    "Live visual style guide for Lasting Paws: Evening palette tokens, typography, flat components, and the editorial gold story card.",
  robots: { index: false, follow: false },
};

const PALETTE_TOKENS = [
  { token: "--bg", hex: "#1F2321", name: "Evening Charcoal", role: "Main page & header canvas" },
  { token: "--surface", hex: "#282D2A", name: "Deep Moss Slate", role: "Panels, inputs & open FAQ" },
  { token: "--line", hex: "#343935", name: "Muted Slate Line", role: "Subtle 1px borders" },
  { token: "--on-bg", hex: "#EDE4D6", name: "Warm Cream", role: "Primary headings & text" },
  { token: "--on-bg-soft", hex: "#B9B0A2", name: "Warm Taupe", role: "Body copy & muted notes" },
  { token: "--yellow", hex: "#B8924A", name: "Burnished Gold", role: "Story cards, CTAs & highlights" },
  { token: "--mint", hex: "#8FA38E", name: "Dusty Sage", role: "Secondary accent, badges & links" },
  { token: "--paw-btn-color", hex: "#E6A93F", name: "Honey Gold", role: "Tablet/mobile dog paw nav" },
  { token: "--nav-bg", hex: "#111111", name: "Matte Obsidian", role: "Slide-out nav drawer" },
];

export default async function StyleGuidePage() {
  await requireAdmin("/style-guide");
  return (
    <>
      <SiteHeader metaLabel="Design System & Style Guide" />

      <main id="main">
        <section className="hero" style={{ paddingBottom: 44 }}>
          <div className="wrap">
            <h1>
              Lasting Paws <span className="accent-gold">Style Guide</span>
            </h1>
            <p className="lede">
              100% flat, `0px` corner radius, warm Evening charcoal ground, burnished gold &amp;
              dusty sage accents, crisp rectangular photography, and high-contrast editorial story
              blocks.
            </p>
          </div>
        </section>

        {/* Official Wax Seal & Brass Stamp Crests (10 Options — HD + Print-Ready Vector SVG) */}
        <WaxSealBrandGallery />

        {/* Color Tokens */}
        <section style={{ paddingTop: 20 }}>
          <div className="wrap">
            <h2 style={{ marginBottom: 28 }}>Evening Palette</h2>
            <div className="grid cols-3">
              {PALETTE_TOKENS.map((c) => (
                <div
                  key={c.token}
                  style={{
                    background: "var(--surface)",
                    border: "1px solid var(--line)",
                    padding: 18,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      height: 84,
                      background: `var(${c.token}, ${c.hex})`,
                      border: "1px solid rgba(255,255,255,0.08)",
                    }}
                  />
                  <div>
                    <h3 style={{ margin: "0 0 4px", fontSize: "1.35rem" }}>{c.name}</h3>
                    <p style={{ margin: "0 0 4px", fontSize: "0.86rem", color: "var(--on-bg-soft)" }}>
                      {c.role}
                    </p>
                    <code style={{ fontSize: "0.82rem", color: "var(--yellow)" }}>
                      {c.token}: {c.hex}
                    </code>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Editorial Story Callout Card */}
        <section id="story-cards">
          <div className="wrap">
            <h2 style={{ marginBottom: 14 }}>Gold Story Callout Block</h2>
            <p className="lede" style={{ marginBottom: 34 }}>
              Woven directly into 3-column product grids to break rhythm with human voice and warm
              solid color. Built with <code>&lt;StoryCalloutCard /&gt;</code> (<code>.story-card</code>).
            </p>

            <div className="grid cols-3">
              <StoryCalloutCard
                tone="gold"
                eyebrow="Why we make these"
                quote="“The clay print stays in the paper bag it came home in — kept in a drawer for months.”"
                note="We cut the recess to fit your clinic’s exact disc."
              />
              <StoryCalloutCard
                tone="sage"
                eyebrow="Free proof first"
                quote="“Nothing is laser-cut until you approve the exact scaled proof.”"
                note="Change the wording or font as many times as you need — zero payment up front."
              />
              <StoryCalloutCard
                tone="surface"
                eyebrow="Schaumburg, Illinois"
                quote="“Engraved into real wood, natural slate, leather & anodized metal.”"
                note="Never printed, painted, or glued on — made to stay legible for decades."
              />
            </div>
          </div>
        </section>

        {/* Typography & Buttons */}
        <section>
          <div className="wrap">
            <h2 style={{ marginBottom: 28 }}>Type Scale &amp; Flat Buttons</h2>
            <div className="grid cols-2" style={{ gap: 40 }}>
              <div style={{ background: "var(--surface)", border: "1px solid var(--line)", padding: 32 }}>
                <h1 style={{ fontSize: "clamp(2.4rem, 4.4vw, 3.6rem)", marginBottom: 12 }}>
                  Barlow Condensed 900
                </h1>
                <h2 style={{ fontSize: "2rem", marginBottom: 12 }}>Section Heading Uppercase</h2>
                <h3 style={{ fontSize: "1.45rem", marginBottom: 14 }}>Card Title Heading</h3>
                <p style={{ margin: 0, color: "var(--on-bg-soft)" }}>
                  Open Sans body copy at 16px / 1.65 line-height in Warm Taupe (`--on-bg-soft`) for
                  calm, easy reading on dark Evening charcoal.
                </p>
              </div>
              <div style={{ background: "var(--surface)", border: "1px solid var(--line)", padding: 32 }}>
                <div className="cta-row" style={{ marginTop: 0 }}>
                  <a className="btn btn-primary" href="#order-preview">
                    Primary Gold CTA
                  </a>
                  <a className="btn btn-ghost" href="#story-cards">
                    Secondary Slate CTA
                  </a>
                </div>
                <div style={{ display: "flex", gap: 12, marginTop: 28, flexWrap: "wrap" }}>
                  <span className="price" style={{ padding: "5px 14px", background: "var(--cyan)", color: "#1F2321", fontFamily: "var(--display)", fontWeight: 900, fontSize: "1.25rem" }}>
                    $38
                  </span>
                  <span className="price" style={{ padding: "5px 14px", background: "var(--yellow)", color: "#1F2321", fontFamily: "var(--display)", fontWeight: 900, fontSize: "1.25rem" }}>
                    $48
                  </span>
                  <span className="price" style={{ padding: "5px 14px", background: "var(--mint)", color: "#1F2321", fontFamily: "var(--display)", fontWeight: 900, fontSize: "1.25rem" }}>
                    FROM $68
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Card + Story Card + Bordered FAQ */}
        <section>
          <div className="wrap">
            <h2 style={{ marginBottom: 28 }}>Flat Cards &amp; Accordions</h2>
            <div className="grid cols-3">
              <article className="card">
                <BlobMaskedImage
                  src="/images/keepsake-case.webp"
                  alt="The Keepsake Case"
                  bubbleText="OUR MAIN PIECE"
                  bubbleShadow="orange"
                />
                <h3>The Keepsake Case</h3>
                <p>Flat `0px` rectangular photography with zero mask or shadow and flat badge.</p>
                <p className="meta">8×10″ or 10×12″ · maple or walnut</p>
                <div className="price">from $68</div>
              </article>

              <StoryCalloutCard />

              <div>
                <details className="faq-item">
                  <summary>Gold Bottom-Border FAQ Accordion</summary>
                  <p>
                    Clean flat row with a single <code>1px solid var(--yellow)</code> gold bottom
                    border and zero box outline.
                  </p>
                </details>
                <details className="faq-item">
                  <summary>Collapsed FAQ Question</summary>
                  <p>Clean flat disclosure row with instant focus and hover feedback.</p>
                </details>
              </div>
            </div>
          </div>
        </section>

        {/* Visual Product Dropdown Form */}
        <section id="order-preview">
          <div className="wrap narrow">
            <h2>Order &amp; Free Proof Form</h2>
            <OrderForm compact />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

