import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { LiveHomeHero } from "@/components/LiveHomeHero";
import { HomeKeepsakesCatalog } from "@/components/HomeKeepsakesCatalog";
import { KeepingThemGuide } from "@/components/KeepingThemGuide";
import { KeepsakeRouter } from "@/components/KeepsakeRouter";
import { getAdminSettings } from "@/lib/admin/store";
import { priceRangeText } from "@/lib/pricing";
import { toPublicSettings } from "@/lib/publicSettings";
import { absoluteUrl, CONTACT_PHONE, SITE_URL } from "@/lib/site";
import { storeFacts } from "@/lib/storeFacts";

const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${SITE_URL}/#business`,
  name: "Lasting Paws",
  description:
    "Hand-engraved pet memorial keepsakes — cases that hold a clay paw print, a lock of fur and the collar together, plus plaques, ornaments and engraved tags.",
  url: `${SITE_URL}/`,
  image: absoluteUrl("/og-image.png"),
  ...(CONTACT_PHONE ? { telephone: CONTACT_PHONE } : {}),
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

export default async function HomePage() {
  const settings = toPublicSettings(await getAdminSettings());
  const facts = storeFacts(settings);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify({
            ...localBusinessSchema,
            email: settings.workshopEmail,
            priceRange: priceRangeText(settings),
          }) }}
      />

      <SiteHeader />

      <main id="main">
        <LiveHomeHero />

        <KeepingThemGuide />

        <section aria-label="Find the piece that fits what you have">
          <div className="wrap">
            <KeepsakeRouter
              selected={[]}
              mode="link"
              heading="What you need or have"
              intro="Tick whatever you have and we will show you what can be made from it."
            />
          </div>
        </section>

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
                  <span className="how-step-tag">{facts.depositTag}</span>
                </div>
                <h3>Tell us about them</h3>
                <p>
                  Pick a piece on our{" "}
                  <PawLink href="/order" style={{ color: "var(--yellow)", fontWeight: 600 }}>
                    order page
                  </PawLink>{" "}
                  and tell us their name, their dates, and what you have — a print, fur, a
                  collar, a photo. {facts.depositShort}
                </p>
              </div>

              <div className="how-step-card is-accent">
                <div className="how-step-top">
                  <span className="how-step-num">02</span>
                  <span className="how-step-tag">{settings.proofTurnaround}</span>
                </div>
                <h3>Approve your scaled proof</h3>
                <p>
                  We email a scaled proof of the exact layout. Change the wording as many times
                  as you like. {facts.balanceShort} Nothing is cut until you say go.
                </p>
              </div>

              <div className="how-step-card">
                <div className="how-step-top">
                  <span className="how-step-num">03</span>
                  <span className="how-step-tag">{facts.production}</span>
                </div>
                <h3>Engraved in Schaumburg</h3>
                <p>
                  Hand-cut, assembled and padded for shipping anywhere in the US.
                  {settings.localPickupEnabled && " Local pickup in Schaumburg if you’d rather not wait."}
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

        <section id="workshop" aria-label="How these are made">
          <div className="wrap">
            <div className="craft-head">
              <div>
                <span className="craft-eyebrow">The workshop</span>
                <h2 className="craft-title">
                  Made by one person.{" "}
                  <span className="accent-gold">One at a time.</span>
                </h2>
              </div>
              <p className="craft-lede">
                Every piece on this site is cut, sanded, assembled and finished by hand in a
                small workshop in Schaumburg, Illinois. Nothing is drop-shipped, nothing is
                printed overseas, and nobody else touches your pet&rsquo;s name but the person
                who cuts it.
              </p>
            </div>

            {/* Assembly video goes here once rendered — muted, looping, poster frame of the finished piece. */}

            <div className="how-tips-grid">
              <div className="how-tip">
                <span className="how-tip-kicker">The bench</span>
                <h3>My own laser, my own hands</h3>
                <p>
                  The engraver is mine and I run it myself. Settings get dialed in per board,
                  because maple, walnut and slate all burn differently. If a pass comes out
                  wrong, that board goes in the scrap bin and I cut another &mdash; you never
                  see it and you are never charged for it.
                </p>
              </div>
              <div className="how-tip">
                <span className="how-tip-kicker">The material</span>
                <h3>Solid hardwood, not veneer</h3>
                <p>
                  Kiln-dried hard maple and American black walnut, cut from real boards and
                  finished with hand-rubbed matte oil. Grain, color and figure vary from piece
                  to piece. That variation is the wood being wood &mdash; it is the reason no
                  two of these are identical.
                </p>
              </div>
              <div className="how-tip">
                <span className="how-tip-kicker">The standard</span>
                <h3>Nothing ships until it&rsquo;s right</h3>
                <p>
                  Each piece is assembled, inspected under light, and padded by hand before it
                  goes in the box. You get a scaled proof before anything is cut, and if a
                  finished piece is not right when it reaches you, I remake it and pay the
                  postage.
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

