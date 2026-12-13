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
  computePawPushFrame,
  computePawWaitingBatFrame,
  getSwipeDirection,
  loadPawConfig,
} from "@/lib/pawTransitionConfig";

interface PawTransitionContextValue {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  config: PawTransitionConfig;
  navigateWithPaw: (href: string) => void;
  prefetchRoute: (href: string) => void;
}

const PawTransitionContext = createContext<PawTransitionContextValue>({
  enabled: true,
  setEnabled: () => { },
  config: DEFAULT_PAW_CONFIG,
  navigateWithPaw: () => { },
  prefetchRoute: () => { },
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
    if (!busyRef.current && !window.location.hash && window.scrollY > 4) {
      smoothScrollToY(0, { mode: "samePage" });
    }
  }, [pathname, smoothScrollToY]);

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
        if (hasHash && typeof document !== "undefined") {
          const targetEl = document.getElementById(rawHash);
          if (targetEl) {
            const headerEl = pageShellRef.current?.querySelector<HTMLElement>("header.site-header");
            const headerH = headerEl ? headerEl.getBoundingClientRect().height : 78;
            const y = targetEl.getBoundingClientRect().top + window.scrollY - headerH - 16;
            smoothScrollToY(y, { mode: "samePage" });
            window.history.replaceState(null, "", `#${rawHash}`);
            return;
          }
        }
        if (pathAndQuery.includes("?")) {
          router.push(href, { scroll: false });
        }
        smoothScrollToY(0, { mode: "samePage" });
        return;
      }

      // Preload target route immediately so it is ready as soon as scroll completes
      router.prefetch(href);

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
        ghostScrollWrap.style.transform = `translate3d(0, ${-scrollY}px, 0)`;
        ghostScrollWrap.style.pointerEvents = "none";

        // Clone header slot spacer so cloned <main> aligns at the exact vertical pixel on desktop & mobile
        const spacer = document.createElement("div");
        spacer.style.height = `${slotHeight}px`;
        ghostScrollWrap.appendChild(spacer);

        for (const el of getMovingParts()) {
          const clone = el.cloneNode(true) as HTMLElement;
          clone.removeAttribute("id");
          clone.style.transform = "";
          clone.style.opacity = "1";
          clone.style.filter = "";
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

        // If the route takes longer than slowLoadDelayMs, playfully bat at the old page
        // until the new route commits — then on the very next swipe, push it right through!
        if (c.slowLoadEnabled !== false) {
          const delayMs = forceDelayMs > 0
            ? Math.min(Math.max(0, c.slowLoadDelayMs ?? 180), Math.max(40, forceDelayMs - 200))
            : Math.max(0, c.slowLoadDelayMs ?? 180);
          const batCycleMs = Math.max(240, c.slowLoadBatMs ?? 560);
          const pauseMs = Math.max(0, c.slowLoadPauseMs ?? 0);
          const totalCycleMs = batCycleMs + pauseMs;
          const flipSign = (c.flipX ? -1 : 1) * (reverse ? -1 : 1);

          batDelayTimeoutRef.current = setTimeout(() => {
            if (pendingRef.current !== pendingObj || pendingObj.ready || pendingObj.started) {
              return;
            }
            pendingObj.isBatting = true;
            pawEl.style.height = `${c.pawHeight}vh`;
            pawEl.style.transformOrigin = "50% 50%";

            let prevNow = performance.now();
            let cycleStart = prevNow;
            let attemptIndex = 0;
            const maxBats = c.slowLoadMaxBats ?? 1; // 1 = single fluid load-driven attempting push
            const baseBatSec = Math.max(0.24, batCycleMs / 1000);
            const lungeEnd = Math.max(0.16, Math.min(0.6, (c.slowLoadLungeRatio ?? 36) / 100));
            const holdCeil = lungeEnd * 0.985;
            let currentU = 0;
            let readyVelocityStart: number | null = null;
            let readyStartU = 0;
            let readyFinishMs = 240;
            const batStartTime = prevNow;

            const batTick = (now: number) => {
              if (pendingRef.current !== pendingObj || pendingObj.started) return;

              const dtSec = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
              prevNow = now;

              const isFluidSingleBat = maxBats === 1;
              let u = currentU;
              let strainWave = 0;

              if (isFluidSingleBat) {
                if (pendingObj.ready) {
                  // Route is ready! Smoothly recoil back off the page into wind-up (u -> 1.0)
                  // and launch the full dual-page swipe the instant u reaches 1.0!
                  if (readyVelocityStart === null) {
                    readyVelocityStart = now;
                    readyStartU = currentU;
                    const rem = Math.max(0, 1 - readyStartU);
                    readyFinishMs = Math.max(150, Math.min(310, Math.round(rem * 360)));
                  }
                  const r = Math.min(1, (now - readyVelocityStart) / readyFinishMs);
                  // Smooth ease-in-out recoil straight into full swipe
                  const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
                  u = readyStartU + (1 - readyStartU) * eased;
                  if (r >= 1) {
                    pendingObj.isBatting = false;
                    pendingObj.started = true;
                    startSwipe();
                    return;
                  }
                } else {
                  // Page is still loading: lunge onto the edge and stay visibly pressing /
                  // straining against the stubborn page for the ENTIRE load duration —
                  // never vanishing off-screen while the user waits!
                  const k = 1.6 / baseBatSec;
                  const nextBase = Math.min(holdCeil, currentU + (holdCeil - currentU) * (1 - Math.exp(-k * dtSec)));
                  u = nextBase;
                  // Gentle living push-and-give micro-strain once pressed against the page
                  const loadSec = (now - batStartTime) / 1000;
                  const engage = Math.max(0, Math.min(1, (u - lungeEnd * 0.55) / (lungeEnd * 0.4)));
                  strainWave = Math.sin(loadSec * 5.2) * 0.032 * engage;
                }
              } else {
                // Multi-bat mode (2x / 3x / Loop)
                if (pendingObj.ready) {
                  if (readyVelocityStart === null) {
                    readyVelocityStart = now;
                    readyStartU = currentU;
                    const rem = Math.max(0, 1 - readyStartU);
                    readyFinishMs = Math.max(120, Math.min(260, Math.round(rem * 300)));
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
                      const k = 1.6 / baseBatSec;
                      u = Math.min(holdCeil, currentU + (holdCeil - currentU) * (1 - Math.exp(-k * dtSec)));
                      const loadSec = (now - batStartTime) / 1000;
                      strainWave = Math.sin(loadSec * 5.2) * 0.032;
                    } else {
                      cycleStart = now;
                      u = 0;
                    }
                  } else {
                    u = Math.min(1, elapsed / batCycleMs);
                  }
                }
              }

              currentU = u;
              const sampleU = Math.max(0, Math.min(1, u - Math.max(0, strainWave)));
              const fb = computePawWaitingBatFrame(sampleU, c, { reverse, attemptIndex });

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
              pawEl.style.filter = buildPawFilter(fb.pawBlur, c, reverse);

              rafRef.current = requestAnimationFrame(batTick);
            };

            rafRef.current = requestAnimationFrame(batTick);
          }, delayMs);
        }

        // Safety fallback in case a route truly fails or never commits
        waitTimeoutRef.current = setTimeout(() => {
          if (pendingRef.current === pendingObj && !pendingObj.ready && !pendingObj.started) {
            clearAllTransitionState();
          }
        }, Math.max(12000, forceDelayMs + 6000));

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
    ]
  );

  useEffect(() => {
    return () => {
      cancelSmoothScroll();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (waitTimeoutRef.current) clearTimeout(waitTimeoutRef.current);
      if (batDelayTimeoutRef.current) clearTimeout(batDelayTimeoutRef.current);
    };
  }, [cancelSmoothScroll]);

  return (
    <PawTransitionContext.Provider value={{ enabled, setEnabled, config, navigateWithPaw, prefetchRoute }}>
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
        <img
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
