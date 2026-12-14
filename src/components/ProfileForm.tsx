"use client";

import { FormEvent, useState } from "react";
import { CustomerAvatar, initialsFor, useSession } from "./SessionProvider";
import { AVATAR_OPTIONS } from "@/data/avatars";

interface ProfileFormProps {
  initialName: string;
  initialEmail: string;
  initialAddress: string;
}

export function ProfileForm({
  initialName,
  initialEmail,
  initialAddress,
}: ProfileFormProps) {
  const { avatarId, setAvatarId } = useSession();
  const [editing, setEditing] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [phone, setPhone] = useState("(847) 555-0192");
  const [address, setAddress] = useState(initialAddress);
  const [clinic, setClinic] = useState("Arlington Heights Vet Clinic");
  const [proofPref, setProofPref] = useState("Email updates");
  const [saved, setSaved] = useState(false);

  const displayName = initialName || "Member";
  const initials = initialsFor(initialName, initialEmail);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="pv-v7">
      <div className="pv-v7-inner">
        <div className="pv-v7-id">
          <button
            type="button"
            className="acct-avatar-trigger"
            onClick={() => setPickerOpen((o) => !o)}
            aria-expanded={pickerOpen}
            title="Change your profile avatar"
          >
            <CustomerAvatar name={initialName} email={initialEmail} large />
            <span className="acct-avatar-edit-dot" aria-hidden="true">
              ✎
            </span>
          </button>
          <div className="pv-v7-meta">
            <span className="pv-micro-tag">Verified account</span>
            <strong className="pv-v5-name">{displayName}</strong>
            <span className="acct-profile-email">{initialEmail}</span>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn acct-btn-subtle btn-sm"
              style={{ border: 0 }}
              onClick={() => setPickerOpen((o) => !o)}
            >
              {pickerOpen ? "Done" : "Change avatar"}
            </button>
            {!editing && (
              <button
                type="button"
                className="btn acct-btn-subtle btn-sm"
                style={{ border: 0 }}
                onClick={() => setEditing(true)}
              >
                Edit details
              </button>
            )}
          </div>
        </div>

        {pickerOpen && (
          <div className="acct-avatar-picker" role="region" aria-label="Choose a profile avatar">
            <span className="acct-avatar-picker-label">Choose your avatar</span>
            <div className="acct-avatar-grid">
              {AVATAR_OPTIONS.map((opt) => {
                const isSelected = avatarId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`acct-avatar-choice${isSelected ? " is-selected" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => setAvatarId(opt.id)}
                  >
                    {opt.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img decoding="async" src={opt.image} alt={opt.label} className="acct-avatar-choice-img" />
                    ) : (
                      <span className="acct-avatar-choice-initials">{initials}</span>
                    )}
                    <span className="acct-avatar-choice-name">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!editing ? (
          <dl className="pv-v7-grid">
            <div>
              <dt>Shipping address</dt>
              <dd>{address || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Phone (optional)</dt>
              <dd>{phone || "Not added yet"}</dd>
            </div>
            <div>
              <dt>Veterinary clinic</dt>
              <dd>{clinic || "None linked"}</dd>
            </div>
            <div>
              <dt>Proof preference</dt>
              <dd>{proofPref}</dd>
            </div>
          </dl>
        ) : (
          <form className="lp-form" onSubmit={handleSave} style={{ paddingTop: 18 }}>
            <div className="field">
              <label htmlFor="prof-address">Default shipping address</label>
              <input
                id="prof-address"
                name="address"
                placeholder="Street, Schaumburg, IL 60173"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="row2">
              <div className="field">
                <label htmlFor="prof-phone">
                  Phone <span className="hint">optional</span>
                </label>
                <input
                  id="prof-phone"
                  name="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="prof-clinic">
                  Veterinary clinic <span className="hint">optional</span>
                </label>
                <input
                  id="prof-clinic"
                  name="clinic"
                  value={clinic}
                  onChange={(e) => setClinic(e.target.value)}
                />
              </div>
            </div>

            <div className="field">
              <label htmlFor="prof-pref">Proof preference</label>
              <select
                id="prof-pref"
                name="proofPref"
                value={proofPref}
                onChange={(e) => setProofPref(e.target.value)}
              >
                <option value="Email updates">Email updates</option>
                <option value="Email — proof only">Email — proof only</option>
                <option value="Phone call when ready">Phone call when ready</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <button type="submit" className="btn btn-primary btn-sm" style={{ border: 0 }}>
                Save changes
              </button>
              <button
                type="button"
                className="btn acct-btn-subtle btn-sm"
                style={{ border: 0 }}
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {saved && (
          <p style={{ color: "var(--mint)", fontWeight: 700, fontSize: "0.88rem", margin: "14px 0 0" }}>
            Profile details updated ✓
          </p>
        )}
      </div>
    </div>
  );
}
