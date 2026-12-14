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
  const [phase, setPhase] = useState<"idle" | "password" | "god" | "redirecting">("idle");
  const busy = phase !== "idle";

  async function submitLogin(payload: { password?: string; godMode?: boolean }) {
    setPhase(payload.godMode ? "god" : "password");
    setError("");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (res.ok) {
        setPhase("redirecting");
        const hash = window.location.hash && !next.includes("#") ? window.location.hash : "";
        window.location.replace(`${next}${hash}`);
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setError(data.error || "Could not sign in.");
    } catch (err) {
      window.clearTimeout(timer);
      setError(
        err instanceof DOMException && err.name === "AbortError"
          ? "Login timed out — please try again."
          : "Could not reach the server."
      );
    }
    setPhase("idle");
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
        {phase === "password"
          ? "Checking…"
          : phase === "redirecting"
            ? `Opening ${next}…`
            : "Login as Admin"}
      </button>
      {allowGodMode && (
        <button
          type="button"
          className="btn btn-ghost"
          disabled={busy}
          onClick={() => submitLogin({ godMode: true })}
          style={{ width: "100%", borderColor: "var(--yellow)", color: "var(--yellow)" }}
        >
          {phase === "god"
            ? "Signing in…"
            : phase === "redirecting"
              ? `Opening ${next}…`
              : "God Mode · Instant Admin Login (Dev)"}
        </button>
      )}
      <p className="lp-login-note">
        Locks for 15 minutes after {lockoutAfter} wrong attempts. Every attempt is logged.
      </p>
    </form>
  );
}
