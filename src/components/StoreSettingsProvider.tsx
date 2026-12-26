"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DEFAULT_PUBLIC_SETTINGS, type PublicSettings } from "@/lib/publicSettings";

interface StoreSettingsValue {
  settings: PublicSettings;
  /** Use a fresher copy the server just sent. */
  setSettings: (next: PublicSettings) => void;
}

const StoreSettingsContext = createContext<StoreSettingsValue>({
  settings: DEFAULT_PUBLIC_SETTINGS,
  setSettings: () => {},
});

/**
 * The workshop's settings, on every page a customer sees.
 *
 * They arrive with the page. A tab left open is brought up to date when the
 * customer comes back to it, so a price or a pause set this morning is not
 * missed by someone who opened the shop last night.
 */
export function StoreSettingsProvider({
  initial,
  children,
}: {
  initial: PublicSettings;
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState(initial);

  useEffect(() => setSettings(initial), [initial]);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { settings?: PublicSettings };
      if (data.settings) setSettings(data.settings);
    } catch {
      // Offline. The copy that came with the page still stands, and the server
      // checks every price again when the order is placed.
    }
  }, []);

  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  const value = useMemo(() => ({ settings, setSettings }), [settings]);
  return <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>;
}

export function useStoreSettings(): StoreSettingsValue {
  return useContext(StoreSettingsContext);
}
