"use client";

import { DragEvent, FormEvent, Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  PlacedOrderRecord,
  readPlacedOrders,
  rememberPlacedOrder,
  useCart,
} from "./CartProvider";
import { OrderConfirmation } from "./OrderConfirmation";
import { useSession } from "./SessionProvider";
import { PawLink } from "./PawTransitionProvider";
import { useStoreSettings } from "./StoreSettingsProvider";
import { readStoredReferral } from "@/data/clinics";
import { US_STATES } from "@/data/usStates";
import { SAMPLE_SESSION } from "@/lib/account/sampleData";
import { loadBagPhoto } from "@/lib/bagPhotos";
import { isValidEmail, isValidZip } from "@/lib/contactChecks";
import { PAYMENT_METHOD_LABELS, type PaymentMethod, type PaymentPlan } from "@/lib/deposit";
import { lineFacts } from "@/lib/lineFacts";
import { intakePhoto } from "@/lib/photoIntake";
import { formatMoney, quoteOrder, type ShippingTier } from "@/lib/pricing";
import { transitText } from "@/lib/leadTime";
import type { PublicSettings } from "@/lib/publicSettings";
import { readProfile } from "@/lib/savedProfile";
import {
  checkEngravingDimensions,
  isAllowedUploadType,
  MAX_FILE_BYTES,
  MAX_PLACED_PHOTOS,
  MAX_UPLOAD_FILES,
} from "@/lib/uploadValidation";

/** The address bar carries the order number, so a reload shows the order again
 *  instead of an empty checkout. */
const PLACED_PARAM = "placed";

export function CheckoutClient() {
  const { items, subtotal, clearCart, hydrated } = useCart();
  const { session } = useSession();
  const { settings, setSettings } = useStoreSettings();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [clinicName, setClinicName] = useState("");

  const [wantsPickup, setWantsPickup] = useState(false);
  const [shippingTier, setShippingTier] = useState<ShippingTier>("standard");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zip, setZip] = useState("");
  // Gift orders: a third of this is bought for someone else, and the proof
  // must come to the buyer so the piece stays a surprise.
  const [isGift, setIsGift] = useState(false);
  const [giftRecipient, setGiftRecipient] = useState("");
  const [giftNote, setGiftNote] = useState("");

  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("deposit");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");

  const [files, setFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadNote, setUploadNote] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [wordsChecked, setWordsChecked] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ field?: string; message: string } | null>(null);
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderRecord | null>(null);

  const fulfillment = wantsPickup && settings.localPickupEnabled ? "pickup" : "ship";
  const sellable = useMemo(() => items.filter((it) => !it.unavailable), [items]);

  useEffect(() => {
    const placed = new URLSearchParams(window.location.search).get(PLACED_PARAM);
    if (placed) setPlacedOrder(readPlacedOrders().find((o) => o.orderNumber === placed) ?? null);

    // Fill in what this browser remembers, never over something already typed.
    const p = readProfile();
    setFullName((v) => v || p.name);
    setEmail((v) => v || p.email);
    setPhone((v) => v || p.phone);
    setAddress((v) => v || p.address);
    setCity((v) => v || p.city);
    setState((v) => v || p.state);
    setZip((v) => v || p.zip);
    const referral = readStoredReferral();
    setClinicName((v) => v || referral?.code || p.clinic);
  }, []);

  useEffect(() => {
    const customer = session?.customer;
    if (!customer || customer.id === SAMPLE_SESSION.customer.id) return;
    setFullName((v) => v || customer.name || "");
    setEmail((v) => v || customer.email || "");
  }, [session]);

  const filePreviews = useMemo(
    () =>
      files.map((f) => ({
        file: f,
        url: f.type.startsWith("image/") ? URL.createObjectURL(f) : null,
      })),
    [files]
  );

  useEffect(() => {
    return () => {
      for (const p of filePreviews) {
        if (p.url) URL.revokeObjectURL(p.url);
      }
    };
  }, [filePreviews]);

  /**
   * iPhone photos arrive as HEIC, which only Safari can draw, and the preview strip below
   * builds an object URL for anything with an image MIME type. Converting here means the
   * thumbnail always renders; oversized photos are shrunk rather than refused.
   */
  const addIncomingFiles = async (incoming: FileList | File[] | null) => {
    if (!incoming) return;
    // Copied now: clearing the picker empties the list it came from.
    const list = Array.from(incoming);
    const accepted: File[] = [];
    const notes: string[] = [];
    setUploadNote("");
    for (const raw of list) {
      // By name as well as type: Windows and Android hand over HEIC with none.
      if (!isAllowedUploadType(raw.name, raw.type)) {
        notes.push(`"${raw.name}" isn't a JPG, PNG, WebP, HEIC or PDF, so it was left out.`);
        continue;
      }
      let f = raw;
      try {
        const intake = await intakePhoto(raw);
        URL.revokeObjectURL(intake.previewUrl);
        f = intake.file;
        if (intake.width > 0) {
          const size = checkEngravingDimensions(intake.width, intake.height);
          if (!size.ok) notes.push(`"${raw.name}" is ${size.reason}`);
        }
        if (intake.notes.length > 0) notes.push(`"${raw.name}": ${intake.notes.join(" ")}`);
      } catch {
        // Keep the original; the size check below still guards the server.
      }
      if (f.size > MAX_FILE_BYTES) {
        notes.push(`"${raw.name}" is over 12 MB even after resizing, so it was left out.`);
        continue;
      }
      accepted.push(f);
    }
    const fresh = accepted.filter((f) => !files.some((m) => m.name === f.name && m.size === f.size));
    const room = Math.max(0, MAX_UPLOAD_FILES - files.length);
    if (fresh.length > room) {
      notes.push(`We can take ${MAX_UPLOAD_FILES} files here. The rest were left out, and you can email them to us.`);
    }
    if (notes.length > 0) setUploadNote(notes.join(" "));
    setFiles((prev) => [...prev, ...fresh].slice(0, MAX_UPLOAD_FILES));
  };

  const removeFileAt = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
    setUploadNote("");
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node | null)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    addIncomingFiles(e.dataTransfer.files);
  };

  const quoteWith = (current: PublicSettings) =>
    quoteOrder(
      {
        lines: sellable,
        fulfillment,
        shippingTier,
        // Until a state is chosen the total leaves tax out and says so.
        state: state || "OUT",
        clinicCode: clinicName,
        paymentPlan,
      },
      current,
    );
  const quote = quoteWith(settings);
  const { depositPercent, depositAmount, amountDueToday, balanceDue } = quote.deposit;
  const taxKnown = fulfillment === "pickup" || state !== "";
  const byCard = settings.cardPayments;
  const depositOffered = !byCard && depositPercent > 0 && depositPercent < 100;

  /** The first thing standing between this form and an order. */
  const firstProblem = (): { field: string; message: string } | null => {
    if (!fullName.trim()) return { field: "co-name", message: "Please enter your name." };
    if (!isValidEmail(email)) {
      return {
        field: "co-email",
        message: "Please check your email address. Your proof is sent there.",
      };
    }
    if (fulfillment === "ship") {
      if (!address.trim()) return { field: "co-address", message: "Please enter your street address." };
      if (!city.trim()) return { field: "co-city", message: "Please enter your city." };
      if (!state) return { field: "co-state", message: "Please choose your state." };
      if (!isValidZip(zip)) {
        return { field: "co-zip", message: "Please check your ZIP code. It should be five digits." };
      }
    }
    if (!wordsChecked) {
      return { field: "co-words", message: "Please check the words to engrave, then tick the box above." };
    }
    return null;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const problem = firstProblem();
    setError(problem);
    if (problem) {
      document.getElementById(problem.field)?.focus();
      return;
    }
    if (sellable.length !== items.length) {
      setError({ message: "One of these pieces isn't available right now. Please remove it from your bag first." });
      return;
    }

    setSubmitting(true);
    try {
      // Photos placed in a piece, from where the builder kept them.
      const placed = await Promise.all(items.map((it) => (it.photo ? loadBagPhoto(it.photo) : null)));
      const missing = items.filter((it, i) => it.photo && !placed[i]);
      if (missing.length > 0 && files.length === 0) {
        setError({
          message: `This browser no longer has the photo for ${missing.map((m) => m.productName).join(" and ")}. Please attach it above, then place your order.`,
        });
        return;
      }
      const placedFiles = placed.filter((f): f is File => f !== null);
      if (placedFiles.length > MAX_PLACED_PHOTOS) {
        setError({ message: `We can take ${MAX_PLACED_PHOTOS} photo pieces in one order. Please split this into two.` });
        return;
      }

      const body = new FormData();
      body.append(
        "payload",
        JSON.stringify({
          customerName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          clinic: clinicName.trim(),
          fulfillment,
          shippingTier,
          address: address.trim(),
          city: city.trim(),
          state,
          zip: zip.trim(),
          isGift,
          giftRecipient: giftRecipient.trim(),
          giftNote: giftNote.trim(),
          paymentPlan,
          paymentMethod: byCard ? "card" : paymentMethod,
          expectedTotal: quote.total,
          items,
        }),
      );
      for (const f of [...placedFiles, ...files]) body.append("files", f);

      const res = await fetch("/api/order", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.settings) setSettings(data.settings as PublicSettings);
        setError({
          message:
            data.error ||
            "We couldn't take your order just now. Nothing was charged. Please try again, or email us and we'll pick it up.",
        });
        return;
      }

      const record: PlacedOrderRecord = {
        orderNumber: data.reference,
        orderUrl: data.orderUrl,
        placedAt: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        customerName: fullName.trim(),
        email: email.trim(),
        fulfillment,
        shippingLabel: data.shippingLabel,
        shippingCost: data.shippingCost,
        subtotal: data.subtotal,
        discountAmount: data.discountAmount,
        discountLabel: data.discountLabel,
        taxAmount: data.taxAmount,
        taxRate: data.taxRate,
        total: data.total,
        paymentPlan,
        paymentMethod: byCard ? "card" : paymentMethod,
        depositPercent: data.depositPercent,
        depositAmount: data.depositAmount,
        balanceDue: data.balanceDue,
        items: [...items],
      };
      rememberPlacedOrder(record);
      window.history.replaceState(null, "", `?${PLACED_PARAM}=${encodeURIComponent(record.orderNumber)}`);
      clearCart();
      if (typeof data.payUrl === "string") {
        // Stripe's page takes the card and comes back to their order page.
        window.location.assign(data.payUrl);
        return;
      }
      setPlacedOrder(record);
      window.scrollTo({ top: 0 });
    } catch {
      setError({
        message: "We couldn't reach the workshop just now. Nothing was charged. Please check your connection and try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const invalid = (field: string) =>
    error?.field === field ? { "aria-invalid": true, "aria-describedby": "co-error" } : {};

  if (placedOrder) return <OrderConfirmation order={placedOrder} />;

  return (
    <section style={{ paddingTop: 16, paddingBottom: 96 }}>
      <div className="wrap">
        <nav className="lp-breadcrumb" aria-label="Breadcrumb">
          <PawLink href="/shop">Shop</PawLink>
          <span aria-hidden="true">/</span>
          <PawLink href="/bag">Bag</PawLink>
          <span aria-hidden="true">/</span>
          <span>Checkout</span>
        </nav>

        <h1 style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)", marginBottom: 10 }}>
          Checkout &amp; <span className="accent-gold">proof details</span>
        </h1>
        <p className="lede" style={{ marginBottom: 32 }}>
          {byCard
            ? "You pay by card on the next page. We then email your proof, and you can cancel for a full refund any time before you approve it."
            : "Nothing is charged on this page. We send your proof first, by email, and nothing is cut until you approve it."}
        </p>

        {!settings.acceptingOrders ? (
          <div className="lp-bag-page-empty">
            <p style={{ marginBottom: 18 }}>
              {settings.pauseMessage || "We've paused new orders for a little while."}
            </p>
            <p>
              Your bag is kept. Questions? Email{" "}
              <a href={`mailto:${settings.workshopEmail}`}>{settings.workshopEmail}</a>.
            </p>
          </div>
        ) : hydrated && items.length === 0 ? (
          <div className="lp-bag-page-empty">
            <p style={{ marginBottom: 18 }}>Your bag is currently empty.</p>
            <PawLink href="/shop" className="btn btn-primary">
              Browse keepsakes
            </PawLink>
            <p style={{ marginTop: 18 }}>
              Already ordered? <PawLink href="/account">See your orders</PawLink>
            </p>
          </div>
        ) : (
          <form className="lp-checkout-grid" onSubmit={handleSubmit} noValidate>
            {/* LEFT COLUMN: Contact, Fulfillment, Payment */}
            <div className="lp-checkout-main">
              {/* 1. Contact */}
              <div className="lp-checkout-card">
                <h2>1. Contact &amp; proof delivery</h2>
                <div className="lp-pdp-pers-grid">
                  <label className="lp-field">
                    <span>Full name *</span>
                    <input
                      id="co-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      {...invalid("co-name")}
                    />
                  </label>
                  <label className="lp-field">
                    <span>Email address *</span>
                    <input
                      id="co-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      {...invalid("co-email")}
                    />
                  </label>
                </div>
                <div className="lp-pdp-pers-grid" style={{ marginTop: 12 }}>
                  <label className="lp-field">
                    <span>Phone number (optional)</span>
                    <input
                      type="tel"
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </label>
                  <label className="lp-field">
                    <span>Veterinary clinic code or name (optional)</span>
                    <input
                      type="text"
                      value={clinicName}
                      onChange={(e) => setClinicName(e.target.value)}
                      placeholder="From the card your clinic gave you"
                    />
                  </label>
                </div>
                {quote.discountAmount > 0 && (
                  <p className="lp-upload-hint" role="status">
                    {quote.discountPercent}% off for coming from your clinic: −{formatMoney(quote.discountAmount)}
                  </p>
                )}

                <div className="lp-upload" style={{ marginTop: 18 }}>
                  <div className="lp-field">
                    <span>Their photo, or a photo of the clay print (optional)</span>
                    <div
                      role="button"
                      tabIndex={0}
                      className={`lp-dropzone${isDragging ? " is-dragover" : ""}`}
                      onClick={() => fileInputRef.current?.click()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          fileInputRef.current?.click();
                        }
                      }}
                      onDragEnter={handleDragOver}
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      aria-label="Drag and drop photos or click to choose files"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif,application/pdf"
                        multiple
                        className="lp-dropzone-input"
                        onChange={(e) => {
                          addIncomingFiles(e.target.files);
                          e.target.value = "";
                        }}
                      />
                      <span className="lp-dropzone-btn">Choose files</span>
                      <span className="lp-dropzone-copy">
                        {isDragging
                          ? "Drop your photos here"
                          : files.length > 0
                          ? `Drag & drop more photos here (${files.length} of ${MAX_UPLOAD_FILES} attached)`
                          : "Drag & drop photos here, or click to browse"}
                      </span>
                    </div>
                  </div>
                  <p className="lp-upload-hint">
                    Daylight, their face filling the frame. For a clay print, lay it next to a ruler.
                    Up to six files, 12&nbsp;MB each. You can also send them later by reply &mdash;
                    nothing is cut until you approve the proof.
                  </p>
                  {uploadNote && (
                    <p className="lp-upload-hint" style={{ color: "var(--yellow)" }}>
                      {uploadNote}
                    </p>
                  )}
                  {filePreviews.length > 0 && (
                    <ul className="lp-upload-list">
                      {filePreviews.map((item, idx) => (
                        <li key={`${item.file.name}-${item.file.size}`} className="lp-upload-item">
                          {item.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img decoding="async" src={item.url} alt="" className="lp-upload-thumb" />
                          ) : (
                            <span className="lp-upload-pdf">PDF</span>
                          )}
                          <span className="lp-upload-name">{item.file.name}</span>
                          <span className="lp-upload-size">
                            {(item.file.size / 1024 / 1024).toFixed(1)} MB
                          </span>
                          <button
                            type="button"
                            className="lp-upload-rm"
                            aria-label={`Remove ${item.file.name}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFileAt(idx);
                            }}
                          >
                            &times;
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              {/* 2. Delivery / Pickup */}
              <div className="lp-checkout-card">
                <h2>{settings.localPickupEnabled ? "2. Delivery or Schaumburg pickup" : "2. Delivery"}</h2>
                {settings.localPickupEnabled && (
                  <div className="lp-checkout-radio-row" role="group" aria-label="How you get it">
                    <button
                      type="button"
                      aria-pressed={fulfillment === "ship"}
                      className={`lp-choice-pill${fulfillment === "ship" ? " is-active" : ""}`}
                      onClick={() => setWantsPickup(false)}
                    >
                      Ship to my address
                    </button>
                    <button
                      type="button"
                      aria-pressed={fulfillment === "pickup"}
                      className={`lp-choice-pill${fulfillment === "pickup" ? " is-active" : ""}`}
                      onClick={() => setWantsPickup(true)}
                    >
                      Free pickup — {settings.pickupLocation}
                    </button>
                  </div>
                )}

                {fulfillment === "ship" ? (
                  <div style={{ marginTop: 16 }}>
                    <label className="lp-field">
                      <span>Street address *</span>
                      <input
                        id="co-address"
                        type="text"
                        autoComplete="street-address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        {...invalid("co-address")}
                      />
                    </label>
                    <div className="lp-checkout-addr-row" style={{ marginTop: 12 }}>
                      <label className="lp-field">
                        <span>City *</span>
                        <input
                          id="co-city"
                          type="text"
                          autoComplete="address-level2"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          {...invalid("co-city")}
                        />
                      </label>
                      <label className="lp-field">
                        <span>State *</span>
                        <select
                          id="co-state"
                          autoComplete="address-level1"
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          {...invalid("co-state")}
                        >
                          <option value="">Choose</option>
                          {US_STATES.map(([code, name]) => (
                            <option key={code} value={code}>
                              {name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="lp-field">
                        <span>ZIP *</span>
                        <input
                          id="co-zip"
                          type="text"
                          inputMode="numeric"
                          autoComplete="postal-code"
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          {...invalid("co-zip")}
                        />
                      </label>
                    </div>

                    <div className="lp-pdp-variants" role="radiogroup" aria-label="Shipping speed" style={{ marginTop: 16 }}>
                      <ChoiceButton
                        active={shippingTier === "standard"}
                        onClick={() => setShippingTier("standard")}
                        title="USPS Priority Mail"
                        detail={`Usually ${transitText()} in the post, once your piece is made`}
                        price={
                          subtotal >= settings.freeShippingThreshold || settings.standardShippingCost === 0
                            ? "FREE"
                            : formatMoney(settings.standardShippingCost)
                        }
                      />
                      <ChoiceButton
                        active={shippingTier === "express"}
                        onClick={() => setShippingTier("express")}
                        title="USPS Priority Mail Express"
                        detail="Usually 1–3 days in the post, once your piece is made"
                        price={formatMoney(settings.expressShippingCost)}
                      />
                    </div>
                    <p className="lp-upload-hint" style={{ marginTop: 10 }}>
                      Making it takes {settings.productionTurnaround} after you approve your proof.
                    </p>

                    <div className="lp-gift">
                      <label className="lp-gift-toggle">
                        <input
                          type="checkbox"
                          checked={isGift}
                          onChange={(e) => setIsGift(e.target.checked)}
                        />
                        <span>
                          <strong>This is a gift for someone else</strong>
                          <small>
                            We send the packing slip without prices, and your proof comes to you
                            rather than to them.
                          </small>
                        </span>
                      </label>

                      {isGift && (
                        <div className="lp-gift-fields">
                          <label className="lp-field">
                            <span>Who it is going to</span>
                            <input
                              type="text"
                              value={giftRecipient}
                              onChange={(e) => setGiftRecipient(e.target.value)}
                              placeholder="Their name — ship to the address above"
                            />
                          </label>
                          <label className="lp-field">
                            <span>A short note, handwritten by us</span>
                            <textarea
                              rows={3}
                              value={giftNote}
                              onChange={(e) => setGiftNote(e.target.value)}
                              maxLength={240}
                              placeholder="Thinking of you both. — Mikey"
                            />
                          </label>
                          <p className="lp-gift-hint">
                            Leave the note blank if you would rather say nothing. Grief counsellors
                            make the point that a memorial is not right for everyone, so we send
                            nothing that reads as a sales pitch.
                          </p>
                        </div>
                      )}
                    </div>

                  </div>
                ) : (
                  <p className="lp-pickup-info">
                    Pick up directly from our workshop in <strong>{settings.pickupLocation}</strong> (no
                    shipping fee). You can also drop off a clay paw print or collar in person when we
                    finalize your proof.
                  </p>
                )}
              </div>

              {/* 3. The words. The last look before the order is placed, for a
                  person or for an assistant ordering on their behalf. */}
              <div className="lp-checkout-card">
                <h2>3. Check the words</h2>
                <dl className="acct-dl lp-check-words">
                  {items.map((item) => {
                    const p = item.personalization;
                    return (
                      <Fragment key={item.lineId}>
                        <dt>
                          {item.productName}
                          {item.quantity > 1 && ` × ${item.quantity}`}
                          <br />
                          <small>{item.variantLabel}</small>
                        </dt>
                        <dd>
                          {p.petName.trim() ? `Name: ${p.petName.trim()}` : "No name. We'll check with you before we make the proof."}
                          {p.dates.trim() && <><br />Dates: {p.dates.trim()}</>}
                          {p.engravingNote.trim() && <><br />Line: {p.engravingNote.trim()}</>}
                        </dd>
                      </Fragment>
                    );
                  })}
                </dl>
                <label className="lp-gift-toggle" style={{ marginTop: 14 }}>
                  <input
                    id="co-words"
                    type="checkbox"
                    name="wordsChecked"
                    required
                    checked={wordsChecked}
                    onChange={(e) => setWordsChecked(e.target.checked)}
                    {...invalid("co-words")}
                  />
                  <span>
                    <strong>These words are right, letter for letter *</strong>
                    <small>You see them once more on your proof, and can still change them there.</small>
                  </span>
                </label>
              </div>

              {/* 4. Payment. With Stripe's keys set, a card is taken on Stripe's
                  page. Without them the workshop emails a link. */}
              <div className="lp-checkout-card">
                <h2>{byCard ? "4. Pay by card" : <>4. How you&rsquo;d like to pay</>}</h2>
                <p className="lp-deposit-intro">
                  {byCard ? (
                    <>
                      The next page is Stripe&rsquo;s secure payment page. We never see your card
                      number.
                    </>
                  ) : (
                    <>
                      We&rsquo;ll email you a secure payment link.
                      {depositPercent > 0
                        ? " Your place in the queue is held once that first payment arrives."
                        : " There is no deposit. The total is due after you approve your proof."}
                    </>
                  )}
                </p>

                {depositOffered && (
                  <div className="lp-pdp-variants" role="radiogroup" aria-label="Payment option">
                    <ChoiceButton
                      active={paymentPlan === "deposit"}
                      onClick={() => setPaymentPlan("deposit")}
                      title={`${depositPercent}% deposit first`}
                      detail={`The other ${formatMoney(quote.total - depositAmount)} after you approve your proof`}
                      price={formatMoney(depositAmount)}
                    />
                    <ChoiceButton
                      active={paymentPlan === "full"}
                      onClick={() => setPaymentPlan("full")}
                      title="Pay it all at once"
                      detail="Nothing left to pay when you approve your proof"
                      price={formatMoney(quote.total)}
                    />
                  </div>
                )}

                {!byCard && (
                  <div style={{ marginTop: 18 }}>
                    <span className="lp-deposit-sublabel">Preferred payment method</span>
                    <div className="lp-pay-methods" role="radiogroup" aria-label="Payment method">
                      {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => (
                        <button
                          key={method}
                          type="button"
                          role="radio"
                          aria-checked={paymentMethod === method}
                          className={`lp-express-btn${paymentMethod === method ? " is-active" : ""}`}
                          onClick={() => setPaymentMethod(method)}
                        >
                          {PAYMENT_METHOD_LABELS[method]}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <p className="lp-pickup-info" style={{ marginTop: 14 }}>
                  <strong>100% refundable before proof approval.</strong> Change the wording as many
                  times as you like, or cancel for a full refund right up until you approve.
                </p>

                {error && (
                  <p className="lp-checkout-error" id="co-error" role="alert">
                    {error.message}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 20 }}
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting
                    ? "Placing your order…"
                    : byCard
                      ? `Place order and pay${taxKnown ? ` ${formatMoney(quote.total)}` : ""}`
                      : "Place your order"}
                </button>
                <p className="lp-bag-proof-note" style={{ marginTop: 12 }}>
                  {!byCard && "Nothing is charged now. "}By placing your order you agree to our{" "}
                  <PawLink href="/terms">Terms of Sale</PawLink> and{" "}
                  <PawLink href="/refunds">refund policy</PawLink>.
                </p>
              </div>
            </div>

            {/* RIGHT COLUMN: Order Summary */}
            <aside className="lp-summary-card">
              <h2>Your order ({items.reduce((s, i) => s + i.quantity, 0)})</h2>
              <div className="lp-checkout-items">
                {items.map((item) => (
                  <div key={item.lineId} className="lp-checkout-mini-row">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img decoding="async" src={item.image} alt="" />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong>
                        {item.productName} &times; {item.quantity}
                      </strong>
                      <small>{item.variantLabel}</small>
                      {lineFacts(item).map((f) => (
                        <small key={f.label} style={{ color: "var(--yellow)" }}>
                          {f.value}
                        </small>
                      ))}
                      {item.addons.length > 0 && (
                        <small>{item.addons.map((a) => `+ ${a.label}`).join(", ")}</small>
                      )}
                      {item.unavailable && <small>Not available right now. Please remove it.</small>}
                    </div>
                    <strong>{item.unavailable ? "—" : formatMoney(item.unitPrice * item.quantity)}</strong>
                  </div>
                ))}
              </div>

              <div className="lp-summary-lines">
                <div>
                  <span>Subtotal</span>
                  <strong>{formatMoney(quote.subtotal)}</strong>
                </div>
                {quote.discountAmount > 0 && (
                  <div>
                    <span>{quote.discountLabel}</span>
                    <strong>−{formatMoney(quote.discountAmount)}</strong>
                  </div>
                )}
                <div>
                  <span>{fulfillment === "pickup" ? "Pickup" : "Shipping"}</span>
                  <strong>{quote.shippingCost === 0 ? "Free" : formatMoney(quote.shippingCost)}</strong>
                </div>
                <div>
                  <span>Sales tax{quote.taxRate > 0 ? ` (Illinois, ${quote.taxRate}%)` : ""}</span>
                  <strong>
                    {!taxKnown ? "Choose your state" : quote.taxAmount === 0 ? "None" : formatMoney(quote.taxAmount)}
                  </strong>
                </div>
                <div className="lp-summary-total">
                  <span>{taxKnown ? "Order total" : "Total before tax"}</span>
                  <strong>{formatMoney(quote.total)}</strong>
                </div>
                {!byCard && amountDueToday > 0 && (
                  <div className="lp-summary-balance">
                    <span>First payment, from the link we email</span>
                    <strong>{formatMoney(amountDueToday)}</strong>
                  </div>
                )}
                {!byCard && (
                  <div className="lp-summary-balance">
                    <span>Due after you approve the proof</span>
                    <strong>{formatMoney(balanceDue)}</strong>
                  </div>
                )}
              </div>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}

function ChoiceButton({
  active,
  onClick,
  title,
  detail,
  price,
}: {
  active: boolean;
  onClick: () => void;
  title: string;
  detail: string;
  price: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      className={`lp-pdp-variant-btn${active ? " is-active" : ""}`}
      onClick={onClick}
    >
      <div>
        <strong>{title}</strong>
        <small>{detail}</small>
      </div>
      <span className="lp-pdp-variant-price">{price}</span>
    </button>
  );
}
