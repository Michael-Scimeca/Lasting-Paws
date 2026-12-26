"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link, { LinkProps } from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DEFAULT_PAW_CONFIG,
  PAW_CONFIG_EVENT,
  PawTransitionConfig,
  buildPawFilter,
  computePawFluidLoadingFrame,
  computePawPushFrame,
  computePawWaitingBatFrame,
  getSwipeDirection,
  loadPawConfig,
} from "@/lib/pawTransitionConfig";
import { useScrollMemory } from "./useScrollMemory";

interface PawTransitionContextValue {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  config: PawTransitionConfig;
  navigateWithPaw: (href: string) => void;
  prefetchRoute: (href: string) => void;
  previewSlowLoad: (opts?: { durationMs?: number; reverse?: boolean; finishWithSwipe?: boolean }) => void;
  cancelTransition: () => void;
}

const PawTransitionContext = createContext<PawTransitionContextValue>({
  enabled: true,
  setEnabled: () => { },
  config: DEFAULT_PAW_CONFIG,
  navigateWithPaw: () => { },
  prefetchRoute: () => { },
  previewSlowLoad: () => { },
  cancelTransition: () => { },
});

export function usePawTransition() {
  return useContext(PawTransitionContext);
}

export function PawTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [enabled, setEnabledState] = useState(true);
  const [config, setConfig] = useState<PawTransitionConfig>(DEFAULT_PAW_CONFIG);

  const configRef = useRef<PawTransitionConfig>(DEFAULT_PAW_CONFIG);
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const pageShellRef = useRef<HTMLDivElement | null>(null);
  const ghostHostRef = useRef<HTMLDivElement | null>(null);
  const pawRef = useRef<HTMLImageElement | null>(null);
  const seamRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const waitTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const batDelayTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cancelScrollRef = useRef<(() => void) | null>(null);
  const busyRef = useRef(false);
  const prefetchedRoutesRef = useRef<Set<string>>(new Set());

  const prefetchRoute = useCallback(
    (href: string) => {
      if (
        !href ||
        href.startsWith("#") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("http")
      ) {
        return;
      }
      const clean = href.split("#")[0] || "/";
      if (prefetchedRoutesRef.current.has(clean)) return;
      prefetchedRoutesRef.current.add(clean);
      try {
        router.prefetch(clean);
      } catch {}
    },
    [router]
  );

  // Pending route transition waiting for Next.js to commit the new route DOM
  const pendingRef = useRef<{
    fromPath: string;
    targetPath: string;
    hasHash: boolean;
    reverse: boolean;
    ready: boolean;
    started: boolean;
    isBatting: boolean;
    minReadyAt: number;
    startSwipe: () => void;
  } | null>(null);

  useEffect(() => {
    const initial = loadPawConfig();
    setConfig(initial);
    configRef.current = initial;

    try {
      const saved = localStorage.getItem("lp_paw_nav_enabled");
      if (saved === "false") setEnabledState(false);
    } catch { }

    const onCfgUpdate = (e: Event) => {
      const detail = (e as CustomEvent<Partial<PawTransitionConfig>>).detail;
      if (detail) {
        const merged = { ...DEFAULT_PAW_CONFIG, ...detail };
        setConfig(merged);
        configRef.current = merged;
      }
    };
    window.addEventListener(PAW_CONFIG_EVENT, onCfgUpdate);
    return () => window.removeEventListener(PAW_CONFIG_EVENT, onCfgUpdate);
  }, []);

  const setEnabled = useCallback((v: boolean) => {
    setEnabledState(v);
    try {
      localStorage.setItem("lp_paw_nav_enabled", String(v));
    } catch { }
  }, []);

  const scrollToTopInstant = useCallback(() => {
    if (typeof window === "undefined") return;
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const cancelSmoothScroll = useCallback(() => {
    if (cancelScrollRef.current) {
      cancelScrollRef.current();
      cancelScrollRef.current = null;
    }
  }, []);

  const smoothScrollToY = useCallback(
    (
      targetY: number,
      opts?: { mode?: "samePage" | "navigate"; onComplete?: () => void }
    ) => {
      if (typeof window === "undefined") {
        opts?.onComplete?.();
        return;
      }

      cancelSmoothScroll();

      const clampedTarget = Math.max(0, targetY);
      const startY = window.scrollY;
      const distance = Math.abs(startY - clampedTarget);
      const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      if (distance <= 2 || prefersReduced) {
        window.scrollTo({ top: clampedTarget, left: 0, behavior: "instant" as ScrollBehavior });
        opts?.onComplete?.();
        return;
      }

      const mode = opts?.mode ?? "samePage";
      const duration =
        mode === "navigate"
          ? Math.min(680, Math.max(360, 240 + Math.sqrt(distance) * 10))
          : Math.min(920, Math.max(480, 300 + Math.sqrt(distance) * 13));

      let active = true;
      let frameId: number | null = null;
      const startTime = performance.now();

      const cleanupListeners = () => {
        window.removeEventListener("wheel", onUserInterrupt);
        window.removeEventListener("touchstart", onUserInterrupt);
        window.removeEventListener("keydown", onKeyInterrupt);
      };

      const stop = () => {
        if (!active) return;
        active = false;
        if (frameId !== null) cancelAnimationFrame(frameId);
        frameId = null;
        cleanupListeners();
        if (cancelScrollRef.current === stop) {
          cancelScrollRef.current = null;
        }
      };

      const onUserInterrupt = () => {
        stop();
      };

      const onKeyInterrupt = (e: KeyboardEvent) => {
        if (
          e.key === "ArrowUp" ||
          e.key === "ArrowDown" ||
          e.key === "PageUp" ||
          e.key === "PageDown" ||
          e.key === "Home" ||
          e.key === "End" ||
          e.key === " "
        ) {
          stop();
        }
      };

      cancelScrollRef.current = stop;
      window.addEventListener("wheel", onUserInterrupt, { passive: true });
      window.addEventListener("touchstart", onUserInterrupt, { passive: true });
      window.addEventListener("keydown", onKeyInterrupt, { passive: true });

      const step = (now: number) => {
        if (!active) return;
        const t = Math.min(1, (now - startTime) / duration);
        // Silky easeInOutCubic — gentle lift-off, effortless glide, feather-soft settle
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const nextY = startY + (clampedTarget - startY) * eased;

        window.scrollTo({ top: nextY, left: 0, behavior: "instant" as ScrollBehavior });

        if (t < 1) {
          frameId = requestAnimationFrame(step);
        } else {
          window.scrollTo({ top: clampedTarget, left: 0, behavior: "instant" as ScrollBehavior });
          stop();
          opts?.onComplete?.();
        }
      };

      frameId = requestAnimationFrame(step);
    },
    [cancelSmoothScroll]
  );

  const getMovingParts = useCallback((): HTMLElement[] => {
    const shell = pageShellRef.current;
    if (!shell) return [];
    return Array.from(shell.querySelectorAll<HTMLElement>("main, footer.site-footer"));
  }, []);

  const clearAllTransitionState = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
    waitTimeoutRef.current = null;
    if (batDelayTimeoutRef.current) clearTimeout(batDelayTimeoutRef.current);
    batDelayTimeoutRef.current = null;

    for (const el of getMovingParts()) {
      el.style.transform = "";
      el.style.opacity = "";
      el.style.filter = "";
      el.style.willChange = "";
    }

    const ghostHost = ghostHostRef.current;
    if (ghostHost) {
      ghostHost.innerHTML = "";
      ghostHost.style.display = "none";
      ghostHost.style.transform = "";
      ghostHost.style.filter = "";
      ghostHost.style.opacity = "1";
    }

    const pawEl = pawRef.current;
    if (pawEl) {
      pawEl.style.opacity = "0";
      pawEl.style.filter = "";
    }

    const seamEl = seamRef.current;
    if (seamEl) {
      seamEl.style.opacity = "0";
    }

    if (typeof document !== "undefined") {
      document.documentElement.style.overflowX = "";
      document.body.style.overflowX = "";
    }

    pendingRef.current = null;
    busyRef.current = false;
  }, [getMovingParts]);

  // Back or Forward pressed part-way through a swipe: drop the swipe.
  const abandonSwipe = useCallback(() => {
    if (busyRef.current) clearAllTransitionState();
  }, [clearAllTransitionState]);
  const { leave, restored } = useScrollMemory(pathname, abandonSwipe);

  // Immediately position the freshly-committed new route off-left BEFORE browser paints,
  // then fire the dual-page paw swipe (or let the active slow-load bat finish and launch on the next swipe!)
  useLayoutEffect(() => {
    const pending = pendingRef.current;
    if (!pending) return;

    const normalizedCurrent = pathname.replace(/\/+$/, "") || "/";
    const normalizedFrom = pending.fromPath.replace(/\/+$/, "") || "/";
    if (normalizedCurrent === normalizedFrom) return;
    if (pending.ready || pending.started) return;

    const now = performance.now();
    const waitRemaining = Math.max(0, pending.minReadyAt - now);

    // Route has already committed! If we aren't simulating a forced delay and
    // haven't started a slow-load bat yet, cancel the bat delay timer immediately
    // so image pre-decoding never falsely triggers a slow-load bat on a fast page.
    if (waitRemaining <= 16 && !pending.isBatting && batDelayTimeoutRef.current) {
      clearTimeout(batDelayTimeoutRef.current);
      batDelayTimeoutRef.current = null;
    }

    if (!pending.hasHash) {
      scrollToTopInstant();
    }

    const c = configRef.current;
    const f0 = computePawPushFrame(0, c, { reverse: pending.reverse });
    const initTf = `translate3d(${f0.newX.toFixed(2)}vw, ${f0.newY.toFixed(
      2
    )}vh, 0) scale(${f0.newScale.toFixed(3)}) rotate(${f0.newTilt.toFixed(
      2
    )}deg) skewX(${f0.newSkew.toFixed(2)}deg)`;

    for (const el of getMovingParts()) {
      el.style.willChange = "transform, filter";
      el.style.transform = initTf;
      el.style.opacity = "1";
    }

    const markReadyAndProceed = () => {
      if (pendingRef.current !== pending || pending.ready || pending.started) return;
      pending.ready = true;

      if (batDelayTimeoutRef.current) {
        clearTimeout(batDelayTimeoutRef.current);
        batDelayTimeoutRef.current = null;
      }

      if (waitTimeoutRef.current) {
        clearTimeout(waitTimeoutRef.current);
        waitTimeoutRef.current = null;
      }

      if (!pending.isBatting) {
        pending.started = true;
        pending.startSwipe();
      }
    };

    // Pre-decode above-the-fold images inside the off-screen mounted new route
    // while the first attempting paw bat is running, so the full swipe brings in
    // a 100% painted page with zero blank image pop-in!
    const predecodeNewRouteImages = (maxWaitMs: number, done: () => void) => {
      const shell = pageShellRef.current;
      const imgs = shell
        ? Array.from(shell.querySelectorAll<HTMLImageElement>("main img")).slice(0, 6)
        : [];
      const pendingImgs = imgs.filter((img) => !img.complete || img.naturalWidth === 0);

      if (pendingImgs.length === 0) {
        done();
        return;
      }

      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        done();
      };

      const capTimer = setTimeout(finishOnce, maxWaitMs);

      for (const img of pendingImgs) {
        if (img.loading === "lazy") img.loading = "eager";
      }

      Promise.allSettled(
        pendingImgs.map((img) =>
          typeof img.decode === "function"
            ? img.decode().catch(() => undefined)
            : new Promise<void>((resolve) => {
                img.addEventListener("load", () => resolve(), { once: true });
                img.addEventListener("error", () => resolve(), { once: true });
              })
        )
      ).then(() => {
        clearTimeout(capTimer);
        finishOnce();
      });
    };

    const scheduleReady = () => {
      // Tight decode cap so images warm up without ever stalling a ready page
      const decodeBudgetMs = pending.isBatting ? 180 : 60;
      predecodeNewRouteImages(decodeBudgetMs, markReadyAndProceed);
    };

    if (waitRemaining > 16) {
      if (waitTimeoutRef.current) {
        clearTimeout(waitTimeoutRef.current);
        waitTimeoutRef.current = null;
      }
      waitTimeoutRef.current = setTimeout(scheduleReady, waitRemaining);
    } else {
      scheduleReady();
    }
  }, [pathname, getMovingParts, scrollToTopInstant]);

  // Ensure normal non-transition loads without a hash glide smoothly to the top
  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (!busyRef.current && !restored.current && !window.location.hash && window.scrollY > 4) {
      smoothScrollToY(0, { mode: "samePage" });
    }
  }, [pathname, restored, smoothScrollToY]);

  const navigateWithPaw = useCallback(
    (href: string) => {
      cancelSmoothScroll();

      const [pathAndQuery, rawHash] = href.split("#");
      const targetPath = (pathAndQuery.split("?")[0] || "/").replace(/\/+$/, "") || "/";
      const currentPath = (pathnameRef.current || "/").replace(/\/+$/, "") || "/";
      const hasHash = Boolean(rawHash);
      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      // Same page: smoothly scroll to hash target or smoothly glide to the top
      if (targetPath === currentPath) {
        const [, query = ""] = pathAndQuery.split("?");
        const sameQuery = query === window.location.search.replace(/^\?/, "");
        if (hasHash && typeof document !== "undefined") {
          const targetEl = document.getElementById(rawHash);
          if (targetEl) {
            const headerEl = pageShellRef.current?.querySelector<HTMLElement>("header.site-header");
            const headerH = headerEl ? headerEl.getBoundingClientRect().height : 78;
            const y = targetEl.getBoundingClientRect().top + window.scrollY - headerH - 16;
            smoothScrollToY(y, { mode: "samePage" });
            if (sameQuery) window.history.replaceState(null, "", `#${rawHash}`);
            else router.push(href, { scroll: false });
            return;
          }
        }
        // A link to the plain shop clears whatever filters are on.
        if (!sameQuery) router.push(href, { scroll: false });
        smoothScrollToY(0, { mode: "samePage" });
        return;
      }

      // Preload target route immediately so it is ready as soon as scroll completes
      router.prefetch(href);

      leave();

      const pushDirect = () => {
        router.push(href, { scroll: false });
        if (!hasHash && window.scrollY > 2) {
          smoothScrollToY(0, { mode: "samePage" });
        }
      };

      const startCrossPageTransition = () => {
        if (!enabled || prefersReduced) {
          pushDirect();
          return;
        }

        // If another transition was mid-flight, cleanly reset first so navigation never gets stuck
        if (busyRef.current) {
          clearAllTransitionState();
        }

        const c = configRef.current;
        const pawEl = pawRef.current;
        const shellEl = pageShellRef.current;
        const ghostHost = ghostHostRef.current;
        const seamEl = seamRef.current;

        if (!pawEl || !shellEl || !ghostHost || !seamEl) {
          pushDirect();
          return;
        }

        busyRef.current = true;
        document.documentElement.style.overflowX = "clip";
        document.body.style.overflowX = "clip";

        // 1. Capture a pixel-accurate clone of the current (OLD) <main> & <footer> right where it sits on screen
        const headerEl = shellEl.querySelector<HTMLElement>("header.site-header");
        const headerSlotEl = shellEl.querySelector<HTMLElement>(".site-header-slot");
        const headerHeight = headerEl ? headerEl.getBoundingClientRect().height : 0;
        const slotHeight = headerSlotEl ? headerSlotEl.getBoundingClientRect().height : headerHeight;
        const scrollY = window.scrollY;

        ghostHost.innerHTML = "";
        const ghostScrollWrap = document.createElement("div");
        ghostScrollWrap.style.display = "flex";
        ghostScrollWrap.style.flexDirection = "column";
        ghostScrollWrap.style.minHeight = `${Math.max(document.body.scrollHeight, window.innerHeight)}px`;
        ghostScrollWrap.style.transform = `translate3d(0, ${-scrollY}px, 0)`;
        ghostScrollWrap.style.pointerEvents = "none";

        // Clone header slot spacer so cloned <main> aligns at the exact vertical pixel on desktop & mobile
        const spacer = document.createElement("div");
        spacer.style.height = `${slotHeight}px`;
        spacer.style.flexShrink = "0";
        ghostScrollWrap.appendChild(spacer);

        for (const el of getMovingParts()) {
          const liveHeight = el.getBoundingClientRect().height;
          const clone = el.cloneNode(true) as HTMLElement;
          clone.removeAttribute("id");
          clone.style.transform = "";
          clone.style.opacity = "1";
          clone.style.filter = "";
          if (liveHeight > 0) {
            clone.style.minHeight = `${liveHeight}px`;
          }
          ghostScrollWrap.appendChild(clone);
        }

        ghostHost.appendChild(ghostScrollWrap);
        ghostHost.style.top = `${headerHeight}px`;
        ghostHost.style.display = "block";
        ghostHost.style.transform = "translate3d(0, 0, 0)";
        ghostHost.style.opacity = "1";
        ghostHost.style.filter = "";
        // Shift inner wrapper back up by headerHeight so content below the header aligns 1:1
        ghostScrollWrap.style.marginTop = `-${headerHeight}px`;

        const reverse = getSwipeDirection(currentPath, targetPath) === "rtl";

        // Hide old real parts under the ghost while Next.js loads & mounts the new route
        const parkX = reverse ? -c.newStartX : c.newStartX;
        for (const el of getMovingParts()) {
          el.style.transform = `translate3d(${parkX}vw, 0, 0)`;
          el.style.opacity = "1";
        }

        // 2. Define the dual-page paw swipe animation (runs the instant the new route commits!)
        const startSwipe = () => {
          const duration = Math.max(
            300,
            Number.isFinite(c.duration) ? c.duration : DEFAULT_PAW_CONFIG.duration
          );
          const flipSign = (c.flipX ? -1 : 1) * (reverse ? -1 : 1);

          pawEl.style.height = `${c.pawHeight}vh`;
          pawEl.style.transformOrigin = "50% 50%";

          // Park paw cleanly at frame 0 (off-screen) BEFORE making it visible
          const fInit = computePawPushFrame(0, c, { reverse });
          pawEl.style.left = `${fInit.pawX.toFixed(2)}vw`;
          pawEl.style.top = `${fInit.pawY.toFixed(2)}vh`;
          pawEl.style.transform = `translate(-50%, -50%) rotate(${fInit.pawAngle.toFixed(
            2
          )}deg) scaleX(${(flipSign * fInit.pawScale).toFixed(3)}) scaleY(${fInit.pawScale.toFixed(3)})`;
          pawEl.style.filter = buildPawFilter(fInit.pawBlur, c, reverse);

          const start = performance.now();

          const step = (now: number) => {
            const t = Math.min(1, (now - start) / duration);
            const f = computePawPushFrame(t, c, { reverse });

            // OLD PAGE GHOST slides off right (ltr) or left (rtl)
            ghostHost.style.transform = `translate3d(${f.oldX.toFixed(2)}vw, ${f.oldY.toFixed(
              2
            )}vh, 0) scale(${f.oldScale.toFixed(3)}) rotate(${f.oldTilt.toFixed(
              2
            )}deg) skewX(${f.oldSkew.toFixed(2)}deg)`;
            ghostHost.style.opacity = "1";
            ghostHost.style.filter = f.oldBlur > 0.2 ? `blur(${f.oldBlur.toFixed(1)}px)` : "";

            // REAL NEW PAGE slides over from left (ltr) or right (rtl)
            const newTf = `translate3d(${f.newX.toFixed(2)}vw, ${f.newY.toFixed(
              2
            )}vh, 0) scale(${f.newScale.toFixed(3)}) rotate(${f.newTilt.toFixed(
              2
            )}deg) skewX(${f.newSkew.toFixed(2)}deg)`;
            const newFl = f.newBlur > 0.2 ? `blur(${f.newBlur.toFixed(1)}px)` : "";
            for (const el of getMovingParts()) {
              el.style.transform = newTf;
              el.style.opacity = "1";
              el.style.filter = newFl;
            }

            // Optional seam edge
            if (c.seamStyle !== "none" && c.seamWidth > 0 && f.seamX > -2 && f.seamX < 102) {
              seamEl.style.opacity = "1";
              seamEl.style.left = `${f.seamX.toFixed(2)}vw`;
              seamEl.style.width = `${Math.max(1, c.seamWidth)}px`;
              seamEl.style.background =
                c.seamStyle === "gold" || c.seamStyle === "glow"
                  ? "var(--yellow)"
                  : "rgba(0,0,0,0.6)";
              seamEl.style.boxShadow =
                c.seamStyle === "glow"
                  ? "0 0 28px rgba(184,146,74,0.85)"
                  : c.seamStyle === "shadow"
                    ? "12px 0 36px rgba(0,0,0,0.65)"
                    : "none";
            } else {
              seamEl.style.opacity = "0";
            }

            // Swiping vertical cat paw
            pawEl.style.opacity = f.pawOpacity.toFixed(3);
            pawEl.style.left = `${f.pawX.toFixed(2)}vw`;
            pawEl.style.top = `${f.pawY.toFixed(2)}vh`;
            pawEl.style.transform = `translate(-50%, -50%) rotate(${f.pawAngle.toFixed(
              2
            )}deg) scaleX(${(flipSign * f.pawScale).toFixed(3)}) scaleY(${f.pawScale.toFixed(3)})`;

            pawEl.style.filter = buildPawFilter(f.pawBlur, c, reverse);

            if (t < 1) {
              rafRef.current = requestAnimationFrame(step);
            } else {
              clearAllTransitionState();
              if (!hasHash) scrollToTopInstant();
            }
          };

          rafRef.current = requestAnimationFrame(step);
        };

        // 3. Register pending transition and trigger route push immediately so the new page pre-loads
        const forceDelayMs =
          c.slowLoadEnabled !== false ? Math.max(0, c.slowLoadForceDelayMs ?? 0) : 0;
        const pendingObj = {
          fromPath: currentPath,
          targetPath,
          hasHash,
          reverse,
          ready: false,
          started: false,
          isBatting: false,
          minReadyAt: forceDelayMs > 0 ? performance.now() + forceDelayMs : 0,
          startSwipe,
        };
        pendingRef.current = pendingObj;

        // If the route takes longer than slowLoadDelayMs, actively swipe/bat at the old page
        // until the new route commits — then smoothly recoil and launch the full swipe!
        if (c.slowLoadEnabled !== false) {
          const delayMs = forceDelayMs > 0
            ? Math.min(Math.max(0, c.slowLoadDelayMs ?? 220), Math.max(40, forceDelayMs - 200))
            : Math.max(0, c.slowLoadDelayMs ?? 220);

          batDelayTimeoutRef.current = setTimeout(() => {
            if (pendingRef.current !== pendingObj || pendingObj.ready || pendingObj.started) {
              return;
            }
            pendingObj.isBatting = true;

            let prevNow = performance.now();
            let cycleStart = prevNow;
            let attemptIndex = 0;
            let currentU = 0;
            let readyVelocityStart: number | null = null;
            let readyStartU = 0;
            let readyFinishMs = 200;
            let readyFromFrame: ReturnType<typeof computePawPushFrame> | null = null;
            let lastFrame: ReturnType<typeof computePawPushFrame> = computePawWaitingBatFrame(
              0,
              configRef.current,
              { reverse, attemptIndex: 0 }
            );
            const batStartTime = prevNow;

            const batTick = (now: number) => {
              if (pendingRef.current !== pendingObj || pendingObj.started) return;

              const liveCfg = configRef.current;
              const flipSign = (liveCfg.flipX ? -1 : 1) * (reverse ? -1 : 1);
              const batCycleMs = Math.max(240, liveCfg.slowLoadBatMs ?? 540);
              const pauseMs = Math.max(0, liveCfg.slowLoadPauseMs ?? 80);
              const totalCycleMs = batCycleMs + pauseMs;
              const style = liveCfg.slowLoadStyle ?? "swipeLoop";
              const maxBats = liveCfg.slowLoadMaxBats ?? 0;
              const lungeEnd = Math.max(0.16, Math.min(0.6, (liveCfg.slowLoadLungeRatio ?? 38) / 100));
              const holdCeil = lungeEnd * 0.985;

              pawEl.style.height = `${liveCfg.pawHeight}vh`;
              pawEl.style.transformOrigin = "50% 50%";

              const dtSec = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
              prevNow = now;

              let fb: ReturnType<typeof computePawPushFrame>;

              if (style === "fluidPush") {
                if (pendingObj.ready) {
                  const targetF = computePawPushFrame(0, liveCfg, { reverse });
                  if (readyVelocityStart === null) {
                    readyVelocityStart = now;
                    readyFromFrame = lastFrame;
                    readyFinishMs = 150;
                  }
                  const r = Math.min(1, (now - readyVelocityStart) / readyFinishMs);
                  const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
                  const fromF = readyFromFrame ?? lastFrame;
                  const lerp = (a: number, b: number) => a + (b - a) * eased;
                  fb = {
                    ...targetF,
                    oldX: lerp(fromF.oldX, 0),
                    oldY: lerp(fromF.oldY, 0),
                    oldTilt: lerp(fromF.oldTilt, 0),
                    oldBlur: lerp(fromF.oldBlur, 0),
                    pawX: lerp(fromF.pawX, targetF.pawX),
                    pawY: lerp(fromF.pawY, targetF.pawY),
                    pawAngle: lerp(fromF.pawAngle, targetF.pawAngle),
                    pawScale: lerp(fromF.pawScale, targetF.pawScale),
                    pawOpacity: 1,
                    pawBlur: lerp(fromF.pawBlur, targetF.pawBlur),
                  };
                  if (r >= 1) {
                    pendingObj.isBatting = false;
                    pendingObj.started = true;
                    startSwipe();
                    return;
                  }
                } else {
                  fb = computePawFluidLoadingFrame(now - batStartTime, liveCfg, { reverse });
                }
              } else if (style === "hold") {
                let u = currentU;
                let strainWave = 0;
                if (pendingObj.ready) {
                  if (readyVelocityStart === null) {
                    readyVelocityStart = now;
                    readyStartU = currentU;
                    const rem = Math.max(0, 1 - readyStartU);
                    readyFinishMs = Math.max(120, Math.min(240, Math.round(rem * 280)));
                  }
                  const r = Math.min(1, (now - readyVelocityStart) / readyFinishMs);
                  const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
                  u = readyStartU + (1 - readyStartU) * eased;
                  if (r >= 1) {
                    pendingObj.isBatting = false;
                    pendingObj.started = true;
                    startSwipe();
                    return;
                  }
                } else {
                  const baseBatSec = Math.max(0.24, batCycleMs / 1000);
                  const k = 1.6 / baseBatSec;
                  u = Math.min(holdCeil, currentU + (holdCeil - currentU) * (1 - Math.exp(-k * dtSec)));
                  const loadSec = (now - batStartTime) / 1000;
                  const engage = Math.max(0, Math.min(1, (u - lungeEnd * 0.55) / (lungeEnd * 0.4)));
                  strainWave = Math.sin(loadSec * 5.2) * 0.032 * engage;
                }
                currentU = u;
                const sampleU = Math.max(0, Math.min(1, u - Math.max(0, strainWave)));
                fb = computePawWaitingBatFrame(sampleU, liveCfg, { reverse, attemptIndex });
              } else {
                // Default "swipeLoop": crisp repeated full swipe-in -> hit -> recoil off-screen cycles!
                // Never freezes upright on the page.
                let u = currentU;
                if (pendingObj.ready) {
                  if (readyVelocityStart === null) {
                    readyVelocityStart = now;
                    readyStartU = currentU;
                    const rem = Math.max(0, 1 - readyStartU);
                    readyFinishMs = Math.max(100, Math.min(220, Math.round(rem * 240)));
                  }
                  const r = Math.min(1, (now - readyVelocityStart) / readyFinishMs);
                  const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
                  u = readyStartU + (1 - readyStartU) * eased;
                  if (r >= 1) {
                    pendingObj.isBatting = false;
                    pendingObj.started = true;
                    startSwipe();
                    return;
                  }
                } else {
                  const elapsed = now - cycleStart;
                  if (elapsed >= totalCycleMs) {
                    attemptIndex += 1;
                    if (maxBats > 0 && attemptIndex >= maxBats) {
                      // Finished the capped number of swipes: wait cleanly off-screen at u = 1
                      // (page upright, paw parked off-edge) instead of sitting frozen on-screen!
                      u = 1;
                    } else {
                      cycleStart = now;
                      u = 0;
                    }
                  } else if (maxBats > 0 && attemptIndex >= maxBats) {
                    u = 1;
                  } else {
                    u = Math.min(1, elapsed / batCycleMs);
                  }
                }
                currentU = u;
                fb = computePawWaitingBatFrame(u, liveCfg, { reverse, attemptIndex });
              }

              lastFrame = fb;

              ghostHost.style.transform = `translate3d(${fb.oldX.toFixed(2)}vw, ${fb.oldY.toFixed(
                2
              )}vh, 0) scale(${fb.oldScale.toFixed(3)}) rotate(${fb.oldTilt.toFixed(2)}deg)`;
              ghostHost.style.opacity = "1";
              ghostHost.style.filter = fb.oldBlur > 0.15 ? `blur(${fb.oldBlur.toFixed(1)}px)` : "";

              pawEl.style.opacity = fb.pawOpacity.toFixed(3);
              pawEl.style.left = `${fb.pawX.toFixed(2)}vw`;
              pawEl.style.top = `${fb.pawY.toFixed(2)}vh`;
              pawEl.style.transform = `translate(-50%, -50%) rotate(${fb.pawAngle.toFixed(
                2
              )}deg) scaleX(${(flipSign * fb.pawScale).toFixed(3)}) scaleY(${fb.pawScale.toFixed(
                3
              )})`;
              pawEl.style.filter = buildPawFilter(fb.pawBlur, liveCfg, reverse);

              rafRef.current = requestAnimationFrame(batTick);
            };

            rafRef.current = requestAnimationFrame(batTick);
          }, delayMs);
        }

        // Safety fallback in case a route redirects back to the same path, fails, or stalls
        waitTimeoutRef.current = setTimeout(() => {
          if (pendingRef.current === pendingObj && !pendingObj.ready && !pendingObj.started) {
            clearAllTransitionState();
          }
        }, Math.max(4500, forceDelayMs + 3500));

        router.push(href, { scroll: false });
      };

      // Cross-page navigation: swipe immediately right from the current scroll position
      // (same-page clicks above still smoothly scroll to the top).
      startCrossPageTransition();
    },
    [
      enabled,
      router,
      scrollToTopInstant,
      smoothScrollToY,
      cancelSmoothScroll,
      clearAllTransitionState,
      getMovingParts,
      leave,
    ]
  );

  const previewSlowLoad = useCallback(
    (opts?: { durationMs?: number; reverse?: boolean; finishWithSwipe?: boolean }) => {
      clearAllTransitionState();
      const pawEl = pawRef.current;
      const shellEl = pageShellRef.current;
      if (!pawEl || !shellEl) return;

      const reverse = Boolean(opts?.reverse);
      const durationMs = Math.max(600, opts?.durationMs ?? 2400);
      const finishWithSwipe = opts?.finishWithSwipe !== false;

      busyRef.current = true;
      document.documentElement.style.overflowX = "clip";
      document.body.style.overflowX = "clip";

      const parts = getMovingParts();
      for (const el of parts) {
        el.style.willChange = "transform, filter";
      }

      const startAt = performance.now();
      let prevNow = startAt;
      let cycleStart = startAt;
      let attemptIndex = 0;
      let currentU = 0;
      let finishPhaseStart: number | null = null;
      let finishStartU = 0;
      let finishFromFrame: ReturnType<typeof computePawPushFrame> | null = null;
      let lastFrame = computePawWaitingBatFrame(0, configRef.current, { reverse, attemptIndex: 0 });

      const runPreviewSwipe = () => {
        const swipeStart = performance.now();
        const swipeStep = (sNow: number) => {
          if (!busyRef.current) return;
          const liveCfg = configRef.current;
          const dur = Math.max(300, liveCfg.duration || DEFAULT_PAW_CONFIG.duration);
          const flipSign = (liveCfg.flipX ? -1 : 1) * (reverse ? -1 : 1);
          const p = Math.min(1, (sNow - swipeStart) / dur);
          const f = computePawPushFrame(p, liveCfg, { reverse });

          const tf = `translate3d(${f.newX.toFixed(2)}vw, ${f.newY.toFixed(
            2
          )}vh, 0) scale(${f.newScale.toFixed(3)}) rotate(${f.newTilt.toFixed(
            2
          )}deg) skewX(${f.newSkew.toFixed(2)}deg)`;
          const fl = f.newBlur > 0.2 ? `blur(${f.newBlur.toFixed(1)}px)` : "";
          for (const el of getMovingParts()) {
            el.style.transform = tf;
            el.style.opacity = "1";
            el.style.filter = fl;
          }

          pawEl.style.height = `${liveCfg.pawHeight}vh`;
          pawEl.style.transformOrigin = "50% 50%";
          pawEl.style.opacity = f.pawOpacity.toFixed(3);
          pawEl.style.left = `${f.pawX.toFixed(2)}vw`;
          pawEl.style.top = `${f.pawY.toFixed(2)}vh`;
          pawEl.style.transform = `translate(-50%, -50%) rotate(${f.pawAngle.toFixed(
            2
          )}deg) scaleX(${(flipSign * f.pawScale).toFixed(3)}) scaleY(${f.pawScale.toFixed(3)})`;
          pawEl.style.filter = buildPawFilter(f.pawBlur, liveCfg, reverse);

          if (p < 1) {
            rafRef.current = requestAnimationFrame(swipeStep);
          } else {
            clearAllTransitionState();
          }
        };
        rafRef.current = requestAnimationFrame(swipeStep);
      };

      const tick = (now: number) => {
        if (!busyRef.current) return;
        const liveCfg = configRef.current;
        const flipSign = (liveCfg.flipX ? -1 : 1) * (reverse ? -1 : 1);
        const batCycleMs = Math.max(240, liveCfg.slowLoadBatMs ?? 540);
        const pauseMs = Math.max(0, liveCfg.slowLoadPauseMs ?? 80);
        const totalCycleMs = batCycleMs + pauseMs;
        const style = liveCfg.slowLoadStyle ?? "swipeLoop";
        const maxBats = liveCfg.slowLoadMaxBats ?? 0;
        const lungeEnd = Math.max(0.16, Math.min(0.6, (liveCfg.slowLoadLungeRatio ?? 38) / 100));
        const holdCeil = lungeEnd * 0.985;

        const dtSec = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
        prevNow = now;

        const isDoneWaiting = now - startAt >= durationMs;
        let fb: ReturnType<typeof computePawPushFrame>;

        if (style === "fluidPush") {
          if (isDoneWaiting) {
            const targetF = computePawPushFrame(0, liveCfg, { reverse });
            if (finishPhaseStart === null) {
              finishPhaseStart = now;
              finishFromFrame = lastFrame;
            }
            const r = Math.min(1, (now - finishPhaseStart) / 160);
            const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
            const fromF = finishFromFrame ?? lastFrame;
            const lerp = (a: number, b: number) => a + (b - a) * eased;
            fb = {
              ...targetF,
              oldX: lerp(fromF.oldX, 0),
              oldY: lerp(fromF.oldY, 0),
              oldTilt: lerp(fromF.oldTilt, 0),
              oldBlur: lerp(fromF.oldBlur, 0),
              pawX: lerp(fromF.pawX, targetF.pawX),
              pawY: lerp(fromF.pawY, targetF.pawY),
              pawAngle: lerp(fromF.pawAngle, targetF.pawAngle),
              pawScale: lerp(fromF.pawScale, targetF.pawScale),
              pawOpacity: 1,
              pawBlur: lerp(fromF.pawBlur, targetF.pawBlur),
            };
            if (r >= 1) {
              if (finishWithSwipe) runPreviewSwipe();
              else clearAllTransitionState();
              return;
            }
          } else {
            fb = computePawFluidLoadingFrame(now - startAt, liveCfg, { reverse });
          }
        } else if (style === "hold") {
          let u = currentU;
          let strainWave = 0;
          if (isDoneWaiting) {
            if (finishPhaseStart === null) {
              finishPhaseStart = now;
              finishStartU = currentU;
            }
            const r = Math.min(1, (now - finishPhaseStart) / 180);
            const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
            u = finishStartU + (1 - finishStartU) * eased;
            if (r >= 1) {
              if (finishWithSwipe) runPreviewSwipe();
              else clearAllTransitionState();
              return;
            }
          } else {
            const baseBatSec = Math.max(0.24, batCycleMs / 1000);
            const k = 1.6 / baseBatSec;
            u = Math.min(holdCeil, currentU + (holdCeil - currentU) * (1 - Math.exp(-k * dtSec)));
            const loadSec = (now - startAt) / 1000;
            const engage = Math.max(0, Math.min(1, (u - lungeEnd * 0.55) / (lungeEnd * 0.4)));
            strainWave = Math.sin(loadSec * 5.2) * 0.032 * engage;
          }
          currentU = u;
          fb = computePawWaitingBatFrame(Math.max(0, Math.min(1, u - Math.max(0, strainWave))), liveCfg, {
            reverse,
            attemptIndex,
          });
        } else {
          let u = currentU;
          if (isDoneWaiting) {
            if (finishPhaseStart === null) {
              finishPhaseStart = now;
              finishStartU = currentU;
            }
            const r = Math.min(1, (now - finishPhaseStart) / 160);
            const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
            u = finishStartU + (1 - finishStartU) * eased;
            if (r >= 1) {
              if (finishWithSwipe) runPreviewSwipe();
              else clearAllTransitionState();
              return;
            }
          } else {
            const elapsed = now - cycleStart;
            if (elapsed >= totalCycleMs) {
              attemptIndex += 1;
              if (maxBats > 0 && attemptIndex >= maxBats) {
                u = 1;
              } else {
                cycleStart = now;
                u = 0;
              }
            } else if (maxBats > 0 && attemptIndex >= maxBats) {
              u = 1;
            } else {
              u = Math.min(1, elapsed / batCycleMs);
            }
          }
          currentU = u;
          fb = computePawWaitingBatFrame(u, liveCfg, { reverse, attemptIndex });
        }

        lastFrame = fb;
        const pageTf = `translate3d(${fb.oldX.toFixed(2)}vw, ${fb.oldY.toFixed(
          2
        )}vh, 0) scale(${fb.oldScale.toFixed(3)}) rotate(${fb.oldTilt.toFixed(2)}deg)`;
        const pageFl = fb.oldBlur > 0.15 ? `blur(${fb.oldBlur.toFixed(1)}px)` : "";
        for (const el of getMovingParts()) {
          el.style.transform = pageTf;
          el.style.opacity = "1";
          el.style.filter = pageFl;
        }

        pawEl.style.height = `${liveCfg.pawHeight}vh`;
        pawEl.style.transformOrigin = "50% 50%";
        pawEl.style.opacity = fb.pawOpacity.toFixed(3);
        pawEl.style.left = `${fb.pawX.toFixed(2)}vw`;
        pawEl.style.top = `${fb.pawY.toFixed(2)}vh`;
        pawEl.style.transform = `translate(-50%, -50%) rotate(${fb.pawAngle.toFixed(
          2
        )}deg) scaleX(${(flipSign * fb.pawScale).toFixed(3)}) scaleY(${fb.pawScale.toFixed(3)})`;
        pawEl.style.filter = buildPawFilter(fb.pawBlur, liveCfg, reverse);

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [clearAllTransitionState, getMovingParts]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && busyRef.current) {
        clearAllTransitionState();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      cancelSmoothScroll();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
      if (batDelayTimeoutRef.current) clearTimeout(batDelayTimeoutRef.current);
    };
  }, [cancelSmoothScroll, clearAllTransitionState]);

  return (
    <PawTransitionContext.Provider
      value={{
        enabled,
        setEnabled,
        config,
        navigateWithPaw,
        prefetchRoute,
        previewSlowLoad,
        cancelTransition: clearAllTransitionState,
      }}
    >
      {/* Old Page Ghost Layer (sits right under the fixed nav while sliding off-right) */}
      <div
        ref={ghostHostRef}
        aria-hidden="true"
        style={{
          display: "none",
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          top: 0,
          zIndex: 1,
          overflow: "hidden",
          background: "transparent",
          pointerEvents: "none",
          willChange: "transform, filter",
          transformOrigin: "center center",
        }}
      />

      <div ref={pageShellRef} className="lp-live-page-shell">
        {children}
      </div>

      <div
        ref={seamRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          top: 0,
          bottom: 0,
          left: "-10vw",
          width: 4,
          opacity: 0,
          pointerEvents: "none",
          zIndex: 9994,
        }}
      />

      <div className="lp-paw-route-overlay" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img decoding="async"
          ref={pawRef}
          src="/images/paw-swipe.png"
          alt=""
          style={{
            position: "fixed",
            left: "-50vw",
            top: "50vh",
            width: "auto",
            height: "96vh",
            opacity: 0,
            pointerEvents: "none",
            userSelect: "none",
          }}
        />
      </div>
    </PawTransitionContext.Provider>
  );
}

type PawLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    children: React.ReactNode;
  };

export function PawLink({
  href,
  onClick,
  onMouseEnter,
  onFocus,
  onPointerDown,
  children,
  ...rest
}: PawLinkProps) {
  const { navigateWithPaw, prefetchRoute } = usePawTransition();
  const hrefStr = typeof href === "string" ? href : href.pathname || "/";

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      hrefStr.startsWith("#") ||
      hrefStr.startsWith("mailto:") ||
      hrefStr.startsWith("tel:") ||
      hrefStr.startsWith("http")
    ) {
      return;
    }
    e.preventDefault();
    navigateWithPaw(hrefStr);
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        prefetchRoute(hrefStr);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        prefetchRoute(hrefStr);
      }}
      onPointerDown={(e) => {
        onPointerDown?.(e);
        prefetchRoute(hrefStr);
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}
