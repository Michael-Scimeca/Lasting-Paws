"use client";

import { SPECIES } from "@/data/species";
import { PawLink } from "./PawTransitionProvider";
import { POLICIES, POLICY_ORDER } from "@/data/policies";
import { CONTACT_PHONE } from "@/lib/site";
import { WorkshopEmailLink } from "./WorkshopEmailLink";
import { BrandLogo, useSelectedLogoVariant } from "./BrandLogo";

interface SiteFooterProps {
  wrapClass?: string;
  fineText?: string;
}

export function SiteFooter({
  fineText = "© 2026 Lasting Paws. We're not a veterinary service and don't offer medical or aftercare advice — ask your clinic about cremation and burial options.",
}: SiteFooterProps) {
  const logoVariant = useSelectedLogoVariant();

  return (
    <footer className="site-footer">
      <div className="wrap">
        <div className="foot-grid">
          <div style={{ maxWidth: 320 }}>
            <div className="wordmark" translate="no">
              <BrandLogo variant={logoVariant} scale="header" />
            </div>
            <p style={{ marginTop: 8 }}>
              Laser engraving by hand in Schaumburg, Illinois — in any language or alphabet.
              Shipping across the US, pickup in the northwest suburbs.
            </p>
          </div>
          <div>
            <p className="foot-heading">Get in touch</p>
            <p style={{ margin: 0 }}>
              <WorkshopEmailLink />
            </p>
            {CONTACT_PHONE && (
              <p style={{ margin: 0 }}>
                <a href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`}>{CONTACT_PHONE}</a>
              </p>
            )}
          </div>
          <div>
            <p className="foot-heading">Pages</p>
            <p style={{ margin: 0 }}>
              <PawLink href="/">Home</PawLink>
            </p>
            <p style={{ margin: 0 }}>
              <PawLink href="/shop">Shop Keepsakes</PawLink>
            </p>
            <p style={{ margin: 0 }}>
              <PawLink href="/bag">Your Bag</PawLink>
            </p>
            <p style={{ margin: 0 }}>
              <PawLink href="/clinics">For Clinics</PawLink>
            </p>
            <p style={{ margin: 0 }}>
              <PawLink href="/faq">FAQ</PawLink>
            </p>
            <p style={{ margin: 0 }}>
              <PawLink href="/keeping-them">Keeping Something of Them</PawLink>
            </p>
          </div>
          <div>
            <p className="foot-heading">By animal</p>
            {SPECIES.map((sp) => (
              <p key={sp.key} style={{ margin: 0 }}>
                <PawLink href={`/keepsakes/${sp.key}`}>{sp.label}</PawLink>
              </p>
            ))}
          </div>

          <div>
            <p className="foot-heading">Policies</p>
            {POLICY_ORDER.map((slug) => (
              <p key={slug} style={{ margin: 0 }}>
                <PawLink href={`/${slug}`}>{POLICIES[slug].title}</PawLink>
              </p>
            ))}
          </div>
        </div>
        <p className="fine">{fineText}</p>
      </div>
    </footer>
  );
}
