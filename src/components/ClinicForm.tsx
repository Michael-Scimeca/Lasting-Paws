"use client";

import { FormEvent, useState } from "react";

import { PawLink } from "./PawTransitionProvider";
import { WorkshopEmailLink } from "./WorkshopEmailLink";
import { useStoreSettings } from "./StoreSettingsProvider";

const WANT_OPTIONS = [
  "A stack of referral cards and a sample to keep",
  "Wholesale pricing for the clinic edition",
  "A 30-day pilot — five pieces",
  "Name plates for our remembrance wall",
  "Fifteen minutes to see it in person",
  "A team lunch-and-learn — bring food and show us",
  "Just information for now",
];

export function ClinicForm() {
  const { settings } = useStoreSettings();
  const [toast, setToast] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const fd = new FormData(form);
    const v = (name: string) => String(fd.get(name) ?? "").trim();
    const clinic = v("clinic");
    const body = [
      `Practice: ${clinic}`,
      `Contact: ${v("contact")}`,
      `Email: ${v("email")}`,
      "",
      `Wants: ${v("want")}`,
      `Paw print kit: ${v("kit") || "—"}`,
      "",
      "Mailing address:",
      v("address") || "— not supplied —",
    ].join("\n");

    setToast(`Opening your email app for ${clinic || "your practice"}.`);
    window.location.href = `mailto:${settings.workshopEmail}?subject=${encodeURIComponent(
      `Veterinary practice — ${clinic}`
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form className="lp-form" id="clinic-form" noValidate onSubmit={handleSubmit} style={{ marginTop: 26 }}>
      <div className="field">
        <label htmlFor="c-clinic">Practice name</label>
        <input id="c-clinic" name="clinic" required />
      </div>
      <div className="row2">
        <div className="field">
          <label htmlFor="c-name">Your name and role</label>
          <input id="c-name" name="contact" placeholder="e.g. practice manager" />
        </div>
        <div className="field">
          <label htmlFor="c-email">Email</label>
          <input id="c-email" name="email" type="email" required />
        </div>
      </div>
      <div className="field">
        <label htmlFor="c-want">What would be useful</label>
        <select id="c-want" name="want" defaultValue={WANT_OPTIONS[0]}>
          {WANT_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="c-kit">
          Which paw print kit do you use?{" "}
          <span className="hint">optional — it tells us what size to cut</span>
        </label>
        <input id="c-kit" name="kit" placeholder="brand, or your aftercare provider's" />
      </div>
      <div className="field">
        <label htmlFor="c-addr">
          Mailing address{" "}
          <span className="hint">only if you&rsquo;d like cards or a sample sent</span>
        </label>
        <textarea id="c-addr" name="address" />
      </div>
      <button className="btn btn-primary" type="submit" style={{ width: "100%" }}>
        Send
      </button>
      {toast && <div className="form-toast">{toast}</div>}
      <p className="form-note">
        This opens your email app with the details filled in. Or write to{" "}
        <WorkshopEmailLink /> — a person reads it, usually the same day.
      </p>
      <p className="form-note">
        We use your details only to send what you asked for. We don&rsquo;t add you to a list and we
        don&rsquo;t pass your practice&rsquo;s details to anyone. <PawLink href="/privacy">Privacy policy</PawLink>
      </p>
      <p className="form-note">
        <strong>One ask:</strong> please don&rsquo;t send us a client&rsquo;s name or contact details
        without their permission, and never send patient records. If a family wants us to contact
        them, ask them first and tell us you did — that keeps you clear of your confidentiality
        obligations under the Illinois Veterinary Medicine and Surgery Practice Act. All we ever need
        is a name, an email, the pet&rsquo;s name and the dates.
      </p>
    </form>
  );
}

