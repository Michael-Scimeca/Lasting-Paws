"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Session } from "@/lib/account/types";
import { SAMPLE_SESSION } from "@/lib/account/sampleData";
import { AVATAR_OPTIONS, DEFAULT_AVATAR_ID, getAvatarOption } from "@/data/avatars";

interface SessionContextValue {
  session: Session | null;
  signIn: (customEmail?: string, customName?: string) => void;
  signOut: () => void;
  avatarId: string;
  setAvatarId: (id: string) => void;
}

const SessionContext = createContext<SessionContextValue>({
  session: null,
  signIn: () => {},
  signOut: () => {},
  avatarId: DEFAULT_AVATAR_ID,
  setAvatarId: () => {},
});

const SESSION_COOKIE_NAME = "lp_auth_session";
const AVATAR_STORAGE_KEY = "lp_user_avatar_v1";

function setSessionCookie(value: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; Max-Age=2592000; SameSite=Lax`;
}

function clearSessionCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
}

export function SessionProvider({
  session: initialSession,
  children,
}: {
  session: Session | null;
  children: React.ReactNode;
}) {
  const [session, setSession] = useState<Session | null>(initialSession);
  const [avatarId, setAvatarIdState] = useState<string>(DEFAULT_AVATAR_ID);

  useEffect(() => {
    setSession(initialSession);
  }, [initialSession]);

  useEffect(() => {
    try {
      const savedAvatar = localStorage.getItem(AVATAR_STORAGE_KEY);
      if (savedAvatar && AVATAR_OPTIONS.some((a) => a.id === savedAvatar)) {
        setAvatarIdState(savedAvatar);
      }
    } catch {
      // Ignore private browsing storage errors.
    }
  }, []);

  const signIn = useCallback((customEmail?: string, customName?: string) => {
    const cleanEmail = customEmail?.trim();
    const cleanName = customName?.trim();
    if (cleanEmail && cleanEmail.includes("@")) {
      const resolvedName = cleanName || SAMPLE_SESSION.customer.name;
      setSessionCookie(JSON.stringify({ email: cleanEmail, name: resolvedName }));
      setSession({
        customer: {
          ...SAMPLE_SESSION.customer,
          email: cleanEmail,
          name: resolvedName,
        },
      });
    } else if (cleanName) {
      setSessionCookie(JSON.stringify({ email: SAMPLE_SESSION.customer.email, name: cleanName }));
      setSession({
        customer: {
          ...SAMPLE_SESSION.customer,
          name: cleanName,
        },
      });
    } else {
      setSessionCookie("1");
      setSession(SAMPLE_SESSION);
    }
  }, []);

  const signOut = useCallback(() => {
    clearSessionCookie();
    setSession(null);
  }, []);

  const setAvatarId = useCallback((id: string) => {
    setAvatarIdState(id);
    try {
      localStorage.setItem(AVATAR_STORAGE_KEY, id);
    } catch {}
  }, []);

  const value = useMemo(
    () => ({
      session,
      signIn,
      signOut,
      avatarId,
      setAvatarId,
    }),
    [session, signIn, signOut, avatarId, setAvatarId],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  return useContext(SessionContext);
}

/** "Sample Customer" -> "SC"; falls back to the first letter of the email. */
export function initialsFor(name: string | undefined, email: string) {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return email.slice(0, 1).toUpperCase() || "?";
}

export function CustomerAvatar({
  name,
  email,
  large = false,
  overrideId,
}: {
  name?: string;
  email: string;
  large?: boolean;
  overrideId?: string;
}) {
  const { avatarId } = useSession();
  const active = getAvatarOption(overrideId ?? avatarId);
  const initials = initialsFor(name, email);

  if (active.image) {
    return (
      <span
        className={`acct-avatar acct-avatar-has-img${large ? " acct-avatar-lg" : ""}`}
        aria-hidden="true"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img decoding="async" src={active.image} alt="" className="acct-avatar-img" />
      </span>
    );
  }

  return (
    <span className={`acct-avatar${large ? " acct-avatar-lg" : ""}`} aria-hidden="true">
      {initials}
    </span>
  );
}
