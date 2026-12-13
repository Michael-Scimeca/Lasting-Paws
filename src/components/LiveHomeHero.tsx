"use client";

import { PawLink } from "./PawTransitionProvider";
import { BlobMaskedImage } from "./BlobMaskedImage";
import { useLanguage } from "./LanguageProvider";

export function LiveHomeHero() {
  const { t } = useLanguage();

  return (
    <section id="top" className="hero" style={{ paddingTop: 12, paddingBottom: 40 }}>
      <div className="wrap">
        <div className="hero-split-50">
          <div className="hero-split-copy">
            <h1 style={{ fontSize: "clamp(2.6rem, min(4.8vw, 7.2vh), 5rem)", marginTop: 0 }}>
              Bring us the paw print{" "}
              <span className="accent-gold">your vet gave you.</span>
            </h1>
            <p className="lede" style={{ maxWidth: 600, marginBottom: 0 }}>
              {t("hero.lede")}
            </p>
            <div className="cta-row" style={{ marginTop: 24 }}>
              <PawLink className="btn btn-primary" href="/shop">
                {t("hero.ctaPrimary")}
              </PawLink>
              <PawLink className="btn btn-ghost" href="/clinics">
                {t("hero.ctaClinic")}
              </PawLink>
            </div>
          </div>

          <div className="hero-collage">
            <div className="hero-collage-card hero-collage-back">
              <PawLink
                href="/shop/the-keepsake-case"
                style={{ display: "block", textDecoration: "none" }}
                aria-label="View The Keepsake Case"
              >
                <BlobMaskedImage
                  src="/images/keepsake-case.webp"
                  alt="The Keepsake Case"
                  variant={1}
                  accent="cyan"
                  bubbleText={t("hero.badgeCase")}
                  bubbleShadow="yellow"
                />
              </PawLink>
            </div>
            <div className="hero-collage-card hero-collage-front">
              <PawLink
                href="/shop/slate-wall-plaque"
                style={{ display: "block", textDecoration: "none" }}
                aria-label="View Slate Wall Plaque"
              >
                <BlobMaskedImage
                  src="/images/hero-plaque.webp"
                  alt="Engraved slate plaque"
                  variant={2}
                  accent="yellow"
                  bubbleText={t("hero.badgeSlate")}
                  bubbleShadow="pink"
                />
              </PawLink>
            </div>
            <div className="hero-collage-card hero-collage-third">
              <PawLink
                href="/shop/fur-keepsake-box"
                style={{ display: "block", textDecoration: "none" }}
                aria-label="View Fur Keepsake Box"
              >
                <BlobMaskedImage
                  src="/images/fur-keepsake-box.webp"
                  alt="Fur Keepsake Box"
                  variant={3}
                  accent="mint"
                  bubbleText="Fur Keepsake Box"
                  bubbleShadow="yellow"
                />
              </PawLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
