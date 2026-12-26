"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { PawLink } from "./PawTransitionProvider";
import { KEEPSAKES } from "@/data/keepsakes";
import { IDEAS } from "@/data/ideas";
import { getAddonImage, getAddonsForProduct, UNIVERSAL_ADDONS } from "@/data/addons";
import { CustomerAvatar, useSession } from "./SessionProvider";
import { useLanguage } from "./LanguageProvider";
import {
  EngravingPreview,
  getPreviewMaterial,
  getPreviewShape,
  studioConfigFrom,
  useEngravingPreviewState,
} from "./EngravingPreview";
import { useStoreSettings } from "./StoreSettingsProvider";
import { isRaisedLetteringIncluded, type LetteringStyle, type RaisedLetterFinishId } from "@/data/lettering";
import { basePriceOf, formatMoney, isProductAvailable, priceItem } from "@/lib/pricing";
import { depositRate, type PublicSettings } from "@/lib/publicSettings";
import { orderFormItem } from "@/lib/orderFormItem";
import { readProfile } from "@/lib/savedProfile";
import { intakePhoto } from "@/lib/photoIntake";
import { getProductBySlug } from "@/data/catalog";
import { ClayPrintMeasure } from "./ClayPrintMeasure";
import { ArrivalEstimate } from "./ArrivalEstimate";
import {
  CLINIC_DISCOUNT_PERCENT,
  readStoredReferral,
  type StoredReferral,
} from "@/data/clinics";
import {
  ACCEPT_UPLOAD_ATTR,
  MAX_FILE_BYTES,
  MAX_UPLOAD_FILES,
  isAllowedUploadType,
  isHeicOrPdf,
  checkEngravingDimensions,
} from "@/lib/uploadValidation";

interface ProductOption {
  id: string;
  label: string;
  title: string;
  meta: string;
  image?: string;
}

const PRODUCT_OPTIONS: ProductOption[] = [
  {
    id: "case-8x10",
    label: "The Keepsake Case — 8×10″",
    title: "The Keepsake Case — 8×10″",
    meta: "Clay paw print + lock of fur + collar",
    image: "/images/keepsake-case.webp",
  },
  {
    id: "case-10x12",
    label: "The Keepsake Case — 10×12″",
    title: "The Keepsake Case — 10×12″",
    meta: "Larger frame · clay print + fur + collar",
    image: "/images/keepsake-case.webp",
  },
  ...KEEPSAKES.map((k) => ({
    id: k.id,
    label: k.name,
    title: k.name,
    meta: k.meta,
    image: k.image,
  })),
  ...IDEAS.map((idea) => ({
    id: `idea-${idea.id}`,
    label: idea.title,
    title: idea.title,
    meta: idea.materials,
    image: idea.image,
  })),
  {
    id: "unsure",
    label: "Not sure yet — please advise",
    title: "Not sure yet — please advise",
    meta: "Tell us what you have and we'll recommend a piece",
  },
];

/** What a choice starts at, with the option the form orders. */
function startingPrice(option: ProductOption, settings: PublicSettings): string {
  const chosen = orderFormItem(option.id);
  const product = chosen && getProductBySlug(chosen.productSlug);
  if (!product) return "Free proof";
  const variant = product.variants.find((v) => v.id === chosen.variantId) ?? product.variants[0];
  return formatMoney(basePriceOf(product, settings) + (variant?.priceDelta ?? 0));
}

interface OrderFormProps {
  compact?: boolean;
  initialItemId?: string;
  initialAddons?: string[];
}

export function OrderForm({ compact = false, initialItemId, initialAddons = [] }: OrderFormProps) {
  const uid = useId();
  const { session } = useSession();
  const { t } = useLanguage();
  const { settings } = useStoreSettings();
  const email = settings.workshopEmail;
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);
  const [orderUrl, setOrderUrl] = useState<string | null>(null);
  /** Pieces switched off in the shop can't be ordered here either. */
  const options = useMemo(
    () =>
      PRODUCT_OPTIONS.filter((o) => {
        const chosen = orderFormItem(o.id);
        return !chosen || isProductAvailable(chosen.productSlug, settings);
      }),
    [settings]
  );
  const [selectedId, setSelectedId] = useState<string>(
    () =>
      PRODUCT_OPTIONS.find((o) => o.id === initialItemId || o.id === `idea-${initialItemId}`)?.id ??
      PRODUCT_OPTIONS[0].id
  );
  const [selectedAddons, setSelectedAddons] = useState<string[]>(initialAddons);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);

  // Held in state so the engraving preview can follow along as they type.
  const [petName, setPetName] = useState("");
  const [dates, setDates] = useState("");
  const [message, setMessage] = useState("");

  const [files, setFiles] = useState<File[]>([]);
  const [uploadNote, setUploadNote] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [hasClay, setHasClay] = useState(false);
  const [notes, setNotes] = useState("");
  const [clinic, setClinic] = useState("");
  const [referral, setReferral] = useState<StoredReferral | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pickerRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  const selected = options.find((o) => o.id === selectedId) ?? options[0];
  const selectedIdx = options.indexOf(selected);
  const choose = (id: string) => {
    if (id === selected.id) return;
    setSelectedId(id);
    setSelectedAddons([]);
  };
  const availableAddons = useMemo(() => {
    if (selected.id === "unsure") return [];
    const specific = getAddonsForProduct(selected.id);
    return specific.length > 0 ? specific : UNIVERSAL_ADDONS;
  }, [selected.id]);

  const activeAddons = useMemo(
    () => availableAddons.filter((a) => selectedAddons.includes(a.id)),
    [availableAddons, selectedAddons]
  );
  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) =>
      prev.includes(addonId) ? prev.filter((id) => id !== addonId) : [...prev, addonId]
    );
  };

  const previewProduct = useMemo(
    () => getProductBySlug(selected.id.replace(/^idea-/, "")),
    [selected.id]
  );
  const previewMaterial = useMemo(
    () => getPreviewMaterial(previewProduct?.materials ?? selected.meta, selected.id),
    [previewProduct, selected.meta, selected.id]
  );
  const previewShape = useMemo(() => getPreviewShape(selected.id), [selected.id]);

  /* The design on the preview goes with the order. It used to stay on the
   * page: the workshop got a name and no idea which font it was drawn in. */
  const previewState = useEngravingPreviewState(previewMaterial);
  const [letteringStyle, setLetteringStyle] = useState<LetteringStyle>("engraved");
  const [raisedFinish, setRaisedFinish] = useState<RaisedLetterFinishId>("walnut");
  const chosen = orderFormItem(selected.id);
  const productSlug = chosen?.productSlug;
  useEffect(() => {
    setLetteringStyle(productSlug && isRaisedLetteringIncluded(productSlug) ? "raised" : "engraved");
  }, [productSlug]);
  const studioConfig = studioConfigFrom(previewState, letteringStyle, raisedFinish);

  // The same sum the server does when this arrives.
  const priced = chosen ? priceItem({ ...chosen, addons: activeAddons, studioConfig }, settings) : null;
  const livePrice = priced ? formatMoney(priced.unitPrice) : "Free proof";
  const extras = priced?.addons.reduce((sum, a) => sum + a.price, 0) ?? 0;

  /**
   * Files are normalized before they are accepted, not after.
   *
   * Two things used to fail silently here. An iPhone HEIC passed validation and then would
   * not render in any preview outside Safari, so the customer saw a broken image and
   * assumed the upload failed. And a photo from a good phone camera is routinely over the
   * 12 MB limit, which rejected exactly the customers whose pictures engrave best. Both are
   * now fixed in the browser before the file is added, so the limit is only ever reported
   * for something that genuinely cannot be shrunk.
   */
  const addFiles = async (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setUploadNote("");
    const accepted: File[] = [];
    const notes: string[] = [];
    for (const raw of Array.from(incoming)) {
      if (!isAllowedUploadType(raw.name, raw.type)) {
        setUploadNote(`"${raw.name}" isn't a photo or PDF, so it was skipped.`);
        continue;
      }

      let f = raw;
      try {
        const intake = await intakePhoto(raw);
        URL.revokeObjectURL(intake.previewUrl);
        f = intake.file;
        if (intake.notes.length > 0) notes.push(`"${raw.name}": ${intake.notes.join(" ")}`);
      } catch {
        // Fall back to the original file; validation below still protects the server.
      }

      if (f.size > MAX_FILE_BYTES) {
        setUploadNote(`"${raw.name}" is over 12 MB even after resizing. Please send a smaller copy.`);
        continue;
      }
      accepted.push(f);
    }
    if (notes.length > 0) setUploadNote(notes.join(" "));
    if (accepted.length === 0) return;
    setFiles((prev) => {
      const next = [...prev];
      for (const f of accepted) {
        if (!next.some((e) => e.name === f.name && e.size === f.size)) next.push(f);
      }
      if (next.length > MAX_UPLOAD_FILES) {
        setUploadNote(`We can take ${MAX_UPLOAD_FILES} files per order — the extras were skipped.`);
      }
      return next.slice(0, MAX_UPLOAD_FILES);
    });
    // HEIC has already been converted above, so every accepted file can be measured.
    accepted.slice(0, MAX_UPLOAD_FILES).forEach(inspectDimensions);
  };

  /** Reads the pixel size in the browser and warns if the laser can't use it. */
  const inspectDimensions = (file: File) => {
    if (isHeicOrPdf(file.name, file.type)) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const verdict = checkEngravingDimensions(img.naturalWidth, img.naturalHeight);
      if (!verdict.ok) {
        setUploadNote(`"${file.name}" is ${verdict.reason}`);
      } else if (verdict.quality === "usable") {
        setUploadNote(
          `"${file.name}" will work, though a larger copy would engrave with more detail.`
        );
      }
      URL.revokeObjectURL(url);
    };
    img.onerror = () => URL.revokeObjectURL(url);
    img.src = url;
  };

  const removeFile = (name: string, size: number) => {
    setFiles((prev) => prev.filter((f) => !(f.name === name && f.size === size)));
    setUploadNote("");
  };

  // Details they asked this browser to remember. Read after the page is up, as
  // the server has no way to know them.
  const [profile, setProfile] = useState({ name: "", email: "" });
  useEffect(() => {
    const saved = readProfile();
    setProfile({ name: saved.name, email: saved.email });
    if (saved.clinic) setClinic((prev) => prev || saved.clinic);
  }, []);

  // A family arriving from a clinic's QR card shouldn't have to type the code.
  useEffect(() => {
    const stored = readStoredReferral();
    if (!stored) return;
    setReferral(stored);
    setClinic((prev) => prev || stored.code);
    if (stored.clayDiscMm) {
      setNotes((prev) =>
        /clay disc/i.test(prev) ? prev : `Clay disc: ${stored.clayDiscMm} mm (from clinic).${prev ? ` ${prev}` : ""}`
      );
    }
  }, []);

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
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

    const pet = val("pet") || "pet memorial";
    const payload = {
      source: "order-form",
      customerName: val("yourname"),
      email: val("email"),
      item: selected.title,
      itemId: selected.id,
      priceDisplay: livePrice,
      studioConfig,
      addons: activeAddons.map((a) => ({ id: a.id, label: a.label, price: a.price })),
      petName: val("pet"),
      dates: val("dates"),
      engravingNote: val("message"),
      have,
      clinic: val("clinic"),
      notes: val("notes"),
    };

    const body = new FormData();
    body.append("payload", JSON.stringify(payload));
    files.forEach((f) => body.append("files", f));

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/order", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitting(false);
        setErrorMsg(
          data.error ||
            "We couldn't send that just now — nothing was charged. Please try again, or email us and we'll pick it up."
        );
        return;
      }
      setSubmitting(false);
      setSubmittedMsg(
        `Thank you — your request for ${pet} is with the workshop${
          data.reference ? ` as ${data.reference}` : ""
        }. Your proof comes by email ${settings.proofTurnaround.toLowerCase()}, and nothing is cut until you approve it.`
      );
      setOrderUrl(typeof data.orderUrl === "string" ? data.orderUrl : null);
      setFiles([]);
      form.reset();
      setPetName("");
      setDates("");
      setMessage("");
      setNotes("");
      setHasClay(false);
      setClinic(referral?.code ?? "");
      return;
    } catch {
      setSubmitting(false);
    }

    // Workshop unreachable — hand it to their email client rather than lose the order.
    const subject = `Keepsake request — ${pet}`;
    const emailBody = [
      `Name: ${val("yourname")}`,
      `Email: ${val("email")}`,
      "",
      `Item: ${selected.title}`,
      activeAddons.length > 0
        ? `Add-ons: ${activeAddons.map((a) => `${a.label} (+$${a.price})`).join(", ")}`
        : "",
      `Their name: ${val("pet")}`,
      `Dates: ${val("dates")}`,
      `Line to engrave: ${val("message")}`,
      "",
      `I have: ${have.length ? have.join(", ") : "(nothing listed)"}`,
      `Referred by: ${val("clinic") || "\u2014"}`,
      "",
      `Notes: ${val("notes")}`,
      "",
      "(Please attach your photos to this email before sending.)",
    ].join("\n");

    setErrorMsg(
      "We couldn't reach the workshop, so we've opened your email app instead — please attach your photos before sending."
    );
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(emailBody)}`;
  };

  const rate = depositRate(settings);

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
            <input
              id={`${uid}-your-name`}
              name="yourname"
              autoComplete="name"
              defaultValue={profile.name}
              key={`name-${profile.name}`}
              required
            />
          </div>
          <div className="field">
            <label htmlFor={`${uid}-email`}>Your email</label>
            <input
              id={`${uid}-email`}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={profile.email}
              key={`email-${profile.email}`}
              required
            />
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
                choose(options[Math.min(options.length - 1, selectedIdx + 1)].id);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setMenuOpen(true);
                choose(options[Math.max(0, selectedIdx - 1)].id);
              } else if (e.key === "Enter" && menuOpen) {
                e.preventDefault();
                setMenuOpen(false);
              }
            }}
          >
            {selected.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img decoding="async" src={selected.image} alt="" className="lp-select-thumb" />
            ) : (
              <span className="lp-select-thumb lp-select-q" aria-hidden="true">?</span>
            )}
            <span className="lp-select-copy">
              <strong>{selected.title}</strong>
              <small>
                {livePrice}
                {extras > 0 ? ` (includes ${formatMoney(extras)} of add-ons)` : ""} &middot; {selected.meta}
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
              {options.map((opt) => {
                const isSelected = opt.id === selected.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`lp-select-opt${isSelected ? " is-selected" : ""}`}
                    onClick={() => {
                      choose(opt.id);
                      setMenuOpen(false);
                    }}
                  >
                    {opt.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img decoding="async" src={opt.image} alt="" className="lp-select-opt-img" loading="lazy" />
                    ) : (
                      <span className="lp-select-opt-img lp-select-q" aria-hidden="true">?</span>
                    )}
                    <span className="lp-select-opt-body">
                      <strong>{opt.title}</strong>
                      <small>{opt.meta}</small>
                    </span>
                    <span className="lp-select-opt-price">{startingPrice(opt, settings)}</span>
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
                  <img decoding="async" src={imgSrc} alt="" className="card-addon-thumb" loading="lazy" />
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
          <input
            id={`${uid}-pet`}
            name="pet"
            dir="auto"
            placeholder="Biscuit"
            maxLength={120}
            value={petName}
            onChange={(e) => setPetName(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor={`${uid}-dates`}>
            Dates <span className="hint">as engraved</span>
          </label>
          <input
            id={`${uid}-dates`}
            name="dates"
            dir="auto"
            placeholder="2011 — 2026"
            maxLength={120}
            value={dates}
            onChange={(e) => setDates(e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${uid}-msg`}>
          Line to engrave <span className="hint">optional — any language or alphabet</span>
        </label>
        <input
          id={`${uid}-msg`}
          name="message"
          dir="auto"
          placeholder="Good boy. Always."
          maxLength={400}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
        <p className="order-lang-note">{t("order.anyLanguageNote")}</p>
      </div>

      <div className="field">
        <label>
          How it will look <span className="hint">updates as you type</span>
        </label>
        <EngravingPreview
          petName={petName}
          dates={dates}
          message={message}
          material={previewMaterial}
          shape={previewShape}
          productSlug={productSlug}
          previewState={previewState}
          letteringStyle={letteringStyle}
          raisedFinish={raisedFinish}
          onLetteringChange={(style, finish) => {
            setLetteringStyle(style);
            setRaisedFinish(finish);
          }}
        />
      </div>

      <fieldset>
        <legend>What do you have?</legend>
        <div className={compact ? "check-grid" : undefined}>
          <div className="check">
            <input
              type="checkbox"
              id={`${uid}-clay`}
              name="h-clay"
              checked={hasClay}
              onChange={(e) => setHasClay(e.target.checked)}
            />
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

      {hasClay && (
        <div className="field">
          <label>
            Measure the clay print{" "}
            <span className="hint">
              so we cut the recess to fit — no ruler needed
            </span>
          </label>
          <ClayPrintMeasure
            compact={compact}
            onMeasured={(mm) =>
              setNotes((prev) => {
                const without = prev.replace(/Clay disc: [\d.]+ ?mm\.?\s*/i, "").trim();
                return `Clay disc: ${mm} mm.${without ? ` ${without}` : ""}`;
              })
            }
          />
        </div>
      )}

      <div className="field">
        <label htmlFor={`${uid}-files`}>
          Photos{" "}
          <span className="hint">
            optional — their photo, the ink paw card, or the clay print beside a ruler
          </span>
        </label>
        <div
          className={`lp-dropzone${dragOver ? " is-dragover" : ""}`}
          role="button"
          tabIndex={0}
          aria-label="Choose photos or drag them here"
          onClick={() => fileInputRef.current?.click()}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              fileInputRef.current?.click();
            }
          }}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addFiles(e.dataTransfer.files);
          }}
        >
          <span className="lp-dropzone-btn">Choose photos</span>
          <span className="lp-dropzone-copy">
            or drag them here — up to {MAX_UPLOAD_FILES} files, 12 MB each
          </span>
          <input
            ref={fileInputRef}
            id={`${uid}-files`}
            type="file"
            multiple
            accept={ACCEPT_UPLOAD_ATTR}
            className="lp-dropzone-input"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>
        <p className="lp-upload-hint">
          Straight off your phone is ideal — the laser reads contrast, not megapixels. We tell you
          here and now if a photo is too small to engrave well.
        </p>
        {files.length > 0 && (
          <ul className="lp-upload-list">
            {files.map((f) => (
              <li key={`${f.name}-${f.size}`} className="lp-upload-item">
                <span className="lp-upload-name">{f.name}</span>
                <span className="lp-upload-size">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                <button
                  type="button"
                  className="lp-upload-rm"
                  aria-label={`Remove ${f.name}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(f.name, f.size);
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {uploadNote && <p className="lp-upload-hint">{uploadNote}</p>}
      </div>

      <div className="row2">
        <div className="field">
          <label htmlFor={`${uid}-clinic`}>
            Clinic referral{" "}
            <span className="hint">optional — {CLINIC_DISCOUNT_PERCENT}% off</span>
          </label>
          <input
            id={`${uid}-clinic`}
            name="clinic"
            value={clinic}
            onChange={(e) => setClinic(e.target.value)}
            placeholder="Code from your clinic's card"
          />
          {referral && (
            <p className="lp-upload-hint">
              {referral.name
                ? `${referral.name} sent you — ${CLINIC_DISCOUNT_PERCENT}% off is applied.`
                : `Code ${referral.code} applied — ${CLINIC_DISCOUNT_PERCENT}% off.`}
            </p>
          )}
        </div>
        <div className="field">
          <label htmlFor={`${uid}-notes`}>Notes / measurements</label>
          <input
            id={`${uid}-notes`}
            name="notes"
            dir="auto"
            placeholder="Print size, urn size, date needed…"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      <ArrivalEstimate />

      <div className="consent">
        <div className="check">
          <input type="checkbox" id={`${uid}-agree`} name="agree" required />
          <label htmlFor={`${uid}-agree`}>
            I&rsquo;m 18 or older, and I&rsquo;ve read the <PawLink href="/terms">Terms of sale</PawLink> and{" "}
            <PawLink href="/privacy">Privacy policy</PawLink>. Nothing is engraved until I approve a proof, and
            I can cancel for a full refund until then.
          </label>
        </div>
      </div>

      <button
        className="btn btn-primary"
        type="submit"
        style={{ width: "100%" }}
        disabled={submitting || !settings.acceptingOrders}
      >
        {submitting ? "Sending to the workshop…" : t("order.submit")}
      </button>
      {!settings.acceptingOrders && (
        <div className="form-toast" role="status">
          {settings.pauseMessage}
        </div>
      )}
      {submittedMsg && (
        <div className="form-toast" role="status">
          {submittedMsg}
          {orderUrl && (
            <>
              {" "}
              <PawLink href={orderUrl}>See your order</PawLink>
            </>
          )}
        </div>
      )}
      {errorMsg && (
        <div className="form-toast" role="alert">
          {errorMsg}
        </div>
      )}
      <p className="form-note">
        {rate > 0
          ? `A ${Math.round(rate * 100)}% deposit holds your place in the workshop and is 100% refundable before you approve your proof. `
          : "Nothing is due until you approve your proof. "}
        Prefer email?{" "}
        <a href={`mailto:${email}`}>{email}</a>
      </p>
      <p className="form-note">
        Please never send a card number by email. We send a secure payment link instead
        {rate > 0 && rate < 1 ? ", and the balance is due only after you approve your proof" : ""}.
        Your photos
        are used only to make your keepsake: we never run face recognition on them, never feed them
        to an AI, and never post them.{" "}
        <PawLink href="/privacy">How we handle your information</PawLink> ·{" "}
        <PawLink href="/refunds">Refunds &amp; remakes</PawLink> · <PawLink href="/shipping">How long it takes</PawLink>
      </p>
    </form>
  );
}
