"use client";

import { useEffect, useRef, useState } from "react";
import { SPECIES } from "@/data/species";
import { usePathname } from "next/navigation";
import { usePawTransition } from "./PawTransitionProvider";
import { useSession } from "./SessionProvider";
import { BrandLogo, useSelectedLogoVariant } from "./BrandLogo";
import { POLICIES, POLICY_ORDER } from "@/data/policies";
import {
  buildPawFilter,
  easeInOutCubic,
  easeOutCubic,
  loadPawConfig,
} from "@/lib/pawTransitionConfig";
import {
  PAW_SHAPE_EVENT,
  PawShapeId,
  PawShapeSvg,
  loadPawShapeId,
} from "./PawShapes";

function easeOutExpo(x: number) {
  const t = Math.max(0, Math.min(1, x));
  return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

const NAV_ITEMS = [
  { label: "Home", sub: "Pet memorial keepsakes", href: "/", accent: "#B8924A" },
  { label: "Shop Keepsakes", sub: "Browse, customize & buy", href: "/shop", accent: "#B8924A" },
  ...SPECIES.map((sp) => ({
    label: sp.label,
    sub: `Keepsakes for ${sp.noun}`,
    href: `/keepsakes/${sp.key}`,
    accent: "#B8924A",
  })),
  { label: "For Clinics", sub: "Veterinary partner program", href: "/clinics", accent: "#B8924A" },
  { label: "FAQ", sub: "The things people ask", href: "/faq", accent: "#B8924A" },
  {
    label: "Keeping Something of Them",
    sub: "What you can still keep, and support",
    href: "/keeping-them",
    accent: "#B8924A",
  },
];

export function ElasticSideNav() {
  const pathname = usePathname();
  const { navigateWithPaw, prefetchRoute } = usePawTransition();
  const { session, signOut } = useSession();
  const logoVariant = useSelectedLogoVariant();
  const [open, setOpen] = useState(false);
  const [shapeId, setShapeId] = useState<PawShapeId>("classic");

  const drawerRef = useRef<HTMLElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const pawRef = useRef<HTMLImageElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const mountedRef = useRef(false);
  const fadeCloseRef = useRef(false);

  useEffect(() => {
    setShapeId(loadPawShapeId());
    const onShape = (e: Event) => {
      const detail = (e as CustomEvent<PawShapeId>).detail;
      if (detail) setShapeId(detail);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener(PAW_SHAPE_EVENT, onShape);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(PAW_SHAPE_EVENT, onShape);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    fadeCloseRef.current = true;
    setOpen(false);
  }, [pathname]);

  // Burn up route load time as soon as the mobile drawer opens
  useEffect(() => {
    if (!open) return;
    NAV_ITEMS.forEach((item) => prefetchRoute(item.href));
    prefetchRoute(session ? "/account" : "/signin");
  }, [open, session, prefetchRoute]);

  // Frame-synced Cat Paw Pull-In (open) & Push-Out (close) choreography
  useEffect(() => {
    const drawer = drawerRef.current;
    const backdrop = backdropRef.current;
    const paw = pawRef.current;
    if (!drawer || !backdrop || !paw) return;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    // First mount: park cleanly closed with no animation
    if (!mountedRef.current) {
      mountedRef.current = true;
      drawer.style.transform = open ? "translate3d(0%, 0, 0)" : "translate3d(104%, 0, 0)";
      backdrop.style.opacity = open ? "1" : "0";
      backdrop.style.pointerEvents = open ? "auto" : "none";
      paw.style.opacity = "0";
      return;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      drawer.style.transform = open ? "translate3d(0%, 0, 0)" : "translate3d(104%, 0, 0)";
      backdrop.style.opacity = open ? "1" : "0";
      backdrop.style.pointerEvents = open ? "auto" : "none";
      paw.style.opacity = "0";
      return;
    }

    const cfg = loadPawConfig();
    const vw = window.innerWidth || 1024;
    const drawerW = drawer.getBoundingClientRect().width || Math.min(540, vw);
    const drawerWPct = (drawerW / vw) * 100;
    const openLeftEdgeVw = Math.max(0, 100 - drawerWPct);
    const start = performance.now();

    paw.style.height = "66vh";
    paw.style.transformOrigin = "50% 50%";

    if (open) {
      // OPEN: Paw reaches in from off-right (124vw), pulls menu drawer into place, then glides back off-right
      fadeCloseRef.current = false;
      drawer.style.opacity = "1";
      const totalMs = 760;
      const pullSplit = 0.62;
      backdrop.style.pointerEvents = "auto";

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / totalMs);

        if (t <= pullSplit) {
          const u = t / pullSplit;
          const p = easeOutExpo(u);
          const drawerX = (1 - p) * 104;
          drawer.style.transform = `translate3d(${drawerX.toFixed(2)}%, 0, 0)`;
          backdrop.style.opacity = Math.min(1, p).toFixed(3);

          const startX = 124;
          const targetX = openLeftEdgeVw + 2;
          const pawX = startX + (targetX - startX) * p;
          const pawY = 74 - Math.sin(u * Math.PI) * 9;
          const angle = 16 - 24 * p;
          const blur = Math.sin(u * Math.PI) * 2.5;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `calc(${pawY.toFixed(2)}vh + 200px)`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(-1)`;
          paw.style.filter = buildPawFilter(blur, cfg, true);
        } else {
          const u = (t - pullSplit) / (1 - pullSplit);
          const p = easeInOutCubic(u);
          drawer.style.transform = "translate3d(0%, 0, 0)";
          backdrop.style.opacity = "1";

          const fromX = openLeftEdgeVw + 2;
          const exitX = 128;
          const pawX = fromX + (exitX - fromX) * p;
          const pawY = 74 + p * 12;
          const angle = -8 + 26 * p;
          const blur = Math.sin(u * Math.PI) * 2;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `calc(${pawY.toFixed(2)}vh + 200px)`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(-1)`;
          paw.style.filter = buildPawFilter(blur, cfg, true);
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          paw.style.opacity = "0";
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    } else if (fadeCloseRef.current) {
      // NAVIGATE CLOSE: Smooth opacity fade-out (no drawer paw swipe) so the page transition plays cleanly
      fadeCloseRef.current = false;
      const fadeMs = 220;
      backdrop.style.pointerEvents = "none";
      paw.style.opacity = "0";
      drawer.style.transform = "translate3d(0%, 0, 0)";

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / fadeMs);
        const alpha = (1 - easeOutCubic(t)).toFixed(3);
        drawer.style.opacity = alpha;
        backdrop.style.opacity = alpha;

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          drawer.style.transform = "translate3d(104%, 0, 0)";
          drawer.style.opacity = "1";
          backdrop.style.opacity = "0";
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    } else {
      // MANUAL CLOSE (× / backdrop / Escape): Paw reaches up at the drawer's left edge, then shoves it right off-screen
      drawer.style.opacity = "1";
      const totalMs = 660;
      const reachSplit = 0.28;
      backdrop.style.pointerEvents = "none";

      const step = (now: number) => {
        const t = Math.min(1, (now - start) / totalMs);

        if (t <= reachSplit) {
          const u = t / reachSplit;
          const p = easeOutCubic(u);
          drawer.style.transform = "translate3d(0%, 0, 0)";
          backdrop.style.opacity = "1";

          const pawX = openLeftEdgeVw - 3;
          const pawY = 132 + (72 - 132) * p;
          const angle = -18 + 8 * p;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `${pawY.toFixed(2)}vh`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(1)`;
          paw.style.filter = buildPawFilter(1.2, cfg, false);
        } else {
          const u = (t - reachSplit) / (1 - reachSplit);
          const p = easeOutExpo(u);
          const drawerX = p * 104;
          drawer.style.transform = `translate3d(${drawerX.toFixed(2)}%, 0, 0)`;
          backdrop.style.opacity = Math.max(0, 1 - p).toFixed(3);

          const startX = openLeftEdgeVw - 3;
          const exitX = 128;
          const pawX = startX + (exitX - startX) * p;
          const pawY = 72 - Math.sin(u * Math.PI) * 8 + p * 8;
          const angle = -10 + 28 * p;
          const blur = Math.sin(u * Math.PI) * 3;

          paw.style.opacity = "1";
          paw.style.left = `${pawX.toFixed(2)}vw`;
          paw.style.top = `${pawY.toFixed(2)}vh`;
          paw.style.transform = `translate(-50%, -50%) rotate(${angle.toFixed(2)}deg) scaleX(1)`;
          paw.style.filter = buildPawFilter(blur, cfg, false);
        }

        if (t < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          drawer.style.transform = "translate3d(104%, 0, 0)";
          backdrop.style.opacity = "0";
          paw.style.opacity = "0";
          rafRef.current = null;
        }
      };

      rafRef.current = requestAnimationFrame(step);
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [open]);

  const handleLinkClick = (href: string) => {
    fadeCloseRef.current = true;
    setOpen(false);
    navigateWithPaw(href);
  };

  return (
    <>
      <div
        ref={backdropRef}
        className={`hm-nav-backdrop${open ? " is-open" : ""}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      {/* Top-right Dog Paw navigation button (≡ inside main paw pad -> × when open) */}
      <button
        type="button"
        className={`hm-paw-trigger${open ? " is-open" : ""}`}
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        aria-controls="hm-nav-drawer"
        onClick={() => setOpen((o) => !o)}
      >
        <PawShapeSvg shapeId={shapeId} />
        <span className="hm-burger hm-paw-burger" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      </button>

      <nav
        ref={drawerRef}
        id="hm-nav-drawer"
        className={`hm-nav-drawer${open ? " is-open" : ""}`}
        aria-label="Site navigation"
        aria-hidden={!open}
      >
        <button
          type="button"
          className="hm-nav-mobile-logo"
          aria-label="Lasting Paws Home"
          tabIndex={open ? 0 : -1}
          onClick={() => handleLinkClick("/")}
        >
          <span className="hm-nav-mobile-logo-inner">
            <BrandLogo variant={logoVariant} scale="header" />
          </span>
        </button>

        <div className="hm-nav-inner">
          <div className="hm-nav-kicker">Lasting Paws &middot; Schaumburg, IL</div>
          <ul className="hm-nav-list">
            {NAV_ITEMS.map((item) => {
              const isCurrent =
                item.href === pathname || (item.href === "/" && pathname === "/");
              return (
                <li key={item.href}>
                  <button
                    type="button"
                    className={`hm-nav-link${isCurrent ? " is-current" : ""}`}
                    style={{ "--item-accent": item.accent } as React.CSSProperties}
                    tabIndex={open ? 0 : -1}
                    onClick={() => handleLinkClick(item.href)}
                  >
                    <span className="hm-nav-text">
                      <strong>{item.label}</strong>
                      <small>{item.sub}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <ul className="hm-nav-policies" aria-label="Policies">
            {POLICY_ORDER.map((slug) => (
              <li key={slug}>
                <button
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => handleLinkClick(`/${slug}`)}
                >
                  {POLICIES[slug].title}
                </button>
              </li>
            ))}
          </ul>

          <div className="hm-nav-foot">
            {session ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", marginBottom: 14 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  tabIndex={open ? 0 : -1}
                  onClick={() => handleLinkClick("/account")}
                >
                  Go to Profile
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ width: "100%" }}
                  tabIndex={open ? 0 : -1}
                  onClick={() => {
                    fadeCloseRef.current = true;
                    setOpen(false);
                    navigateWithPaw("/");
                    signOut();
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div style={{ width: "100%", marginBottom: 14 }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  tabIndex={open ? 0 : -1}
                  onClick={() => handleLinkClick("/signin")}
                >
                  Log in / Sign up
                </button>
              </div>
            )}
            <a href="mailto:hello@lastingpaws.example" tabIndex={open ? 0 : -1}>
              hello@lastingpaws.example
            </a>
            <span>Hand-engraved keepsakes &middot; 50% deposit locks your proof</span>
          </div>
        </div>
      </nav>

      {/* Cat paw layer synced 1:1 with the mobile menu drawer slide-in & push-out */}
      <div className="hm-nav-paw-layer" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img decoding="async"
          ref={pawRef}
          src="/images/paw-swipe.png"
          alt=""
          className="lp-bag-paw-img"
        />
      </div>
    </>
  );
}
