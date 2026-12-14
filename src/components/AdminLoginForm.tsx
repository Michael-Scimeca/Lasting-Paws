"use client";

import { useState } from "react";

export function AdminLoginForm({
  next,
  lockoutAfter,
  allowGodMode = false,
}: {
  next: string;
  lockoutAfter: number;
  allowGodMode?: boolean;
}) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submitLogin(payload: { password?: string; godMode?: boolean }) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        window.location.href = next;
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Could not sign in.");
    } catch {
      setError("Could not reach the server.");
    }
    setBusy(false);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await submitLogin({ password });
  }

  return (
    <form onSubmit={onSubmit} className="lp-login-form">
      <label className="lp-login-label" htmlFor="admin-password">
        Password
      </label>
      <input
        id="admin-password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoFocus
      />
      {error && (
        <p className="lp-login-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={busy || !password}>
        {busy ? "Checking…" : "Login as Admin"}
      </button>
      {allowGodMode && (
        <button
          type="button"
          className="btn btn-ghost"
          disabled={busy}
          onClick={() => submitLogin({ godMode: true })}
          style={{ width: "100%", borderColor: "var(--yellow)", color: "var(--yellow)" }}
        >
          {busy ? "Signing in…" : "God Mode · Instant Admin Login (Dev)"}
        </button>
      )}
      <p className="lp-login-note">
        Locks for 15 minutes after {lockoutAfter} wrong attempts. Every attempt is logged.
      </p>
    </form>
  );
}
