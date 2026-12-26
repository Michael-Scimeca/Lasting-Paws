"use client";

import { useRouter } from "next/navigation";
import { PawLink, usePawTransition } from "./PawTransitionProvider";
import { CustomerAvatar, useSession } from "./SessionProvider";
import { useLanguage } from "./LanguageProvider";

export function AccountMenu() {
  const { session, signOut } = useSession();
  const { t } = useLanguage();
  const router = useRouter();
  const { navigateWithPaw } = usePawTransition();

  if (!session) {
    return (
      <div className="acct-menu">
        <PawLink className="acct-signin-link" href="/account" aria-label={t("nav.orders")}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
          </svg>
          <span>{t("nav.orders")}</span>
        </PawLink>
      </div>
    );
  }

  const { customer } = session;
  const displayName = customer.name ?? customer.email;

  return (
    <div className="acct-menu">
      <PawLink
        href="/account"
        className="acct-avatar-btn"
        aria-label={`Your profile (${displayName})`}
      >
        <CustomerAvatar name={customer.name} email={customer.email} />
        <span className="acct-avatar-name hide-sm">{displayName}</span>
      </PawLink>
      <span className="nav-slash" aria-hidden="true">
        /
      </span>
      <button
        type="button"
        className="acct-signout-link"
        onClick={() => {
          navigateWithPaw("/");
          signOut();
          router.refresh();
        }}
      >
        {t("nav.signOut")}
      </button>
    </div>
  );
}

export function AccountSignOutButton() {
  const { signOut } = useSession();
  const { t } = useLanguage();
  const router = useRouter();
  const { navigateWithPaw } = usePawTransition();

  return (
    <button
      type="button"
      className="btn btn-ghost btn-sm"
      style={{ border: 0 }}
      onClick={() => {
        navigateWithPaw("/");
        signOut();
        router.refresh();
      }}
    >
      {t("nav.signOut")}
    </button>
  );
}
