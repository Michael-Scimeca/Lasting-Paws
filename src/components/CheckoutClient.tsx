"use client";

import { DragEvent, FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { ORDERS_STORAGE_KEY, PlacedOrderRecord, useCart } from "./CartProvider";
import { useSession } from "./SessionProvider";
import { PawLink } from "./PawTransitionProvider";
import {
  calculateDeposit,
  DEPOSIT_PERCENT,
  PAYMENT_METHOD_LABELS,
  type PaymentMethod,
  type PaymentPlan,
} from "@/lib/deposit";
import {
  ACCEPT_UPLOAD_ATTR,
  checkEngravingDimensions,
  isAllowedUploadType,
  isHeicOrPdf,
  MAX_FILE_BYTES,
  MAX_UPLOAD_FILES,
  MIN_FILE_BYTES,
  MIN_LONG_SIDE_PX,
  MIN_SHORT_SIDE_PX,
} from "@/lib/uploadValidation";

interface ValidatedUpload {
  file: File;
  width?: number;
  height?: number;
  quality: "great" | "usable" | "ready";
}

function readBrowserImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      const dims = { width: img.naturalWidth, height: img.naturalHeight };
      URL.revokeObjectURL(url);
      resolve(dims);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

const DEFAULT_FREE_SHIP_THRESHOLD = 75;

interface LiveCheckoutSettings {
  requireDeposit: boolean;
  depositPercent: number;
  freeShippingThreshold: number;
  standardShippingCost: number;
  expressShippingCost: number;
  localPickupEnabled: boolean;
  pickupLocation: string;
  acceptingOrders: boolean;
  pauseMessage: string;
}

export function CheckoutClient() {
  const { items, subtotal, clearCart, hydrated } = useCart();
  const { session } = useSession();

  const [liveSettings, setLiveSettings] = useState<LiveCheckoutSettings>({
    requireDeposit: true,
    depositPercent: DEPOSIT_PERCENT,
    freeShippingThreshold: DEFAULT_FREE_SHIP_THRESHOLD,
    standardShippingCost: 8,
    expressShippingCost: 18,
    localPickupEnabled: true,
    pickupLocation: "Schaumburg, IL 60173",
    acceptingOrders: true,
    pauseMessage: "",
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!cancelled && data?.settings) {
          setLiveSettings((prev) => ({ ...prev, ...data.settings }));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [clinicName, setClinicName] = useState("");

  const [fulfillment, setFulfillment] = useState<"ship" | "pickup">("ship");
  const [shippingTier, setShippingTier] = useState<"standard" | "express">("standard");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateCode, setStateCode] = useState("IL");
  const [zip, setZip] = useState("");
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>("deposit");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card");


  const [uploads, setUploads] = useState<ValidatedUpload[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrderRecord | null>(null);

  const filePreviews = useMemo(
    () =>
      uploads.map((u) => ({
        ...u,
        url: u.file.type.startsWith("image/") && !isHeicOrPdf(u.file.name, u.file.type)
          ? URL.createObjectURL(u.file)
          : null,
      })),
    [uploads]
  );

  useEffect(() => {
    return () => {
      for (const p of filePreviews) {
        if (p.url) URL.revokeObjectURL(p.url);
      }
    };
  }, [filePreviews]);

  const addIncomingFiles = async (incoming: FileList | File[] | null) => {
    if (!incoming) return;
    const list = Array.from(incoming);
    setUploadError("");
    const accepted: ValidatedUpload[] = [];
    const errors: string[] = [];

    for (const f of list) {
      if (!isAllowedUploadType(f.name, f.type)) {
        errors.push(
          `"${f.name}" isn't a supported type. Use JPG, PNG, WebP, HEIC, or PDF.`
        );
        continue;
      }
      if (f.size > MAX_FILE_BYTES) {
        errors.push(`"${f.name}" is over 12 MB. Please upload a smaller copy.`);
        continue;
      }
      if (f.size < MIN_FILE_BYTES) {
        errors.push(
          `"${f.name}" is too small (${Math.round(f.size / 1024)} KB) for crisp engraving. Please use an original full-size photo.`
        );
        continue;
      }

      if (isHeicOrPdf(f.name, f.type)) {
        accepted.push({ file: f, quality: "ready" });
        continue;
      }

      const dims = await readBrowserImageDimensions(f);
      if (!dims) {
        errors.push(`"${f.name}" couldn't be read as a valid image. Please export as JPG or PNG.`);
        continue;
      }

      const check = checkEngravingDimensions(dims.width, dims.height);
      if (!check.ok) {
        errors.push(`"${f.name}" is ${check.reason}`);
        continue;
      }

      accepted.push({
        file: f,
        width: dims.width,
        height: dims.height,
        quality: check.quality,
      });
    }

    if (accepted.length > 0) {
      setUploads((prev) => {
        const merged = [...prev];
        for (const item of accepted) {
          const exists = merged.some(
            (m) => m.file.name === item.file.name && m.file.size === item.file.size
          );
          if (!exists && merged.length < MAX_UPLOAD_FILES) {
            merged.push(item);
          }
        }
        if (prev.length + accepted.length > MAX_UPLOAD_FILES) {
          errors.push(`Maximum ${MAX_UPLOAD_FILES} files per order.`);
        }
        return merged;
      });
    }

    if (errors.length > 0) {
      setUploadError(errors[0]);
    }
  };

  const removeFileAt = (idx: number) => {
    setUploads((prev) => prev.filter((_, i) => i !== idx));
    setUploadError("");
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

  const handleQuickFillCheckout = () => {
    setFullName("Jordan Miller");
    setEmail("jordan.miller@example.com");
    setPhone("(847) 555-0192");
    setClinicName("Arlington Heights Vet Clinic");
    setFulfillment("ship");
    setAddress("1420 W Higgins Rd");
    setCity("Schaumburg");
    setStateCode("IL");
    setZip("60195");
    setError("");
  };

  useEffect(() => {
    if (!session?.customer) return;
    setFullName((v) => v || session.customer.name || "");
    setEmail((v) => v || session.customer.email || "");
  }, [session]);

  const effectiveDepositPct = liveSettings.requireDeposit ? liveSettings.depositPercent : 0;
  const freeShipThreshold = liveSettings.freeShippingThreshold;

  const shippingCost =
    fulfillment === "pickup" && liveSettings.localPickupEnabled
      ? 0
      : shippingTier === "express"
      ? liveSettings.expressShippingCost
      : subtotal >= freeShipThreshold
      ? 0
      : liveSettings.standardShippingCost;

  const shippingLabel =
    fulfillment === "pickup" && liveSettings.localPickupEnabled
      ? `Local workshop pickup — ${liveSettings.pickupLocation}`
      : shippingTier === "express"
      ? "USPS Priority Express (2–3 business days)"
      : subtotal >= freeShipThreshold
      ? "Free USPS Priority Shipping"
      : "USPS Priority Shipping (5–7 business days)";

  const total = subtotal + shippingCost;
  const depositInfo = calculateDeposit(total, paymentPlan, effectiveDepositPct / 100);
  const { depositAmount, amountDueToday, balanceDue } = depositInfo;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!fullName.trim() || !email.trim()) {
      setError("Please enter your name and email address so we can send your proof.");
      return;
    }
    if (fulfillment === "ship" && (!address.trim() || !city.trim() || !zip.trim())) {
      setError("Please complete your shipping address, or switch to free Schaumburg pickup.");
      return;
    }

    // Card fields are deliberately NOT included in what we send or store.
    const payload = {
      customerName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      clinic: clinicName.trim(),
      proofPref: "email",
      fulfillment,
      shippingLabel,
      shippingCost,
      address: address.trim(),
      city: city.trim(),
      state: stateCode.trim(),
      zip: zip.trim(),
      subtotal,
      total,
      paymentPlan,
      paymentMethod,
      depositPercent: effectiveDepositPct,
      depositAmount: amountDueToday,
      balanceDue,
      items,
    };

    const body = new FormData();
    body.append("payload", JSON.stringify(payload));
    uploads.forEach((u) => body.append("files", u.file));

    setSubmitting(true);
    let orderNum: string;
    try {
      const res = await fetch("/api/order", { method: "POST", body });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitting(false);
        setError(
          data.error ||
            "We couldn't submit your order. No deposit was charged — please email us and we'll pick it up straight away.",
        );
        return;
      }
      orderNum = data.reference;
    } catch {
      setSubmitting(false);
      setError(
        "We couldn't reach the workshop just now. No deposit was charged — please check your connection or email us.",
      );
      return;
    }
    setSubmitting(false);

    const record: PlacedOrderRecord = {
      orderNumber: orderNum,
      placedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      customerName: fullName.trim(),
      email: email.trim(),
      fulfillment,
      shippingLabel,
      shippingCost,
      subtotal,
      total,
      paymentPlan,
      paymentMethod,
      depositAmount: amountDueToday,
      balanceDue,
      items: [...items],
    };

    try {
      const existingRaw = localStorage.getItem(ORDERS_STORAGE_KEY);
      const existing: PlacedOrderRecord[] = existingRaw ? JSON.parse(existingRaw) : [];
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([record, ...existing].slice(0, 20)));
    } catch {}

    clearCart();
    setPlacedOrder(record);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (placedOrder) {
    const confirmedPlan = placedOrder.paymentPlan ?? "deposit";
    const confirmedDeposit =
      placedOrder.depositAmount ?? calculateDeposit(placedOrder.total, confirmedPlan).amountDueToday;
    const confirmedBalance =
      placedOrder.balanceDue ?? Math.max(0, placedOrder.total - confirmedDeposit);
    const confirmedMethodLabel =
      placedOrder.paymentMethod ? PAYMENT_METHOD_LABELS[placedOrder.paymentMethod] : "Card";

    return (
      <section style={{ paddingTop: 16, paddingBottom: 96 }}>
        <div className="wrap" style={{ maxWidth: 820 }}>
          <div className="lp-order-confirmed">
            <span className="lp-confirmed-badge">
              {confirmedPlan === "full" ? "Order locked in" : "Deposit reserved"} &middot;{" "}
              {placedOrder.orderNumber}
            </span>
            <h1 style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)", margin: "14px 0 12px" }}>
              Thank you, <span className="accent-gold">{placedOrder.customerName}.</span>
            </h1>
            <p className="lede" style={{ marginBottom: 26 }}>
              We&rsquo;ve received your order and emailed your confirmation{" "}
              {confirmedPlan === "full"
                ? `and $${confirmedDeposit} full-payment checkout link`
                : `and $${confirmedDeposit} deposit link`}{" "}
              to <strong>{placedOrder.email}</strong>. Once your{" "}
              {confirmedPlan === "full" ? "payment" : "deposit"} is completed, your spot in our
              Schaumburg engraving queue is locked in and your scaled digital proof arrives by email
              within 24 hours &mdash; nothing is engraved until you approve every character.
            </p>

            <div className="lp-confirmed-items">
              {placedOrder.items.map((item) => (
                <div key={item.lineId} className="lp-confirmed-row">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.image} alt={item.productName} />
                  <div style={{ flex: 1 }}>
                    <strong>
                      {item.productName} &times; {item.quantity}
                    </strong>
                    <span>{item.variantLabel}</span>
                    {item.personalization.petName && (
                      <span>
                        Engraving: {item.personalization.petName}
                        {item.personalization.dates ? ` · ${item.personalization.dates}` : ""}
                      </span>
                    )}
                    {item.addons.length > 0 && (
                      <span>
                        Add-ons: {item.addons.map((a) => a.label).join(", ")}
                      </span>
                    )}
                  </div>
                  <strong>${item.unitPrice * item.quantity}</strong>
                </div>
              ))}
            </div>

            <div className="lp-summary-lines" style={{ marginTop: 18 }}>
              <div>
                <span>Fulfillment</span>
                <strong>{placedOrder.shippingLabel}</strong>
              </div>
              <div>
                <span>Payment method</span>
                <strong>{confirmedMethodLabel}</strong>
              </div>
              <div>
                <span>Subtotal</span>
                <strong>${placedOrder.subtotal}</strong>
              </div>
              <div>
                <span>Shipping</span>
                <strong>{placedOrder.shippingCost === 0 ? "Free" : `$${placedOrder.shippingCost}`}</strong>
              </div>
              <div>
                <span>Order total</span>
                <strong>${placedOrder.total}</strong>
              </div>
              <div className="lp-summary-total">
                <span>
                  {confirmedPlan === "full"
                    ? "Paid in full to lock in"
                    : `${DEPOSIT_PERCENT}% Deposit to lock in`}
                </span>
                <strong>${confirmedDeposit}</strong>
              </div>
              <div>
                <span>Remaining balance (due after proof approval)</span>
                <strong>{confirmedBalance === 0 ? "$0 — Paid in full" : `$${confirmedBalance}`}</strong>
              </div>
            </div>

            <div className="cta-row" style={{ marginTop: 26 }}>
              <PawLink href="/shop" className="btn btn-primary">
                Continue browsing keepsakes
              </PawLink>
              <PawLink href="/account" className="btn btn-ghost">
                Go to your account
              </PawLink>
            </div>
          </div>
        </div>
      </section>
    );
  }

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
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 14, marginBottom: 32 }}>
          <p className="lede" style={{ margin: 0 }}>
            A {DEPOSIT_PERCENT}% deposit locks in your workshop spot &amp; scaled proof within 24 hours. Handcrafted in Schaumburg, Illinois.
          </p>
          {items.length > 0 && (
            <button
              type="button"
              className="lp-test-fill-btn"
              onClick={handleQuickFillCheckout}
            >
              Fill test checkout info
            </button>
          )}
        </div>

        {hydrated && items.length === 0 ? (
          <div className="lp-bag-page-empty">
            <p style={{ marginBottom: 18 }}>Your bag is currently empty.</p>
            <PawLink href="/shop" className="btn btn-primary">
              Browse keepsakes
            </PawLink>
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
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Jordan Miller"
                    />
                  </label>
                  <label className="lp-field">
                    <span>Email address *</span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                    />
                  </label>
                </div>
                <div className="lp-pdp-pers-grid" style={{ marginTop: 12 }}>
                  <label className="lp-field">
                    <span>Phone number (optional)</span>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(847) 555-0192"
                    />
                  </label>
                  <label className="lp-field">
                    <span>Referring veterinary clinic (optional)</span>
                    <input
                      type="text"
                      value={clinicName}
                      onChange={(e) => setClinicName(e.target.value)}
                      placeholder="e.g. Arlington Heights Vet Clinic"
                    />
                  </label>
                </div>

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
                        accept={ACCEPT_UPLOAD_ATTR}
                        multiple
                        className="lp-dropzone-input"
                        onChange={(e) => {
                          void addIncomingFiles(e.target.files);
                          e.target.value = "";
                        }}
                      />
                      <span className="lp-dropzone-btn">Choose files</span>
                      <span className="lp-dropzone-copy">
                        {isDragging
                          ? "Drop your photos here"
                          : uploads.length > 0
                          ? `Drag & drop more photos here (${uploads.length}/${MAX_UPLOAD_FILES} attached)`
                          : "Drag & drop photos here, or click to browse"}
                      </span>
                    </div>
                  </div>
                  <p className="lp-upload-hint">
                    Accepted: <strong>JPG, PNG, WebP, HEIC, or PDF</strong> &middot; Minimum{" "}
                    <strong>
                      {MIN_LONG_SIDE_PX} &times; {MIN_SHORT_SIDE_PX} px
                    </strong>{" "}
                    (original phone photos work best) &middot; Up to {MAX_UPLOAD_FILES} files, 12&nbsp;MB each.
                    For a clay print, lay it next to a ruler.
                  </p>
                  {uploadError && (
                    <p className="lp-checkout-error" role="alert" style={{ marginTop: 10 }}>
                      {uploadError}
                    </p>
                  )}
                  {filePreviews.length > 0 && (
                    <ul className="lp-upload-list">
                      {filePreviews.map((item, idx) => (
                        <li key={`${item.file.name}-${item.file.size}`} className="lp-upload-item">
                          {item.url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={item.url} alt="" className="lp-upload-thumb" />
                          ) : (
                            <span className="lp-upload-pdf">
                              {item.file.name.toLowerCase().endsWith(".pdf") ? "PDF" : "HEIC"}
                            </span>
                          )}
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <span className="lp-upload-name" style={{ display: "block", marginLeft: 0 }}>
                              {item.file.name}
                            </span>
                            <span className="lp-upload-meta">
                              {item.width && item.height
                                ? `${item.width} × ${item.height} px · `
                                : ""}
                              {item.quality === "great"
                                ? "Great resolution for engraving"
                                : item.quality === "usable"
                                ? "Usable resolution (higher-res recommended if available)"
                                : "Verified format · Ready for workshop"}
                            </span>
                          </div>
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
                <p className="lp-upload-hint" style={{ marginTop: 14 }}>
                  Your free digital proof and order updates are sent directly to your email address.
                </p>
              </div>

              {/* 2. Delivery / Pickup */}
              <div className="lp-checkout-card">
                <h2>2. Delivery or Schaumburg pickup</h2>
                <div className="lp-checkout-radio-row">
                  <button
                    type="button"
                    className={`lp-choice-pill${fulfillment === "ship" ? " is-active" : ""}`}
                    onClick={() => setFulfillment("ship")}
                  >
                    Ship to my address
                  </button>
                  <button
                    type="button"
                    className={`lp-choice-pill${fulfillment === "pickup" ? " is-active" : ""}`}
                    onClick={() => setFulfillment("pickup")}
                  >
                    Free pickup — Schaumburg, IL
                  </button>
                </div>

                {fulfillment === "ship" ? (
                  <div style={{ marginTop: 16 }}>
                    <label className="lp-field">
                      <span>Street address *</span>
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="123 Oak Ridge Ln"
                      />
                    </label>
                    <div className="lp-checkout-addr-row" style={{ marginTop: 12 }}>
                      <label className="lp-field">
                        <span>City *</span>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="Schaumburg"
                        />
                      </label>
                      <label className="lp-field">
                        <span>State</span>
                        <input
                          type="text"
                          value={stateCode}
                          onChange={(e) => setStateCode(e.target.value)}
                          placeholder="IL"
                        />
                      </label>
                      <label className="lp-field">
                        <span>ZIP *</span>
                        <input
                          type="text"
                          value={zip}
                          onChange={(e) => setZip(e.target.value)}
                          placeholder="60173"
                        />
                      </label>
                    </div>

                    <div className="lp-pdp-variants" style={{ marginTop: 16 }}>
                      <button
                        type="button"
                        className={`lp-pdp-variant-btn${shippingTier === "standard" ? " is-active" : ""}`}
                        onClick={() => setShippingTier("standard")}
                      >
                        <div>
                          <strong>USPS Priority Shipping</strong>
                          <small>5–7 business days after proof approval</small>
                        </div>
                        <span className="lp-pdp-variant-price">
                          {subtotal >= freeShipThreshold ? "FREE" : `$${liveSettings.standardShippingCost}`}
                        </span>
                      </button>
                      <button
                        type="button"
                        className={`lp-pdp-variant-btn${shippingTier === "express" ? " is-active" : ""}`}
                        onClick={() => setShippingTier("express")}
                      >
                        <div>
                          <strong>USPS Priority Express</strong>
                          <small>2–3 business days after proof approval</small>
                        </div>
                        <span className="lp-pdp-variant-price">${liveSettings.expressShippingCost}</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="lp-pickup-info">
                    Pick up directly from our workshop in <strong>Schaumburg, IL 60173</strong>{" "}
                    (no shipping fee). You can also drop off a clay paw print or collar in person
                    when we finalize your proof.
                  </p>
                )}
              </div>

              {/* 3. Deposit & Payment — 50% deposit required to lock in order and
                  workshop queue spot. No raw card numbers are submitted to /api/order;
                  live payment authorization connects via Stripe Checkout. */}
              <div className="lp-checkout-card">
                <h2>3. Deposit to lock in your order</h2>
                <p className="lp-deposit-intro">
                  A <strong>{effectiveDepositPct}% deposit (${depositAmount})</strong> is required today
                  to lock in your workshop spot and custom scaled proof. The remaining balance is due
                  by email only after you approve every character of your proof.
                </p>

                <div className="lp-pdp-variants" role="radiogroup" aria-label="Payment option">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentPlan === "deposit"}
                    className={`lp-pdp-variant-btn${paymentPlan === "deposit" ? " is-active" : ""}`}
                    onClick={() => setPaymentPlan("deposit")}
                  >
                    <div>
                      <strong>{effectiveDepositPct}% Deposit Today &mdash; Lock in Order</strong>
                      <small>
                        Reserves your spot &amp; 24-hr proof &middot; ${Math.max(0, total - depositAmount)} balance due after proof approval
                      </small>
                    </div>
                    <span className="lp-pdp-variant-price">${depositAmount}</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={paymentPlan === "full"}
                    className={`lp-pdp-variant-btn${paymentPlan === "full" ? " is-active" : ""}`}
                    onClick={() => setPaymentPlan("full")}
                  >
                    <div>
                      <strong>Pay in Full Today</strong>
                      <small>
                        Locks in your order with $0 balance remaining when you approve your proof
                      </small>
                    </div>
                    <span className="lp-pdp-variant-price">${total}</span>
                  </button>
                </div>

                <div style={{ marginTop: 18 }}>
                  <span className="lp-deposit-sublabel">Preferred payment method</span>
                  <div className="lp-pay-methods" role="radiogroup" aria-label="Payment method">
                    {(["card", "apple_pay", "shop_pay", "paypal"] as PaymentMethod[]).map((method) => (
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

                <div className="lp-deposit-ledger">
                  <div className="lp-deposit-ledger-row">
                    <span>Order total</span>
                    <strong>${total}</strong>
                  </div>
                  <div className="lp-deposit-ledger-row is-highlight">
                    <span>
                      {paymentPlan === "deposit"
                        ? `Deposit due today (${effectiveDepositPct}% to lock in)`
                        : "Full payment due today"}
                    </span>
                    <strong>${amountDueToday}</strong>
                  </div>
                  <div className="lp-deposit-ledger-row is-muted">
                    <span>Remaining balance (due by email after proof approval)</span>
                    <strong>{balanceDue === 0 ? "$0 — Paid in full" : `$${balanceDue}`}</strong>
                  </div>
                </div>

                <p className="lp-pickup-info" style={{ marginTop: 14 }}>
                  <strong>100% refundable before proof approval.</strong> We email your scaled
                  digital proof within 24 hours. You can adjust wording as many times as you like,
                  or cancel for a full refund of your deposit right up until you approve.
                </p>

                {error && <p className="lp-checkout-error">{error}</p>}

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: "100%", marginTop: 20 }}
                  disabled={submitting}
                  aria-busy={submitting}
                >
                  {submitting
                    ? "Locking in your order\u2026"
                    : paymentPlan === "deposit"
                    ? `Lock in order \u2014 $${amountDueToday} deposit`
                    : `Lock in order \u2014 $${amountDueToday} total`}
                </button>
                <p className="lp-bag-proof-note" style={{ marginTop: 12 }}>
                  Secure payment via {PAYMENT_METHOD_LABELS[paymentMethod]} (Stripe-ready). Card
                  details are never stored on our servers.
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
                    <img src={item.image} alt={item.productName} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <strong>
                        {item.productName} &times; {item.quantity}
                      </strong>
                      <small>{item.variantLabel}</small>
                      {item.personalization.petName && (
                        <small style={{ color: "var(--yellow)" }}>
                          {item.personalization.petName}
                          {item.personalization.dates ? ` · ${item.personalization.dates}` : ""}
                        </small>
                      )}
                      {item.addons.length > 0 && (
                        <small>{item.addons.map((a) => `+ ${a.label}`).join(", ")}</small>
                      )}
                    </div>
                    <strong>${item.unitPrice * item.quantity}</strong>
                  </div>
                ))}
              </div>

              <div className="lp-summary-lines">
                <div>
                  <span>Subtotal</span>
                  <strong>${subtotal}</strong>
                </div>
                <div>
                  <span>Shipping</span>
                  <strong>{shippingCost === 0 ? "Free" : `$${shippingCost}`}</strong>
                </div>
                <div>
                  <span>Order total</span>
                  <strong>${total}</strong>
                </div>
                <div className="lp-summary-total">
                  <span>
                    {paymentPlan === "deposit"
                      ? `Due today (${effectiveDepositPct}% deposit)`
                      : "Due today (Full payment)"}
                  </span>
                  <strong>${amountDueToday}</strong>
                </div>
                <div className="lp-summary-balance">
                  <span>Due after proof approval</span>
                  <strong>{balanceDue === 0 ? "$0" : `$${balanceDue}`}</strong>
                </div>
              </div>

              <p className="lp-bag-proof-note" style={{ marginTop: 16 }}>
                Your {effectiveDepositPct}% deposit locks in your workshop spot and scaled proof within
                24 hours. 100% refundable right up until you approve.
              </p>
            </aside>
          </form>
        )}
      </div>
    </section>
  );
}
