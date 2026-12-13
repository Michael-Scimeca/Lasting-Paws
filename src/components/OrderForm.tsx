"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { KEEPSAKES } from "@/data/keepsakes";
import { IDEAS } from "@/data/ideas";
import { addToPriceString, getAddonImage, getAddonsForProduct, UNIVERSAL_ADDONS } from "@/data/addons";
import { CustomerAvatar, useSession } from "./SessionProvider";
import { useLanguage } from "./LanguageProvider";

const EMAIL = "hello@lastingpaws.example";

interface ProductOption {
  id: string;
  label: string;
  title: string;
  price: string;
  meta: string;
  image?: string;
}

const PRODUCT_OPTIONS: ProductOption[] = [
  {
    id: "case-8x10",
    label: "The Keepsake Case — 8×10″ (from $85)",
    title: "The Keepsake Case — 8×10″",
    price: "from $85",
    meta: "Clay paw print + lock of fur + collar",
    image: "/images/keepsake-case.webp",
  },
  {
    id: "case-10x12",
    label: "The Keepsake Case — 10×12″ (from $110)",
    title: "The Keepsake Case — 10×12″",
    price: "from $110",
    meta: "Larger frame · clay print + fur + collar",
    image: "/images/keepsake-case.webp",
  },
  ...KEEPSAKES.map((k) => ({
    id: k.id,
    label: `${k.name} (${k.price})`,
    title: k.name,
    price: k.price,
    meta: k.meta,
    image: k.image,
  })),
  ...IDEAS.map((idea) => ({
    id: `idea-${idea.id}`,
    label: `${idea.title} (${idea.price})`,
    title: idea.title,
    price: idea.price,
    meta: idea.materials,
    image: idea.image,
  })),
  {
    id: "unsure",
    label: "Not sure yet — please advise",
    title: "Not sure yet — please advise",
    price: "Free proof",
    meta: "Tell us what you have and we'll recommend a piece",
  },
];

interface OrderFormProps {
  compact?: boolean;
  initialItemId?: string;
  initialAddons?: string[];
}

export function OrderForm({ compact = false, initialItemId, initialAddons = [] }: OrderFormProps) {
  const uid = useId();
  const { session } = useSession();
  const { t } = useLanguage();
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number>(() => {
    if (!initialItemId) return 0;
    const found = PRODUCT_OPTIONS.findIndex(
      (opt) => opt.id === initialItemId || opt.id === `idea-${initialItemId}`
    );
    return found >= 0 ? found : 0;
  });
  const [selectedAddons, setSelectedAddons] = useState<string[]>(initialAddons);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const selected = useMemo(() => PRODUCT_OPTIONS[selectedIdx] ?? PRODUCT_OPTIONS[0], [selectedIdx]);
  const availableAddons = useMemo(() => {
    if (selected.id === "unsure") return [];
    const specific = getAddonsForProduct(selected.id);
    return specific.length > 0 ? specific : UNIVERSAL_ADDONS;
  }, [selected.id]);

  const activeAddons = useMemo(
    () => availableAddons.filter((a) => selectedAddons.includes(a.id)),
    [availableAddons, selectedAddons]
  );
  const addonTotal = activeAddons.reduce((sum, a) => sum + a.price, 0);
  const liveSelectedPrice = addToPriceString(selected.price, addonTotal);

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const fd = new FormData(form);
    const val = (name: string) => String(fd.get(name) ?? "").trim();
    const have: string[] = [];
    if (fd.get("h-clay")) have.push("clay paw print");
    if (fd.get("h-ink")) have.push("ink paw/nose print");
    if (fd.get("h-fur")) have.push("lock of fur");
    if (fd.get("h-collar")) have.push("collar and tags");
    if (fd.get("h-photo")) have.push("photo to engrave");

    const petName = val("pet") || "pet memorial";
    const subject = `Keepsake request — ${petName}`;
    const body = [
      `Name: ${val("yourname")}`,
      `Email: ${val("email")}`,
      "",
      `Item: ${val("item")}`,
      activeAddons.length > 0
        ? `Add-ons: ${activeAddons.map((a) => `${a.label} (+$${a.price})`).join(", ")}`
        : "",
      `Their name: ${val("pet")}`,
      `Dates: ${val("dates")}`,
      `Line to engrave: ${val("message")}`,
      "",
      `I have: ${have.length ? have.join(", ") : "(nothing listed)"}`,
      `Referred by: ${val("clinic") || "—"}`,
      "",
      `Notes: ${val("notes")}`,
      "",
      "(Attach photos to this email before sending.)",
    ].join("\n");

    setSubmittedMsg(
      `Opening your email app for ${petName} — attach any photos before hitting send.`
    );
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form
      className={`lp-form${compact ? " is-compact" : ""}`}
      id={compact ? undefined : "order-form"}
      noValidate
      onSubmit={handleSubmit}
    >
      {session ? (
        <div className="lp-form-signed-in">
          <input type="hidden" name="yourname" value={session.customer.name ?? session.customer.email} />
          <input type="hidden" name="email" value={session.customer.email} />
          <CustomerAvatar name={session.customer.name} email={session.customer.email} />
          <div>
            <strong>{session.customer.name ?? "Signed-in member"}</strong>
            <span>{session.customer.email}</span>
          </div>
        </div>
      ) : (
        <div className="row2">
          <div className="field">
            <label htmlFor={`${uid}-your-name`}>Your name</label>
            <input id={`${uid}-your-name`} name="yourname" autoComplete="name" required />
          </div>
          <div className="field">
            <label htmlFor={`${uid}-email`}>Your email</label>
            <input id={`${uid}-email`} name="email" type="email" autoComplete="email" required />
          </div>
        </div>
      )}

      {/* Visual Product Picker Dropdown with Product Thumbnails */}
      <div className="field" ref={pickerRef}>
        <label id={`${uid}-item-label`} htmlFor={`${uid}-item-btn`}>
          What would you like
        </label>
        <input type="hidden" name="item" value={selected.label} />
        <div className={`lp-select${menuOpen ? " is-open" : ""}`}>
          <button
            id={`${uid}-item-btn`}
            type="button"
            className="lp-select-trigger"
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            aria-labelledby={`${uid}-item-label ${uid}-item-btn`}
            onClick={() => setMenuOpen((o) => !o)}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setMenuOpen(true);
                setSelectedIdx((i) => Math.min(PRODUCT_OPTIONS.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setMenuOpen(true);
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter" && menuOpen) {
                e.preventDefault();
                setMenuOpen(false);
              }
            }}
          >
            {selected.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={selected.image} alt="" className="lp-select-thumb" />
            ) : (
              <span className="lp-select-thumb lp-select-q" aria-hidden="true">?</span>
            )}
            <span className="lp-select-copy">
              <strong>{selected.title}</strong>
              <small>
                {liveSelectedPrice}
                {addonTotal > 0 ? ` (includes +$${addonTotal} add-ons)` : ""} &middot; {selected.meta}
              </small>
            </span>
            <span className="lp-select-caret" aria-hidden="true">&#9662;</span>
          </button>

          {menuOpen && (
            <div
              ref={listRef}
              className="lp-select-menu"
              role="listbox"
              aria-labelledby={`${uid}-item-label`}
            >
              {PRODUCT_OPTIONS.map((opt, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`lp-select-opt${isSelected ? " is-selected" : ""}`}
                    onClick={() => {
                      setSelectedIdx(idx);
                      setSelectedAddons([]);
                      setMenuOpen(false);
                    }}
                  >
                    {opt.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={opt.image} alt="" className="lp-select-opt-img" loading="lazy" />
                    ) : (
                      <span className="lp-select-opt-img lp-select-q" aria-hidden="true">?</span>
                    )}
                    <span className="lp-select-opt-body">
                      <strong>{opt.title}</strong>
                      <small>{opt.meta}</small>
                    </span>
                    <span className="lp-select-opt-price">{opt.price}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {availableAddons.length > 0 && (
        <div className="field">
          <label>
            Optional add-ons <span className="hint">add to your proof &amp; total</span>
          </label>
          <div className="order-addons-grid">
            {availableAddons.map((addon) => {
              const active = selectedAddons.includes(addon.id);
              const imgSrc = addon.image ?? getAddonImage(addon.id);
              return (
                <button
                  key={addon.id}
                  type="button"
                  className={`card-addon-btn card-addon-visual${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => toggleAddon(addon.id)}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={imgSrc} alt="" className="card-addon-thumb" loading="lazy" />
                  <span className="card-addon-copy">
                    <span className="card-addon-name">
                      <i>{active ? "✓" : "+"}</i> {addon.label}
                    </span>
                    <span className="card-addon-price">+${addon.price}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="row2">
        <div className="field">
          <label htmlFor={`${uid}-pet`}>Their name</label>
          <input id={`${uid}-pet`} name="pet" dir="auto" placeholder="Biscuit" required />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-dates`}>
            Dates <span className="hint">as engraved</span>
          </label>
          <input id={`${uid}-dates`} name="dates" dir="auto" placeholder="2011 — 2026" />
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${uid}-msg`}>
          Line to engrave <span className="hint">optional — any language or alphabet</span>
        </label>
        <input id={`${uid}-msg`} name="message" dir="auto" placeholder="Good boy. Always." />
        <p className="order-lang-note">{t("order.anyLanguageNote")}</p>
      </div>

      <fieldset>
        <legend>What do you have?</legend>
        <div className={compact ? "check-grid" : undefined}>
          <div className="check">
            <input type="checkbox" id={`${uid}-clay`} name="h-clay" />
            <label htmlFor={`${uid}-clay`}>A clay paw print from the clinic</label>
          </div>
          <div className="check">
            <input type="checkbox" id={`${uid}-ink`} name="h-ink" />
            <label htmlFor={`${uid}-ink`}>An ink paw or nose print</label>
          </div>
          <div className="check">
            <input type="checkbox" id={`${uid}-fur`} name="h-fur" />
            <label htmlFor={`${uid}-fur`}>A lock of fur</label>
          </div>
          <div className="check">
            <input type="checkbox" id={`${uid}-collar`} name="h-collar" />
            <label htmlFor={`${uid}-collar`}>Their collar and tags</label>
          </div>
          <div className="check">
            <input type="checkbox" id={`${uid}-photo`} name="h-photo" />
            <label htmlFor={`${uid}-photo`}>A photo I&rsquo;d like engraved</label>
          </div>
        </div>
      </fieldset>

      <div className="row2">
        <div className="field">
          <label htmlFor={`${uid}-clinic`}>
            Clinic referral <span className="hint">optional — $10 off</span>
          </label>
          <input id={`${uid}-clinic`} name="clinic" />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-notes`}>Notes / measurements</label>
          <input
            id={`${uid}-notes`}
            name="notes"
            dir="auto"
            placeholder="Print size, urn size, date needed…"
          />
        </div>
      </div>

      <div className="consent">
        <div className="check">
          <input type="checkbox" id={`${uid}-agree`} name="agree" required />
          <label htmlFor={`${uid}-agree`}>
            I&rsquo;m 18 or older, and I&rsquo;ve read the <a href="/terms">Terms of sale</a> and{" "}
            <a href="/privacy">Privacy policy</a>. Nothing is engraved until I approve a proof, and
            I can cancel for a full refund until then.
          </label>
        </div>
      </div>

      <button className="btn btn-primary" type="submit" style={{ width: "100%" }}>
        {t("order.submit")}
      </button>
      {submittedMsg && <div className="form-toast">{submittedMsg}</div>}
      <p className="form-note">
        A 50% deposit locks in your workshop spot &amp; scaled proof (100% refundable before you
        approve). Prefer email?{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
      </p>
      <p className="form-note">
        Please never send a card number by email — we send a secure deposit link to lock in your
        spot, and the remaining 50% balance is due only after you approve your proof. Your photos
        are used only to make your keepsake: we never run face recognition on them, never feed them
        to an AI, and never post them.{" "}
        <a href="/privacy">How we handle your information</a> ·{" "}
        <a href="/refunds">Refunds &amp; remakes</a> · <a href="/shipping">How long it takes</a>
      </p>
    </form>
  );
}
