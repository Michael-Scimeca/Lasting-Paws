"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { usePawTransition } from "./PawTransitionProvider";
import { useSession } from "./SessionProvider";
import { POLICIES, POLICY_ORDER } from "@/data/policies";
import {
  PAW_SHAPE_EVENT,
  PawShapeId,
  PawShapeSvg,
  loadPawShapeId,
} from "./PawShapes";

const NAV_ITEMS = [
  { label: "Home", sub: "Pet memorial keepsakes", href: "/", accent: "#B8924A" },
  { label: "Shop Keepsakes", sub: "Browse, customize & buy", href: "/shop", accent: "#B8924A" },
  { label: "For Clinics", sub: "Veterinary partner program", href: "/clinics", accent: "#B8924A" },
  { label: "FAQ", sub: "The things people ask", href: "/faq", accent: "#B8924A" },
  { label: "Your Bag", sub: "Review items & checkout", href: "/bag", accent: "#B8924A" },
];

export function ElasticSideNav() {
  const pathname = usePathname();
  const { navigateWithPaw } = usePawTransition();
  const { session, signOut } = useSession();
  const [open, setOpen] = useState(false);
  const [shapeId, setShapeId] = useState<PawShapeId>("classic");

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
    setOpen(false);
  }, [pathname]);

  const handleLinkClick = (href: string) => {
    setOpen(false);
    navigateWithPaw(href);
  };

  return (
    <>
      <div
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
        id="hm-nav-drawer"
        className={`hm-nav-drawer${open ? " is-open" : ""}`}
        aria-label="Site navigation"
        aria-hidden={!open}
      >
        <div className="hm-nav-inner">
          <div className="hm-nav-kicker">Lasting Paws &middot; Schaumburg, IL</div>
          <ul className="hm-nav-list">
            {[
              ...NAV_ITEMS,
              ...(session
                ? [
                    {
                      label: "Your Profile",
                      sub: "Your info, active order & past orders",
                      href: "/account",
                      accent: "#B8924A",
                    },
                  ]
                : [
                    {
                      label: "Log in / Sign up",
                      sub: "View your proofs & order status",
                      href: "/signin",
                      accent: "#B8924A",
                    },
                  ]),
            ].map((item, idx) => {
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
                    <span className="hm-nav-num">{String(idx + 1).padStart(2, "0")}</span>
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
            {session && (
              <button
                type="button"
                tabIndex={open ? 0 : -1}
                onClick={() => {
                  setOpen(false);
                  navigateWithPaw("/");
                  signOut();
                }}
                style={{
                  alignSelf: "flex-start",
                  background: "transparent",
                  border: 0,
                  padding: "0 0 8px",
                  color: "var(--yellow)",
                  fontFamily: "var(--display)",
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  cursor: "pointer",
                  fontSize: "0.92rem",
                }}
              >
                Sign out
              </button>
            )}
            <a href="mailto:hello@lastingpaws.example" tabIndex={open ? 0 : -1}>
              hello@lastingpaws.example
            </a>
            <span>Hand-engraved keepsakes &middot; Free proof first</span>
          </div>
        </div>
      </nav>
    </>
  );
}
