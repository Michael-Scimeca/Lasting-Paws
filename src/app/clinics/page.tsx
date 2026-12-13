import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { ClinicAnswersLab10 } from "@/components/ClinicAnswersLab10";
import { ReferralCardGallery20 } from "@/components/ReferralCardGallery20";

export const metadata: Metadata = {
  title: "For veterinary teams",
  description:
    "A keepsake your practice can give families after a euthanasia. Clinic edition at wholesale, free referral cards, no referral fees, no client data, never in the room.",
};

const serviceSchema = {
  "@context": "https://schema.org",
  "@type": "Service",
  name: "Veterinary clinic keepsake program",
  provider: { "@id": "https://lastingpaws.example/#business" },
  serviceType: "Pet memorial keepsakes for veterinary practices",
  areaServed: { "@type": "AdministrativeArea", name: "Chicago metropolitan area" },
  description:
    "Free referral cards, wholesale clinic-edition keepsakes and remembrance-wall plates for veterinary practices. No referral fees, commissions or revenue share.",
  url: "https://lastingpaws.example/clinics",
};

export default function ClinicsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />

      <SiteHeader wrapClass="wrap wrap-clinics" />

      <main id="main">
        {/* 1. HERO: Value proposition + plain ask */}
        <section className="clinics-hero clinic">
          <div className="wrap wrap-clinics" style={{ maxWidth: "var(--site-max-w, 1620px)" }}>
            <div style={{ maxWidth: 1120 }}>
              <h1>
                You already give families the paw print.{" "}
                <span className="accent-gold">We make what it goes in.</span>
              </h1>
            </div>
          </div>
          <div className="wrap wrap-clinics clinic-grid" style={{ marginTop: 28 }}>
            <div>
              <p className="lede">
                Your team takes the clay impression and sends the family home holding it in a
                bag. Months later it is still in a drawer, because nothing was made to hold it.
              </p>
              <p>
                We give them somewhere to put it — with no risk to you, no extra work, and
                nothing that feels like selling in the room.
              </p>
              <ul className="ticks" style={{ marginTop: 22 }}>
                <li>Free referral cards, no prices on them, restocked whenever you ask</li>
                <li>A clinic edition you can gift under your own name, at wholesale</li>
                <li>
                  Cut to fit the clay disc <em>your</em> clinic actually makes
                </li>
                <li>One unconditional piece for your lobby or comfort room</li>
                <li>Thirty-day pilot, no contract, no exclusivity</li>
                <li>
                  <strong>No referral fees, commissions or revenue share — ever</strong>
                </li>
              </ul>
            </div>

            <div className="clinic-card" style={{ padding: 0, overflow: "hidden" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/referral-cards/card-33.jpg?v=2"
                alt="Lasting Paws 4x6 matte charcoal referral card with two-ring blind-impressed clay paw print and QR code"
                style={{ width: "100%", height: "auto", display: "block" }}
              />
              <div className="askbox" style={{ padding: "24px 26px 26px", marginTop: 0 }}>
                <h3 style={{ marginTop: 0 }}>
                  All we need is for you to put this <span className="accent-gold">on your counter.</span>
                </h3>
                <p>
                  We&rsquo;ll mail or drop off a free stack of fifty 4&times;6 cards in a small
                  wooden stand for your front desk or comfort room &mdash; no prices, no contracts,
                  no client data, and no extra work for your team.
                </p>
                <p style={{ marginBottom: 0 }}>
                  Families scan the QR code only when they&rsquo;re ready, and we cut every
                  keepsake in Schaumburg to fit the exact clay paw print your clinic already makes.
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 22 }}>
                  <a
                    className="btn btn-primary"
                    href="mailto:hello@lastingpaws.example?subject=Clinic%20counter%20cards"
                  >
                    Request free counter cards
                  </a>
                  <a className="btn btn-ghost" href="/referral-card.pdf" download>
                    Download printable PDF
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. THE PROGRAM: What clinics actually get */}
        <section>
          <div className="wrap wrap-clinics">
            <h2>
              Five parts. <span className="accent-gold">Take any of them, skip the rest.</span>
            </h2>

            <ol className="numbered" style={{ marginTop: 20 }}>
              <li>
                <h3>The clinic edition, at wholesale</h3>
                <p>
                  A keepsake case built to hold the clay disc your clinic actually makes, a
                  pocket for fur and a loop for the collar, with{" "}
                  <em>&ldquo;With love from [your practice]&rdquo;</em> engraved on the back. You buy
                  it at a published wholesale price in packs of five or ten, give it as a gift
                  from the practice, or fold it into your euthanasia package. It arrives
                  within five business days.
                </p>
                <span className="price-note">
                  Published wholesale pricing, no minimum beyond a pack of five
                </span>
              </li>
              <li>
                <h3>Referral cards, free</h3>
                <p>
                  Plain cards, no prices, for the sympathy mailing or the bag that goes home
                  with the ashes. Families from your practice get 10% off. The discount goes to
                  your client, not to you — which is why we&rsquo;re comfortable offering it.
                </p>
                <span className="price-note">Free, restocked whenever you ask</span>
              </li>
              <li>
                <h3>A founding-clinic piece, unconditional</h3>
                <p>
                  One engraved <em>In Loving Memory</em> plaque for your lobby or comfort room,
                  or a finished sample for your team. Yours whether or not you ever send us a
                  family. A gift that depends on referrals is just a commission wearing a coat.
                </p>
                <span className="price-note">No charge, no strings</span>
              </li>
              <li>
                <h3>An optional, disclosed donation</h3>
                <p>
                  If your practice runs an Angel or Good Samaritan fund through a registered
                  charity, we put a set amount from every keepsake into it and print that on the
                  family&rsquo;s card. It goes to the fund, never to your operating account, and
                  the family is told. Rather keep money out of it? Skip this part.
                </p>
                <span className="price-note">Flat amount per piece, stated on the card</span>
              </li>
              <li>
                <h3>Our promises in writing</h3>
                <p>
                  Turnaround in writing. A free remake if our work is wrong. No upsell calls. We
                  never ask for client names, emails or phone numbers, and never ask your team
                  to contact anyone for us. Try thirty days and five pieces; if it doesn&rsquo;t
                  take, we part on good terms.
                </p>
                <span className="price-note">30-day pilot, no obligation</span>
              </li>
            </ol>
          </div>
        </section>

        {/* 3. THE CARD ITSELF: Concrete visual & immediate action */}
        <section>
          <div className="wrap wrap-clinics">
            <h2>
              This is all we&rsquo;d ask you <span className="accent-gold">to hand over</span>
            </h2>
            <p className="lede narrow">
              No prices, no logo but ours, nothing that reads as advertising. It goes in the
              sympathy envelope or the bag the ashes come home in — never into anyone&rsquo;s
              hands on the day.
            </p>

            <ReferralCardGallery20 />

            <div className="grid cols-2" style={{ marginTop: 12 }}>
              <div className="card">
                <h3>We&rsquo;ll mail you a stack</h3>
                <p>
                  Fifty cards and a small wooden stand for the front desk, free, restocked whenever
                  you ask. Email us and they&rsquo;ll go out the same week.
                </p>
                <p style={{ margin: 0 }}>
                  <a href="mailto:hello@lastingpaws.example?subject=Clinic%20referral%20cards">
                    Request cards
                  </a>
                </p>
              </div>
              <div className="card">
                <h3>Or print your own today</h3>
                <p>
                  Need one before the post arrives? Three letter sheets, print-ready: two
                  4&times;6 cards arranged for duplex, and ten business cards.
                </p>
                <p style={{ margin: 0 }}>
                  <a href="/referral-card.pdf" download>
                    Download the PDF
                  </a>{" "}
                  <span className="muted" style={{ fontSize: "0.88rem" }}>
                    Print at 100%, not &ldquo;fit to page&rdquo;
                  </span>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. FITTING YOUR KIT: Practical sizing & extra capabilities */}
        <section>
          <div className="wrap wrap-clinics">
            <div className="grid g2">
              <div>
                <h2>
                  Which clay print <span className="accent-gold">do you use?</span>
                </h2>
                <p>
                  Clay impression sizes aren&rsquo;t standardised. Kits vary, staff shape prints
                  by hand, and a big dog&rsquo;s paw sometimes takes two patties. A frame built
                  to one fixed size fits almost nobody.
                </p>
                <p>
                  So we don&rsquo;t guess. Send us one of your blank discs, or just a photo of a
                  finished print next to a ruler, and we&rsquo;ll cut the recess to <em>your</em>{" "}
                  clinic&rsquo;s size and keep that measurement on file. Every piece that goes to
                  one of your families after that drops straight in.
                </p>
              </div>
              <div className="card">
                <h3>Also worth knowing</h3>
                <p>
                  <strong>A free guide for families.</strong> We point them to{" "}
                  <PawLink href="/#keeping-them">what they can keep and when</PawLink> — photographs,
                  fur, prints, and the fact that some of it can only be done that day. No prices on
                  it. We can supply a 5&times;7 sign for the room that points at the guide, not at
                  us.
                </p>
                <p>
                  <strong>We can match your nose and ink prints too.</strong> If your team takes an
                  ink paw or nose print, we can engrave it onto the piece alongside the lettering.
                </p>
                <p>
                  <strong>We can fit a plate to an urn the family already owns</strong> — including
                  one that came from your crematory — rather than selling them a new one.
                </p>
                <p>
                  <strong>Remembrance boards.</strong> If your practice keeps a memorial wall, we
                  make the name plates for it, and the first one is on us.
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Staff and clinic work.</strong> Signage, recognition pieces, retirement
                  gifts. Often how we meet a practice in the first place.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. TIMING: How it fits respectfully into aftercare */}
        <section>
          <div className="wrap wrap-clinics">
            <h2>
              When a family should <span className="accent-gold">hear about it</span>
            </h2>
            <p className="lede narrow">
              Not in the room. The paw print your team takes belongs to that moment. Ours
              belongs later, when the print is in a drawer and there is nothing to do with it.
            </p>
            <ul className="timeline" style={{ marginTop: 28 }}>
              <li>
                <span className="when">In the room</span>
                <p>
                  <strong>Nothing from us.</strong> Your clay print, your words, your team. We are
                  not present and not mentioned.
                </p>
              </li>
              <li>
                <span className="when">Days later</span>
                <p>
                  <strong>The sympathy card.</strong> A card tucked in with yours is the earliest
                  we&rsquo;d want to appear, and only if your team is comfortable with it.
                </p>
              </li>
              <li>
                <span className="when">1–2 weeks</span>
                <p>
                  <strong>When the ashes come back.</strong> Usually the strongest moment — the
                  family is holding the print, the fur and the urn at the same time and realising
                  there&rsquo;s nowhere to put any of it.
                </p>
              </li>
              <li>
                <span className="when">3–8 weeks</span>
                <p>
                  <strong>Later still.</strong> Grief counsellors describe support arriving in a
                  flood and then stopping. Some families only start thinking about a memorial once
                  that&rsquo;s happened. A card keeps until then; a sales pitch doesn&rsquo;t.
                </p>
              </li>
            </ul>
            <div className="card" style={{ marginTop: 28 }}>
              <h3>And always ask, never assume</h3>
              <p style={{ margin: 0 }}>
                Grief counsellors make the point that a memorial isn&rsquo;t right for everyone
                — for some clients a physical reminder hurts more than it comforts. Offer it as
                something a family can take or leave. If a client
                doesn&rsquo;t want it mentioned, that should be the end of it.
              </p>
            </div>
          </div>
        </section>

        {/* 6. WHY IT MATTERS: Supporting research & context */}
        <section>
          <div className="wrap wrap-clinics">
            <h2>
              The euthanasia visit is where{" "}
              <span className="accent-gold">practices lose families</span>
            </h2>
            <p className="lede narrow">
              You know this better than we do. We&rsquo;ll just put the numbers where you can check
              them.
            </p>
            <div className="grid g3" style={{ marginTop: 30 }}>
              <div className="card">
                <h3>14% don&rsquo;t come back</h3>
                <p>
                  In a study of 1,250 owners published in <em>Veterinary Record</em>, 14% had
                  changed veterinarian after their pet&rsquo;s euthanasia — and the ones who left
                  were significantly less satisfied with how it went, even though most owners
                  overall said they were satisfied.
                </p>
              </div>
              <div className="card">
                <h3>AAHA already recommends this</h3>
                <p>
                  The 2016 AAHA/IAAHPC End-of-Life Care Guidelines list memorial items — paw
                  print, fur, nose print — among the ways a practice supports a bereaved client.
                  AAHA has written about practices building their own shadowboxes so families can display
                  prints and locks of hair.
                </p>
              </div>
              <div className="card">
                <h3>What we won&rsquo;t claim</h3>
                <p>
                  No study we could find shows that a memorial <em>object</em> by itself improves
                  retention, reviews or referrals. The evidence is about the whole experience and
                  the follow-up. We&rsquo;re one well-made part of that, not a loyalty program.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 7. STRAIGHT ANSWERS: Practice manager FAQ */}
        <section>
          <div className="wrap wrap-clinics">
            <h2>
              The things a practice manager <span className="accent-gold">asks us</span>
            </h2>
            <ClinicAnswersLab10 />
          </div>
        </section>

        {/* 8. ETHICS, COMPLIANCE & LEGAL BOUNDARIES (At the bottom of the page) */}
        <section className="nots">
          <div className="wrap wrap-clinics">
            <h2>
              What we will never do &mdash;{" "}
              <span className="accent-gold">and why we don&rsquo;t pay for referrals</span>
            </h2>
            <p className="narrow">
              The risk in an outside vendor lives in referral fees, client data and room-side
              selling. This program removes all three, so none of them is ever a question for your practice.
            </p>
            <ul className="nolist" style={{ marginTop: 26 }}>
              <li>Pay a referral fee, commission or revenue share to the practice</li>
              <li>Reward individual staff per card handed out — no gift cards, bonuses or contests</li>
              <li>Ask for client names, contact details or records</li>
              <li>Sell, pitch or display anything in the euthanasia room</li>
              <li>Hand a price list to a family at checkout on the day</li>
              <li>Take custody of remains or ashes, ever</li>
              <li>Sell urns or ash jewelry, or undercut your crematory</li>
              <li>Ask for exclusivity, or for anything you&rsquo;d have to hide from a client</li>
            </ul>
            <div className="card" style={{ marginTop: 30 }}>
              <h3>Ethics &amp; state veterinary practice rules</h3>
              <p>
                Plenty of memorial companies offer clinics a commission. We don&rsquo;t, and we
                think that&rsquo;s a reason to trust us rather than a gap in the offer.
              </p>
              <p>
                The AVMA&rsquo;s Principles advise against financial incentives for referral and
                require disclosure of conflicts. The Illinois practice act lists promoting goods to a client for the
                veterinarian&rsquo;s own financial gain among its disciplinary grounds, and some
                states — Pennsylvania, for one — name cremation and memorial vendors specifically.
              </p>
              <p style={{ margin: 0 }}>
                So no money flows to your practice for sending us a family, and there is nothing
                a client would need to be told. If money is involved at all, we&rsquo;d rather
                it went to your registered Angel Fund, printed on the card
                where the family can see it.
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter
        wrapClass="wrap wrap-clinics"
        fineText="© 2026 Lasting Paws. We're not a veterinary service and don't offer medical or aftercare advice. Nothing on this page is legal or compliance advice for your practice."
      />
    </>
  );
}
