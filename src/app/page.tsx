import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { LiveHomeHero } from "@/components/LiveHomeHero";
import { HomeKeepsakesCatalog } from "@/components/HomeKeepsakesCatalog";
import { KeepingThemGuide } from "@/components/KeepingThemGuide";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://lastingpaws.example/#business",
  name: "Lasting Paws",
  description:
    "Hand-engraved pet memorial keepsakes — cases that hold a clay paw print, a lock of fur and the collar together, plus plaques, ornaments and engraved tags.",
  url: "https://lastingpaws.example/",
  image: "https://lastingpaws.example/og-image.png",
  email: "hello@lastingpaws.example",
  telephone: "+1-000-000-0000",
  priceRange: "$18–$110",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Schaumburg",
    addressRegion: "IL",
    postalCode: "60173",
    addressCountry: "US",
  },
  areaServed: [
    { "@type": "City", name: "Palatine" },
    { "@type": "City", name: "Arlington Heights" },
    { "@type": "City", name: "Schaumburg" },
    { "@type": "City", name: "Inverness" },
    { "@type": "City", name: "Rolling Meadows" },
    { "@type": "City", name: "Barrington" },
    { "@type": "AdministrativeArea", name: "Chicago metropolitan area" },
    { "@type": "Country", name: "United States" },
  ],
  knowsAbout: [
    "pet memorial keepsakes",
    "laser engraving",
    "clay paw print frames",
    "pet loss",
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessSchema) }}
      />

      <SiteHeader />

      <main id="main">
        <LiveHomeHero />

        <KeepingThemGuide />

        <HomeKeepsakesCatalog />

        <div className="quote-band">
          <div className="wrap">
            <blockquote>
              They leave paw prints on our hearts.
            </blockquote>
            <p>Gone from our side, never from our memory.</p>
          </div>
        </div>

        <section id="how">
          <div className="wrap">
            <div className="how-head">
              <div>
                <h2 style={{ marginBottom: 0 }}>
                  Three steps. <span className="accent-gold">Proof first.</span>
                </h2>
              </div>
              <PawLink className="btn btn-primary" href="/order">
                Start your keepsake
              </PawLink>
            </div>

            <div className="how-steps-grid">
              <div className="how-step-card">
                <div className="how-step-top">
                  <span className="how-step-num">01</span>
                  <span className="how-step-tag">50% deposit locks spot</span>
                </div>
                <h3>Tell us about them</h3>
                <p>
                  Pick a piece on our{" "}
                  <PawLink href="/order" style={{ color: "var(--yellow)", fontWeight: 600 }}>
                    order page
                  </PawLink>{" "}
                  and tell us their name, their dates, and what you have — a print, fur, a
                  collar, a photo. A 50% deposit reserves your workshop spot and is 100% refundable
                  before proof approval.
                </p>
              </div>

              <div className="how-step-card is-accent">
                <div className="how-step-top">
                  <span className="how-step-num">02</span>
                  <span className="how-step-tag">Within 1 day</span>
                </div>
                <h3>Approve your scaled proof</h3>
                <p>
                  We email a scaled proof of the exact layout. Change the wording as many times
                  as you like. The remaining 50% balance is due only when you approve — nothing is
                  cut until you say go.
                </p>
              </div>

              <div className="how-step-card">
                <div className="how-step-top">
                  <span className="how-step-num">03</span>
                  <span className="how-step-tag">5–7 business days</span>
                </div>
                <h3>Engraved in Schaumburg</h3>
                <p>
                  Hand-cut, assembled and padded for shipping anywhere in the US. Local pickup in
                  Schaumburg if you&rsquo;d rather not wait.
                </p>
              </div>
            </div>

            <div className="how-tips-grid">
              <div className="how-tip">
                <span className="how-tip-kicker">Photos</span>
                <h3>What makes a good photo</h3>
                <p>
                  The laser reads contrast, not color or megapixels. Daylight, face filling the
                  frame, eyes visible. Dark dog on a dark couch? Send it anyway and we&rsquo;ll
                  tell you honestly.
                </p>
              </div>
              <div className="how-tip">
                <span className="how-tip-kicker">Clay prints</span>
                <h3>Sending us a clay print</h3>
                <p>
                  Don&rsquo;t mail it unless you want to. A phone photo beside a ruler is enough
                  to cut the recess to fit. Send it and it comes back set into the piece.
                </p>
              </div>
              <div className="how-tip">
                <span className="how-tip-kicker">Fur clippings</span>
                <h3>How much fur to send</h3>
                <p>
                  A lock the thickness of a pencil is plenty. We use part, seal it behind glass
                  and return the rest. If it&rsquo;s all you have, say so — we&rsquo;ll take extra
                  care.
                </p>
              </div>
            </div>
          </div>
        </section>

      </main>

      <SiteFooter />
    </>
  );
}

