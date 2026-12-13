"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { PawLink } from "./PawTransitionProvider";
import { AccountMenu } from "./AccountMenu";
import { useLanguage } from "./LanguageProvider";
import { BrandLogo, useSelectedLogoVariant } from "./BrandLogo";
import { useCart } from "./CartProvider";
import type { TranslationKey } from "@/lib/i18n";

interface SiteHeaderProps {
  wrapClass?: string;
  metaLabel?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

const DESKTOP_LINKS: { label?: string; key?: TranslationKey; href: string }[] = [
  { label: "Shop", href: "/shop" },
  { key: "nav.clinics", href: "/clinics" },
  { key: "nav.faq", href: "/faq" },
];

function BagButton({ className = "" }: { className?: string }) {
  const { itemCount, setDrawerOpen } = useCart();

  return (
    <button
      type="button"
      className={`lp-header-bag-btn ${className}`.trim()}
      aria-label={
        itemCount > 0
          ? `Open shopping bag (${itemCount} ${itemCount === 1 ? "item" : "items"})`
          : "Open shopping bag"
      }
      onClick={() => setDrawerOpen(true)}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="square"
        strokeLinejoin="miter"
        aria-hidden="true"
      >
        <path d="M5 8h14l1 13H4L5 8z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      <span className="lp-header-bag-label">Bag</span>
      {itemCount > 0 && <span className="lp-header-bag-count">{itemCount}</span>}
    </button>
  );
}

export function SiteHeader({
  metaLabel,
  ctaHref = "/shop",
  ctaLabel,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const logoVariant = useSelectedLogoVariant();
  const resolvedCta = ctaLabel ?? t("nav.startKeepsake");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 2);
      const woodPos = document.documentElement.style.getPropertyValue("--wood-bg-pos").trim();
      if (woodPos === "absolute") {
        document.documentElement.style.setProperty("--header-wood-y", `${-y}px`);
      } else if (document.documentElement.style.getPropertyValue("--header-wood-y") !== "0px") {
        document.documentElement.style.setProperty("--header-wood-y", "0px");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  const isShopActive = pathname === "/shop" || pathname.startsWith("/shop/");

  return (
    <div className="site-header-slot">
      <header className={`site-header nav-slash-arrow nav-boutique${isScrolled ? " is-scrolled" : ""}`}>
        <div className="site-header-bg" aria-hidden="true" />
        <div className="wrap bar">
          <PawLink className="wordmark" href="/" translate="no" aria-label="Lasting Paws Home">
            <BrandLogo variant={logoVariant} scale="header" />
          </PawLink>
          {metaLabel && <span className="bar-meta hide-sm">{metaLabel}</span>}
          <div className="header-mobile-actions">
            <BagButton className="lp-bag-mobile" />
            <PawLink className="btn btn-sm header-mobile-cta nav-cta-btn" href="/shop">
              {t("nav.startKeepsake")}
            </PawLink>
          </div>
          <nav className="site-nav" aria-label="Primary navigation">
            <div className="nav-links-group">
              {DESKTOP_LINKS.map((item) => {
                const isCurrent =
                  item.href === "/shop" ? isShopActive : pathname === item.href;
                return (
                  <span key={item.href} className="nav-link-slot">
                    <PawLink
                      href={item.href}
                      aria-current={isCurrent ? "page" : undefined}
                      className="nav-link-item"
                    >
                      {item.key ? t(item.key) : item.label}
                    </PawLink>
                  </span>
                );
              })}
            </div>
            <PawLink className="btn btn-sm nav-cta-btn" href={ctaHref}>
              {resolvedCta}
            </PawLink>
            <span className="nav-vrule" aria-hidden="true" />
            <div className="nav-utility-group">
              <AccountMenu />
              <BagButton />
            </div>
          </nav>
        </div>
      </header>
    </div>
  );
}
