import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { OpenOrderButton } from "@/components/OrderModal";
import { FAQS } from "@/data/keepsakes";
import { fillFacts } from "@/lib/storeFacts";
import { currentStoreFacts } from "@/lib/storeFactsServer";

export const metadata: Metadata = {
  title: "FAQ — The things people ask",
  description:
    "Answers to common questions about clay paw prints, sending fur clippings or collars, portrait laser engraving, proofs, turnaround times, and pricing.",
};

const faqSchema = (faqs: typeof FAQS) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
});

export default async function FaqPage() {
  const facts = await currentStoreFacts();
  const faqs = FAQS.map((item) => ({ q: item.q, a: fillFacts(item.a, facts) }));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema(faqs)) }}
      />

      <SiteHeader />

      <main id="main">
        <section className="hero" style={{ paddingBottom: 32 }}>
          <div className="wrap">
            <h1>
              The things <span className="accent-gold">people ask</span>
            </h1>
            <p className="lede narrow">
              Everything about sizing clay paw prints, mailing fur or collars, approving a free
              proof first, turnaround times, and caring for irreplaceable keepsakes.
            </p>
          </div>
        </section>

        <section style={{ paddingTop: 12 }}>
          <div className="wrap">
            <div>
              {faqs.map((item) => (
                <details key={item.q} className="faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>

            <div className="lp-order-cta-bar" style={{ marginTop: 56 }}>
              <div>
                <h2 style={{ margin: "0 0 6px" }}>Start with a free proof</h2>
                <p className="lede" style={{ margin: 0 }}>
                  Tell us what you brought home from the clinic — or read our free{" "}
                  <PawLink href="/#keeping-them">Keeping Them</PawLink> guide first.
                </p>
              </div>
              <OpenOrderButton>Start your keepsake</OpenOrderButton>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

