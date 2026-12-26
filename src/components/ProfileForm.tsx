"use client";

import { FormEvent, useEffect, useState } from "react";
import { US_STATES } from "@/data/usStates";
import { isValidEmail, isValidZip } from "@/lib/contactChecks";
import { EMPTY_PROFILE, readProfile, saveProfile, type SavedProfile } from "@/lib/savedProfile";

/** Delivery details kept in this browser, used to fill in checkout. */
export function ProfileForm() {
  const [saved, setSaved] = useState<SavedProfile>(EMPTY_PROFILE);
  const [draft, setDraft] = useState<SavedProfile | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => setSaved(readProfile()), []);

  const set = (key: keyof SavedProfile) => (e: { target: { value: string } }) =>
    setDraft((d) => (d ? { ...d, [key]: e.target.value } : d));

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    const next = Object.fromEntries(
      Object.entries(draft).map(([k, v]) => [k, v.trim()]),
    ) as unknown as SavedProfile;
    if (next.email && !isValidEmail(next.email)) {
      setMessage("That email address doesn't look right.");
      return;
    }
    if (next.zip && !isValidZip(next.zip)) {
      setMessage("Please check the ZIP code. It should be five digits.");
      return;
    }
    if (!saveProfile(next)) {
      setMessage("This browser won't let us keep that. Private windows usually don't.");
      return;
    }
    setSaved(next);
    setDraft(null);
    setMessage("Saved on this device.");
  };

  const rows: [string, string][] = [
    ["Name", saved.name],
    ["Email", saved.email],
    ["Phone", saved.phone],
    [
      "Shipping address",
      [saved.address, saved.city, [saved.state, saved.zip].filter(Boolean).join(" ")]
        .filter(Boolean)
        .join(", "),
    ],
    ["Veterinary clinic", saved.clinic],
  ];

  return (
    <div className="pv-v7" id="profile-info">
      <div className="pv-v7-inner">
        {!draft ? (
          <>
            <dl className="pv-v7-grid">
              {rows.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value || "Not added yet"}</dd>
                </div>
              ))}
            </dl>
            <button
              type="button"
              className="btn acct-btn-subtle btn-sm"
              style={{ border: 0, marginTop: 16 }}
              onClick={() => {
                setMessage("");
                setDraft(saved);
              }}
            >
              Edit details
            </button>
          </>
        ) : (
          <form className="lp-form" onSubmit={handleSave} noValidate>
            <div className="row2">
              <div className="field">
                <label htmlFor="prof-name">Name</label>
                <input id="prof-name" autoComplete="name" value={draft.name} onChange={set("name")} />
              </div>
              <div className="field">
                <label htmlFor="prof-email">Email</label>
                <input id="prof-email" type="email" autoComplete="email" value={draft.email} onChange={set("email")} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="prof-address">Street address</label>
              <input id="prof-address" autoComplete="street-address" value={draft.address} onChange={set("address")} />
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="prof-city">City</label>
                <input id="prof-city" autoComplete="address-level2" value={draft.city} onChange={set("city")} />
              </div>
              <div className="field">
                <label htmlFor="prof-state">State</label>
                <select id="prof-state" autoComplete="address-level1" value={draft.state} onChange={set("state")}>
                  <option value="">Choose a state</option>
                  {US_STATES.map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="row2">
              <div className="field">
                <label htmlFor="prof-zip">ZIP code</label>
                <input id="prof-zip" inputMode="numeric" autoComplete="postal-code" value={draft.zip} onChange={set("zip")} />
              </div>
              <div className="field">
                <label htmlFor="prof-phone">
                  Phone <span className="hint">optional</span>
                </label>
                <input id="prof-phone" type="tel" autoComplete="tel" value={draft.phone} onChange={set("phone")} />
              </div>
            </div>
            <div className="field">
              <label htmlFor="prof-clinic">
                Veterinary clinic <span className="hint">optional</span>
              </label>
              <input id="prof-clinic" value={draft.clinic} onChange={set("clinic")} />
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-primary btn-sm" style={{ border: 0 }}>
                Save details
              </button>
              <button
                type="button"
                className="btn acct-btn-subtle btn-sm"
                style={{ border: 0 }}
                onClick={() => {
                  setMessage("");
                  setDraft(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
        <p className="acct-sub" role="status" style={{ margin: "14px 0 0" }}>
          {message || "Kept on this device only, to fill in checkout for you."}
        </p>
      </div>
    </div>
  );
}
