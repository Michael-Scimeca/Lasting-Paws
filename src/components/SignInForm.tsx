"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ACCOUNT_BACKEND_READY } from "@/lib/account/config";
import { useSession } from "./SessionProvider";
import { usePawTransition } from "./PawTransitionProvider";

export function SignInForm() {
  const { signIn } = useSession();
  const { navigateWithPaw } = usePawTransition();
  const router = useRouter();
  const [step, setStep] = useState<"email" | "code">("email");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState<string | null>(null);

  function enterGodMode() {
    signIn(email.trim() || undefined, name.trim() || undefined);
    navigateWithPaw("/account");
    setTimeout(() => router.refresh(), 120);
  }

  function sendCode(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    if (!ACCOUNT_BACKEND_READY) {
      setNote("Nothing was sent — this is a preview. Enter any six digits to look around.");
    }
    setStep("code");
  }

  function checkCode(e: React.FormEvent) {
    e.preventDefault();
    signIn(email, name);
    navigateWithPaw("/account");
    setTimeout(() => router.refresh(), 120);
  }

  function handleOAuthClick(provider: "Google" | "Apple" | "Facebook") {
    setNote(
      `${provider} sign-in is ready in the UI and will be connected once authentication is wired up.`,
    );
  }

  return (
    <form onSubmit={step === "email" ? sendCode : checkCode} className="lp-form acct-card" noValidate>
      {step === "email" ? (
        <>
          <div className="oauth-stack" role="group" aria-label="Sign in with a provider">
            <button
              type="button"
              className="oauth-btn"
              onClick={() => handleOAuthClick("Google")}
            >
              <svg className="oauth-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.8-5.5 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
                />
                <path
                  fill="#34A853"
                  d="M3.5 7.4l3.2 2.3C7.6 7.9 9.6 6.4 12 6.4c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 8.3 2.4 5.1 4.5 3.5 7.4z"
                />
                <path
                  fill="#FBBC05"
                  d="M12 21.6c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5C4.8 19.3 8.1 21.6 12 21.6z"
                />
                <path
                  fill="#4285F4"
                  d="M21.5 13c0-.5-.1-.9-.1-1.3H12v3.9h5.5c-.3 1.4-1.1 2.4-2.1 3.1l3 2.5c1.8-1.6 3.1-4.1 3.1-8.2z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <button
              type="button"
              className="oauth-btn"
              onClick={() => handleOAuthClick("Apple")}
            >
              <svg className="oauth-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M16.7 12.7c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.6-1.7-3.2-1.8-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.8-.4 6.9 1.1 9.1.7 1.1 1.6 2.3 2.8 2.3 1.1 0 1.6-.7 2.9-.7 1.3 0 1.7.7 2.9.7 1.2 0 2-1.1 2.7-2.2.9-1.3 1.2-2.5 1.2-2.6 0-.1-2.3-.9-2.3-3.6zM14.5 6.1c.6-.8 1-1.8.9-2.9-.9 0-2 .6-2.6 1.4-.6.7-1.1 1.7-.9 2.8 1 .1 2-.5 2.6-1.3z"
                />
              </svg>
              <span>Continue with Apple</span>
            </button>

            <button
              type="button"
              className="oauth-btn"
              onClick={() => handleOAuthClick("Facebook")}
            >
              <svg className="oauth-icon" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#1877F2"
                  d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.78-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22C18.34 21.24 22 17.08 22 12.06z"
                />
              </svg>
              <span>Continue with Facebook</span>
            </button>
          </div>

          <div className="oauth-divider" aria-hidden="true">
            <span>or sign in with email</span>
          </div>

          <div className="field">
            <label htmlFor="signin-name">
              Your name <span className="hint">for your profile &amp; proofs</span>
            </label>
            <input
              id="signin-name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              onChange={(ev) => setName(ev.target.value)}
            />
          </div>

          <div className="field">
            <label htmlFor="signin-email">Your email</label>
            <input
              id="signin-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              required
              value={email}
              onChange={(ev) => setEmail(ev.target.value)}
            />
          </div>
          <button className="btn btn-primary" type="submit" style={{ width: "100%", border: 0 }}>
            Email me a code
          </button>
          <p className="form-note">
            We&rsquo;ll send a six-digit code to that address. It&rsquo;s good for fifteen minutes.
          </p>
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--line)" }}>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{
                width: "100%",
                border: "1px dashed rgba(184, 146, 74, 0.55)",
                color: "var(--yellow)",
              }}
              onClick={enterGodMode}
            >
              God Mode &mdash; Enter Profile Directly
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="acct-sent-to">
            Code sent to <strong>{email}</strong>.{" "}
            <button type="button" className="linkish" onClick={() => setStep("email")}>
              Use a different address
            </button>
          </p>
          <div className="field">
            <label htmlFor="signin-code">Six-digit code</label>
            <input
              id="signin-code"
              name="code"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              required
              className="acct-code-input"
            />
          </div>
          <button className="btn btn-primary" type="submit" style={{ width: "100%", border: 0 }}>
            Sign in
          </button>
          <p className="form-note">
            Didn&rsquo;t arrive? Check spam, or email{" "}
            <a href="mailto:hello@lastingpaws.example">hello@lastingpaws.example</a> and we&rsquo;ll
            send your order details by hand.
          </p>
        </>
      )}
      {note && <p className="form-note acct-note">{note}</p>}
    </form>
  );
}
