"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const LazyColorStudio = dynamic(
  () => import("./ColorStudio").then((m) => m.ColorStudio),
  { ssr: false }
);

/**
 * Defers loading the 4,200-line dev ColorStudio panel until after first paint
 * so every route (like /signin) hydrates and becomes interactive immediately.
 */
export function DevColorStudioLoader() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === "function") {
      const id = win.requestIdleCallback(() => setReady(true), { timeout: 600 });
      return () => win.cancelIdleCallback?.(id);
    }
    const t = window.setTimeout(() => setReady(true), 120);
    return () => window.clearTimeout(t);
  }, []);

  if (!ready) return null;
  return <LazyColorStudio />;
}

