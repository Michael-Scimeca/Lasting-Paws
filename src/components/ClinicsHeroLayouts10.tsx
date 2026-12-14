import s from "./clinics-hero-layouts.module.css";

const PROMISES: { text: React.ReactNode; key: string }[] = [
  { key: "p1", text: "Free referral cards, no prices on them, restocked whenever you ask" },
  { key: "p2", text: "A clinic edition you can gift under your own name, at wholesale" },
  {
    key: "p3",
    text: (
      <>
        Cut to fit the clay disc <em>your</em> clinic actually makes
      </>
    ),
  },
  { key: "p4", text: "One unconditional piece for your lobby or comfort room" },
  { key: "p5", text: "Thirty-day pilot, no contract, no exclusivity" },
  {
    key: "p6",
    text: <strong>No referral fees, commissions or revenue share — ever</strong>,
  },
];

export function ClinicsHeroLayouts10() {
  return (
    <section className="clinics-hero clinic">
      <div className="wrap wrap-clinics" style={{ maxWidth: "var(--site-max-w, 1620px)" }}>
        <div style={{ maxWidth: 1120 }}>
          <h1>
            You already give families the paw print.{" "}
            <span className="accent-gold">We make what it goes in.</span>
          </h1>
        </div>

        <div className={s.railSplit}>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            <div className={s.askPanel}>
              <h3 style={{ marginTop: 0 }}>
                All we need is for you to put this{" "}
                <span className="accent-gold">on your counter.</span>
              </h3>
              <p>
                We&rsquo;ll mail or drop off a compact dark walnut stand holding our upright
                matte-charcoal clay paw display alongside a stack of matching 3.5&times;2&Prime;
                take-home business cards &mdash; no prices, no contracts, no client data, and no
                extra work for your team.
              </p>
              <p style={{ marginBottom: 0 }}>
                Families slip a card in their pocket or scan the QR code only when they&rsquo;re
                ready, and we cut every keepsake in Schaumburg to fit the exact clay paw print
                your clinic already makes.
              </p>
              <div className={s.ctaRow}>
                <a
                  className="btn btn-primary"
                  href="mailto:hello@lastingpaws.example?subject=Clinic%20counter%20stand%20and%20cards"
                >
                  Request free counter kit
                </a>
                <a className="btn btn-ghost" href="/referral-card.pdf" download>
                  Download printable PDF
                </a>
              </div>
            </div>

            <div>
              <p className="lede">
                Your team takes the clay impression and sends the family home holding it in a bag.
                Months later it is still in a drawer, because nothing was made to hold it.
              </p>
              <p>
                We give them somewhere to put it — with no risk to you, no extra work, and nothing
                that feels like selling in the room.
              </p>
              <ul className="ticks" style={{ marginTop: 18 }}>
                {PROMISES.map((p) => (
                  <li key={p.key}>{p.text}</li>
                ))}
              </ul>
            </div>
          </div>

          <div>
            <div className={s.mediaFrame}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img decoding="async"
                src="/images/referral-cards/card-38.jpg"
                alt="Lasting Paws two-tier dark walnut counter stand holding the upright matte charcoal clay paw display and matching take-home business cards"
                className={s.mediaImg}
              />
              <div className={s.subGrid2}>
                <div className={s.subTile}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src="/images/referral-cards/card-37.jpg"
                    alt="Upright 4x6 matte charcoal display panel attached to a solid walnut and brass counter stand"
                    className={s.mediaImg}
                  />
                  <div className={s.caption}>01 &middot; Upright Counter Stand</div>
                </div>
                <div className={s.subTile}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src="/images/referral-cards/card-39.jpg?v=2"
                    alt="Matching 3.5x2 inch flat matte charcoal cotton Lasting Paws take-home business cards front and back with QR code"
                    className={s.mediaImg}
                  />
                  <div className={s.caption}>
                    02 &middot; Take-Home Business Cards (3.5&times;2&Prime;)
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
