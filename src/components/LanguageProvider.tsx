"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  LOCALE_STORAGE_KEY,
  LocaleCode,
  LocaleInfo,
  TranslationKey,
  getLocaleInfo,
  translate,
} from "@/lib/i18n";

interface LanguageContextValue {
  locale: LocaleCode;
  info: LocaleInfo;
  setLocale: (code: LocaleCode) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  info: getLocaleInfo("en"),
  setLocale: () => { },
  t: (key) => translate("en", key),
});

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<LocaleCode>("en");
  const info = useMemo(() => getLocaleInfo(locale), [locale]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = info.code;
    document.documentElement.dir = info.dir;
  }, [info]);

  const setLocale = useCallback((code: LocaleCode) => {
    setLocaleState(code);
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, code);
    } catch { }
  }, []);

  const t = useCallback((key: TranslationKey) => translate(locale, key), [locale]);

  const value = useMemo(
    () => ({ locale, info, setLocale, t }),
    [locale, info, setLocale, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

