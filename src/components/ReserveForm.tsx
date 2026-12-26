"use client";

import { FormEvent, useState } from "react";

import { useStoreSettings } from "./StoreSettingsProvider";

const ITEMS = [
  "I don’t know yet — just hold my place",
  "The case that holds the print, the fur and the collar",
  "A frame for the paw print",
  "A box for the fur",
  "A board the collar hangs from",
  "Their portrait engraved in wood",
  "Something small to carry — a tag for my keys",
  "An ornament",
];

export function PrintListButton() {
  return (
    <button className="btn btn-ghost" type="button" onClick={() => window.print()}>
      Print this list
    </button>
  );
}

export function ReserveForm() {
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
    const pet = v("pet") || "pet memorial";
    const body = [
      "Holding a place — no payment taken.",
      "",
      `Name: ${v("yourname")}`,
      `Email: ${v("email")}`,
      `Their name: ${v("pet")}`,
      `Interested in: ${v("item")}`,
      "",
      `Note: ${v("note") || "—"}`,
      "",
      "(Photographs can follow later. Nothing is made until a proof is approved.)",
    ].join("\n");

    setToast(`Opening your email app to hold a place for ${pet}.`);
    window.location.href = `mailto:${settings.workshopEmail}?subject=${encodeURIComponent(
      `Holding a place — ${pet}`
    )}&body=${encodeURIComponent(body)}`;
  };

  return (
    <form className="lp-form" id="reserve-form" noValidate onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="r-name">Your name</label>
        <input id="r-name" name="yourname" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="r-email">Your email</label>
        <input id="r-email" name="email" type="email" autoComplete="email" inputMode="email" required />
      </div>
      <div className="field">
        <label htmlFor="r-pet">Their name</label>
        <input id="r-pet" name="pet" required />
      </div>
      <div className="field">
        <label htmlFor="r-item">
          What you&rsquo;d like <span className="hint">— you can change this later</span>
        </label>
        <select id="r-item" name="item" defaultValue={ITEMS[0]}>
          {ITEMS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label htmlFor="r-note">
          Anything you want us to know <span className="hint">— optional</span>
        </label>
        <textarea
          id="r-note"
          name="note"
          placeholder="What they were like, a date, a line you’d want engraved…"
        />
      </div>
      <button className="btn btn-primary" type="submit" style={{ width: "100%" }}>
        Hold my place
      </button>
      {toast && <div className="form-toast">{toast}</div>}
      <p className="form-note">
        This opens your email app with the details filled in. You can send photographs later —
        there&rsquo;s no need to have them now.
      </p>
    </form>
  );
}

