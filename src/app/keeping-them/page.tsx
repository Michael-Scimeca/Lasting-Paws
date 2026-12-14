import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import styles from "./keeping-them.module.css";

export const metadata: Metadata = {
  title: "Keeping something of them",
  description:
    "What you can still keep of a pet — prints, fur, whiskers, photographs — before and after they die, and where to find pet loss support. A free guide with nothing to buy.",
};

interface Section {
  kicker: string;
  heading: string;
  items: { title: string; body: string }[];
}

const SECTIONS: Section[] = [
  {
    kicker: "While they are still here",
    heading: "The things that can only be done now",
    items: [
      {
        title: "Photograph them at their eye level, in daylight",
        body: "Not posed. Get down on the floor, near a window, and fill the frame with their face. Phone photos are ideal — the thing that matters is light and contrast, not megapixels. Take more than feels reasonable.",
      },
      {
        title: "Photograph the parts you will miss specifically",
        body: "The grey on the muzzle. The crooked ear. Their paws. The way they lie in one particular spot. People almost never regret these, and almost always wish they had more.",
      },
      {
        title: "Take a video with sound",
        body: "Their bark, their purr, their nails on the floor, the sigh as they lie down. Sound is the first thing to go from memory and the hardest to get back.",
      },
      {
        title: "Ask your clinic about a paw or nose print",
        body: "Many practices take a clay or ink print as part of end-of-life care, and most will do it if you ask. It is far easier before than after. If a clay print is taken, it comes home soft — let it dry flat and undisturbed.",
      },
      {
        title: "Cut a lock of fur",
        body: "From somewhere it will not show: behind an ear, the ruff of the neck, the feathering of a tail. A lock the thickness of a pencil is plenty. Keep it in an envelope or a small bag rather than loose in a drawer.",
      },
    ],
  },
  {
    kicker: "Today, or in the days after",
    heading: "What can still be kept afterwards",
    items: [
      {
        title: "Their collar, exactly as it is",
        body: "Do not clean it. The shape it has taken, the wear on the buckle, the smell — that is the thing itself. If you want the tag on something you carry, we copy its shape rather than taking the original.",
      },
      {
        title: "Fur, for a while yet",
        body: "A brush, a bed, a favourite blanket, the passenger seat. There is usually more of them in the house than you expect, and no hurry to gather it.",
      },
      {
        title: "Whiskers, if it was a cat",
        body: "They shed them constantly and they turn up for months — on a windowsill, in a bed, under a sofa cushion. People keep them and feel strange about it. It is not strange.",
      },
      {
        title: "The photographs already on your phone",
        body: "There are more than you think, and they are scattered across years. Searching your library by their name, if you ever used it in a caption, usually finds things you had forgotten.",
      },
      {
        title: "Their place in the house",
        body: "Photograph where they slept before anything is moved or washed. Several people have told us this is the one they wish they had.",
      },
    ],
  },
  {
    kicker: "Later, when you are ready",
    heading: "There is no deadline on any of this",
    items: [
      {
        title: "Grief support often arrives in a flood, then stops",
        body: "The cards and messages come in the first fortnight and then life moves on, often well before you have. If you are only starting to think about a memorial at week six, you are not late.",
      },
      {
        title: "A memorial is not right for everyone",
        body: "For some people a physical reminder hurts more than it comforts, and that is a legitimate answer. Nothing here expires, and we would rather you came back in a year than bought something you were not ready for.",
      },
      {
        title: "A clay print does not have to be mailed",
        body: "If you would rather not risk it in the post, photograph it beside a ruler and we work from that. Nothing irreplaceable has to leave your house.",
      },
    ],
  },
];

export default function KeepingThemPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section
          className="lp-hero-bleed-split"
          aria-label="Keeping something of them"
        >
          <div className="lp-hero-bleed-left lp-mat-m2-left">
            <div className="lp-hero-bleed-left-inner">
              <span className="lp-hero-eyebrow">A free guide · nothing to buy</span>
              <h1
                style={{
                  fontSize: "clamp(2.35rem, 4.1vw, 4rem)",
                  marginBottom: 14,
                  color: "var(--on-bg)",
                  lineHeight: 0.94,
                }}
              >
                Keeping something
                <br />
                <span style={{ color: "var(--yellow)" }}>of them</span>
              </h1>
              <p className="lede narrow" style={{ margin: 0, maxWidth: "46ch" }}>
                Some of this can only be done today, and nobody tells you that at the time. This
                page exists because families kept telling us they wished they had known. There is
                nothing to order on it, and you do not need us for any of it.
              </p>
              <div style={{ marginTop: 22 }} className="lp-shop-trust-inline">
                <div className="lp-trust-chip">
                  <span className="lp-trust-gold">FREE</span>{" "}
                  <span className="lp-trust-cream">FAMILY GUIDE</span>
                </div>
                <div className="lp-trust-chip">
                  <span className="lp-trust-gold">NO PRESSURE</span>{" "}
                  <span className="lp-trust-cream">NOTHING TO BUY</span>
                </div>
              </div>
            </div>
          </div>

          {/* Muted and decorative: plays once on load and rests on the final frame.
              Anyone who asked for reduced motion gets the still instead. */}
          <div
            className="lp-hero-bleed-right"
            style={{ backgroundColor: "#24221E" }}
            aria-hidden="true"
          >
            <video
              className={`lp-shop-video-bg ${styles.heroVideo}`}
              src="/videos/keeping-them.mp4"
              poster="/videos/keeping-them-poster.jpg"
              autoPlay
              muted
              playsInline
              preload="metadata"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img decoding="async"
              className={`lp-shop-video-bg ${styles.heroStill}`}
              src="/videos/keeping-them-poster.jpg"
              alt=""
            />
          </div>
        </section>

        {SECTIONS.map((section) => (
          <section key={section.heading} className={styles.section}>
            <div className="wrap">
              <p className={styles.sectionKicker}>{section.kicker}</p>
              <h2 className={styles.sectionHeading}>{section.heading}</h2>
              <ul className={styles.items}>
                {section.items.map((item) => (
                  <li key={item.title}>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        <section className={styles.support}>
          <div className="wrap">
            <p className={styles.sectionKicker}>If you need to talk to someone</p>
            <h2 className={styles.sectionHeading}>Pet loss support lines</h2>
            <p className={styles.supportLede}>
              These are free and run by veterinary schools and associations, not by us. Hours change
              with the academic year and volunteer availability, so check their page before you
              call. None of them is a mental health crisis service.
            </p>

            <ul className={styles.lines}>
              <li>
                <h3>Chicago Veterinary Medical Association Pet Loss Helpline</h3>
                <p className={styles.number}>
                  <a href="tel:+16303251600">630-325-1600</a>
                </p>
                <p>
                  Nearest to us. Leave a voicemail and a volunteer returns the call, generally in
                  the evening, Central time. The CVMA also runs Wings, a free monthly pet loss
                  support group on Zoom.
                </p>
                <p className={styles.src}>
                  <a href="https://www.chicagovma.org/pet-loss-support" rel="noreferrer noopener" target="_blank">
                    chicagovma.org
                  </a>
                </p>
              </li>
              <li>
                <h3>Cornell University Pet Loss Support Hotline</h3>
                <p className={styles.number}>
                  <a href="tel:+16072187457">607-218-7457</a>
                </p>
                <p>
                  Staffed by veterinary students trained by professional grief counsellors. Hours
                  shift by semester, and you can stay anonymous.
                </p>
                <p className={styles.src}>
                  <a
                    href="https://www.vet.cornell.edu/about-us/outreach/pet-loss-support-hotline/"
                    rel="noreferrer noopener"
                    target="_blank"
                  >
                    vet.cornell.edu
                  </a>
                </p>
              </li>
              <li>
                <h3>Tufts Pet Loss Support Helpline</h3>
                <p className={styles.number}>
                  <a href="tel:+15088397966">508-839-7966</a>
                </p>
                <p>
                  Monday to Thursday evenings, Eastern time, with voicemail around the clock —
                  messages left outside those hours are returned on the next shift.
                </p>
                <p className={styles.src}>
                  <a href="https://vet.tufts.edu/petloss" rel="noreferrer noopener" target="_blank">
                    vet.tufts.edu
                  </a>
                </p>
              </li>
            </ul>

            <p className={styles.crisis}>
              If your grief feels unbearable, or you are having thoughts of harming yourself, the
              988 Suicide &amp; Crisis Lifeline is free and answers day and night — call or text{" "}
              <a href="tel:988">988</a> in the US. Grief over an animal is grief, and it counts.
            </p>
          </div>
        </section>

        <section className={styles.outro}>
          <div className="wrap">
            <h2 className={styles.sectionHeading}>When you are ready, and not before</h2>
            <p className={styles.lede}>
              If you end up with a print, a lock of fur and a collar and nowhere to put any of it,
              that is what we make. It keeps.
            </p>
            <div className={styles.actions}>
              <PawLink href="/shop" className="btn btn-primary">
                See what we make
              </PawLink>
              <PawLink href="/clinics" className="btn btn-ghost">
                I work at a clinic
              </PawLink>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
