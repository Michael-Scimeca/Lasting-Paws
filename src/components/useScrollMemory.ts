"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

const KEY = "lp_scroll_v1";
/** How long to wait for a page to grow tall enough to go back down it. */
const GROW_MS = 1500;

type Places = Record<string, number>;

function readPlaces(): Places {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Places;
  } catch {
    return {};
  }
}

const here = () => window.location.pathname + window.location.search;

/** Did the browser arrive by Back, Forward or a reload? */
function returned(): boolean {
  const entry = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return entry?.type === "back_forward" || entry?.type === "reload";
}

/**
 * Remembers how far down each page the visitor was, so Back takes them to the
 * piece they were looking at and not to the top of the shop.
 *
 * The browser does this by itself on an ordinary site. Here the page change is
 * animated and always starts at the top, so its version is switched off.
 */
export function useScrollMemory(pathname: string, onReturn: () => void) {
  /** Set from Back being pressed until the page it leads to is in place. */
  const comingBack = useRef(false);
  /** True while a page is being left, when the scrolling is ours, not theirs. */
  const frozen = useRef(false);
  const first = useRef(true);
  /** Whether this page was come back to, so nothing else should scroll it. */
  const restored = useRef(false);

  const remember = useCallback(() => {
    const places = readPlaces();
    places[here()] = Math.round(window.scrollY);
    try {
      sessionStorage.setItem(KEY, JSON.stringify(places));
    } catch {
      // Storage is off or full. Back goes to the top, as it did before.
    }
  }, []);

  /** Call before leaving a page by a link. */
  const leave = useCallback(() => {
    remember();
    frozen.current = true;
  }, [remember]);

  const page = useRef({ pathname, onReturn });
  useEffect(() => {
    page.current = { pathname, onReturn };
  }, [pathname, onReturn]);

  // Added once and never replaced. Listeners run in the order they were added,
  // and the router's, added just after this one, puts the new page up at once.
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    const onScroll = () => {
      if (frozen.current || comingBack.current || timer) return;
      timer = setTimeout(() => {
        timer = null;
        if (!frozen.current && !comingBack.current) remember();
      }, 120);
    };
    const onPop = () => {
      page.current.onReturn();
      if (window.location.pathname !== page.current.pathname) comingBack.current = true;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("popstate", onPop);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("popstate", onPop);
    };
  }, [remember]);

  useLayoutEffect(() => {
    const back = comingBack.current || (first.current && returned());
    first.current = false;
    comingBack.current = false;
    frozen.current = false;
    restored.current = back;
    if (!back) return;

    const target = readPlaces()[here()] ?? 0;
    const until = performance.now() + GROW_MS;
    let frame = 0;
    const stop = () => cancelAnimationFrame(frame);
    const settle = () => {
      window.scrollTo({ top: target, left: 0, behavior: "instant" as ScrollBehavior });
      if (Math.abs(window.scrollY - target) > 2 && performance.now() < until) {
        frame = requestAnimationFrame(settle);
      }
    };
    settle();
    window.addEventListener("wheel", stop, { once: true, passive: true });
    window.addEventListener("touchstart", stop, { once: true, passive: true });
    return () => {
      stop();
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, [pathname]);

  return { leave, restored };
}
