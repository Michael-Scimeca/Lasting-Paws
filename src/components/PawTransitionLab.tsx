"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PawLink, usePawTransition } from "./PawTransitionProvider";
import {
  DEFAULT_PAW_CONFIG,
  PAW_PUSH_EXAMPLES,
  SLOW_LOAD_PRESETS,
  PawTransitionConfig,
  PushEasing,
  SeamStyle,
  SlowLoadStyle,
  buildPawFilter,
  computePawFluidLoadingFrame,
  computePawPushFrame,
  computePawWaitingBatFrame,
  loadPawConfig,
  savePawConfig,
} from "@/lib/pawTransitionConfig";
import styles from "@/app/paw-transition/paw-lab.module.css";

const PAGES = [
  { id: "home", label: "Home" },
  { id: "order", label: "Start Keepsake" },
  { id: "profile", label: "Your Profile" },
  { id: "clinics", label: "For Clinics" },
] as const;

type CtrlTab = "paw" | "old" | "new" | "timing" | "slow";

function MiniSitePage({ pageIdx, role }: { pageIdx: number; role: string }) {
  return (
    <div className={styles.miniWrap}>
      {pageIdx === 0 && (
        <>
          <span className={styles.miniTag}>Hand-engraved in Schaumburg, Illinois</span>
          <h2 className={styles.miniH2}>Bring us the paw print your vet gave you.</h2>
          <p className={styles.miniLede}>
            One engraved hardwood or slate piece that holds the clay impression, a lock of fur, and
            their collar — with a free scaled proof before we cut a thing.
          </p>
          <div className={styles.miniDuo}>
            <div className={styles.miniCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img decoding="async" src="/images/keepsake-case.webp" alt="The Keepsake Case" />
              <strong className={styles.miniCardTitle}>The Keepsake Case</strong>
              <span className={styles.miniCardSub}>From $85 &middot; Walnut or maple</span>
            </div>
            <div className={styles.miniCard}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img decoding="async" src="/images/hero-plaque.webp" alt="Natural Slate Plaque" />
              <strong className={styles.miniCardTitle}>Natural Slate Plaque</strong>
              <span className={styles.miniCardSub}>From $45 &middot; Raw chipped edge</span>
            </div>
          </div>
        </>
      )}

      {pageIdx === 1 && (
        <>
          <span className={styles.miniTag}>50% deposit locks spot &middot; Proof before we cut</span>
          <h2 className={styles.miniH2}>Start your keepsake</h2>
          <p className={styles.miniLede}>
            Pick a piece from the visual menu, add optional walnut or print upgrades, and approve
            your proof before anything is laser-cut.
          </p>
          <div className={styles.miniDuo}>
            <div className={styles.miniCard}>
              <span className={styles.miniTag}>Selected piece</span>
              <strong className={styles.miniCardTitle}>Fur Keepsake Box &mdash; $60</strong>
              <span className={styles.miniCardSub}>+ Solid walnut upgrade ($12)</span>
              <div style={{ marginTop: 14 }}>
                <div className={styles.miniRow}>
                  <span>Their name</span>
                  <strong>Biscuit</strong>
                </div>
                <div className={styles.miniRow}>
                  <span>Dates</span>
                  <strong>2011 — 2026</strong>
                </div>
              </div>
            </div>
            <div className={styles.miniCardGold}>
              <span
                style={{
                  fontFamily: "var(--display)",
                  fontWeight: 900,
                  fontSize: "0.78rem",
                  letterSpacing: "0.09em",
                  textTransform: "uppercase",
                }}
              >
                01 &middot; Proof within a day
              </span>
              <strong
                style={{
                  display: "block",
                  fontFamily: "var(--display)",
                  fontSize: "1.65rem",
                  textTransform: "uppercase",
                  lineHeight: 1,
                  margin: "8px 0",
                }}
              >
                Check every letter before we cut
              </strong>
              <p style={{ margin: 0, fontSize: "0.84rem", fontWeight: 600 }}>
                Change the wording as many times as you need. Zero commitment until you approve.
              </p>
            </div>
          </div>
        </>
      )}

      {pageIdx === 2 && (
        <>
          <span className={styles.miniTag}>Signed in as you@example.com</span>
          <h2 className={styles.miniH2}>Your profile &amp; orders</h2>
          <div className={styles.miniDuo} style={{ marginTop: 8 }}>
            <div className={styles.miniCard}>
              <span className={styles.miniTag}>Verified account</span>
              <strong className={styles.miniCardTitle}>Sample Customer</strong>
              <span className={styles.miniCardSub}>Schaumburg, IL 60173</span>
              <div style={{ marginTop: 12 }}>
                <div className={styles.miniRow}>
                  <span>Proof delivery</span>
                  <strong>Email</strong>
                </div>
                <div className={styles.miniRow}>
                  <span>Clinic</span>
                  <strong>Arlington Heights Vet</strong>
                </div>
              </div>
            </div>
            <div className={styles.miniCard} style={{ borderLeft: "4px solid var(--yellow)" }}>
              <span className={styles.miniTag}>LP-2614 &middot; Proof ready</span>
              <strong className={styles.miniCardTitle}>Biscuit &mdash; Keepsake Case</strong>
              <span className={styles.miniCardSub}>8&times;10&Prime; &middot; $85</span>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(7, 1fr)",
                  gap: 4,
                  marginTop: 16,
                }}
              >
                <span style={{ height: 4, background: "var(--mint)" }} />
                <span style={{ height: 4, background: "var(--mint)" }} />
                <span style={{ height: 4, background: "var(--yellow)" }} />
                <span style={{ height: 4, background: "var(--line)" }} />
                <span style={{ height: 4, background: "var(--line)" }} />
                <span style={{ height: 4, background: "var(--line)" }} />
                <span style={{ height: 4, background: "var(--line)" }} />
              </div>
            </div>
          </div>
        </>
      )}

      {pageIdx === 3 && (
        <>
          <span className={styles.miniTag}>For veterinary teams</span>
          <h2 className={styles.miniH2}>Why we don&rsquo;t pay for referrals</h2>
          <p className={styles.miniLede}>
            Free referral cards with no prices on them, a wholesale clinic edition, and a 30-day
            pilot — zero commissions, zero client data, never in the room.
          </p>
          <div className={styles.miniDuo}>
            <div className={styles.miniCard}>
              <strong className={styles.miniCardTitle}>14% don&rsquo;t come back</strong>
              <span className={styles.miniCardSub}>
                Veterinary Record study of 1,250 families after euthanasia
              </span>
            </div>
            <div className={styles.miniCard}>
              <strong className={styles.miniCardTitle}>Cut to fit your clinic&rsquo;s disc</strong>
              <span className={styles.miniCardSub}>
                Keep your clay kit measurement on file for every family
              </span>
            </div>
          </div>
        </>
      )}

      <span className={styles.miniBadgeRole}>{role}</span>
    </div>
  );
}

export function PawTransitionLab() {
  const { enabled: siteEnabled, setEnabled: setSiteEnabled } = usePawTransition();
  const [exampleId, setExampleId] = useState<number>(1);
  const [cfg, setCfg] = useState<PawTransitionConfig>({
    ...DEFAULT_PAW_CONFIG,
    ...PAW_PUSH_EXAMPLES[0].config,
  });
  const [ctrlTab, setCtrlTab] = useState<CtrlTab>("paw");
  const [fromPage, setFromPage] = useState<number>(0);
  const [toPage, setToPage] = useState<number>(1);
  const [t, setT] = useState<number>(0.45);
  const [playing, setPlaying] = useState<boolean>(false);
  const [slowPhase, setSlowPhase] = useState<"idle" | "batting" | "swiping" | "scrubBat">("idle");
  const [batU, setBatU] = useState<number>(0);
  const [batCount, setBatCount] = useState<number>(0);
  const [fluidOverrideFrame, setFluidOverrideFrame] = useState<ReturnType<typeof computePawPushFrame> | null>(null);
  const [simMode, setSimMode] = useState<"timed" | "bats" | "manual">("timed");
  const [simLoadMs, setSimLoadMs] = useState<number>(1400);
  const [simTargetBats, setSimTargetBats] = useState<number>(1);
  const [simReverse, setSimReverse] = useState<boolean>(false);
  const [manualReadyArmed, setManualReadyArmed] = useState<boolean>(false);
  const [loop, setLoop] = useState<boolean>(false);
  const [speed, setSpeed] = useState<0.25 | 0.5 | 1>(1);
  const [showGuides, setShowGuides] = useState<boolean>(true);
  const [draggingPaw, setDraggingPaw] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<boolean>(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    zone: "start" | "mid" | "end" | "slowStart" | "slowPeek";
    origStartX: number;
    origStartY: number;
    origMidY: number;
    origEndX: number;
    origEndY: number;
    origContact: number;
    origSlowStartX: number;
    origSlowPeekX: number;
    origSlowYOffset: number;
  } | null>(null);

  const rafRef = useRef<number | null>(null);
  const loopTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const speedRef = useRef(speed);
  speedRef.current = speed;
  const loopRef = useRef(loop);
  loopRef.current = loop;
  const manualReadyRef = useRef<boolean>(false);
  const simModeRef = useRef(simMode);
  simModeRef.current = simMode;
  const simLoadMsRef = useRef(simLoadMs);
  simLoadMsRef.current = simLoadMs;
  const simTargetBatsRef = useRef(simTargetBats);
  simTargetBatsRef.current = simTargetBats;

  useEffect(() => {
    const stored = loadPawConfig();
    if (stored.mode === "paw") {
      setCfg(stored);
      cfgRef.current = stored;
    }
    if (typeof window !== "undefined") {
      const tabParam = new URLSearchParams(window.location.search).get("tab");
      if (tabParam === "slow" || tabParam === "paw" || tabParam === "old" || tabParam === "new" || tabParam === "timing") {
        setCtrlTab(tabParam);
      }
    }
  }, []);

  const stopPlayback = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (loopTimeoutRef.current) clearTimeout(loopTimeoutRef.current);
    loopTimeoutRef.current = null;
    manualReadyRef.current = false;
    setManualReadyArmed(false);
    setPlaying(false);
    setSlowPhase("idle");
    setFluidOverrideFrame(null);
    setBatU(0);
    setBatCount(0);
  }, []);

  const triggerManualPageReady = useCallback(() => {
    manualReadyRef.current = true;
    setManualReadyArmed(true);
  }, []);

  const runSlowLoadDemo = useCallback(
    (overrideMode?: "timed" | "bats" | "manual") => {
      stopPlayback();
      const activeMode = overrideMode ?? simModeRef.current;
      if (overrideMode) {
        setSimMode(overrideMode);
        simModeRef.current = overrideMode;
      }
      setCtrlTab("slow");
      setPlaying(true);
      setSlowPhase("batting");
      setBatU(0);
      setBatCount(1);
      setT(0);
      manualReadyRef.current = false;
      setManualReadyArmed(false);

      const demoStart = performance.now();
      let cycleStart = demoStart;
      let bats = 1;
      let handoffStart: number | null = null;
      let handoffFrom: ReturnType<typeof computePawPushFrame> | null = null;
      let lastLiveFrame = computePawFluidLoadingFrame(0, cfgRef.current, { reverse: simReverse });

      const startFinalSwipe = (startT = 0) => {
        setSlowPhase("swiping");
        setFluidOverrideFrame(null);
        setBatU(0);
        manualReadyRef.current = false;
        setManualReadyArmed(false);
        const clampedStartT = Math.max(0, Math.min(0.4, startT));
        const swipeStart = performance.now();
        const swipeTick = (sNow: number) => {
          const fullDur = Math.max(250, cfgRef.current.duration) / speedRef.current;
          const remDur = Math.max(200, fullDur * (1 - clampedStartT));
          const p = Math.min(1, (sNow - swipeStart) / remDur);
          const progress = clampedStartT + (1 - clampedStartT) * p;
          setT(progress);
          if (p < 1) {
            rafRef.current = requestAnimationFrame(swipeTick);
          } else {
            setPlaying(false);
            setSlowPhase("idle");
            setBatCount(0);
            if (loopRef.current && activeMode !== "manual") {
              loopTimeoutRef.current = setTimeout(() => {
                runSlowLoadDemo(activeMode);
              }, 650);
            }
          }
        };
        rafRef.current = requestAnimationFrame(swipeTick);
      };

      const batTick = (now: number) => {
        const curCfg = cfgRef.current;
        const spd = speedRef.current;
        const batDur = Math.max(240, curCfg.slowLoadBatMs ?? 560) / spd;
        const pauseDur = Math.max(0, curCfg.slowLoadPauseMs ?? 0) / spd;
        const totalCycle = batDur + pauseDur;
        const maxBats = curCfg.slowLoadMaxBats ?? 1;
        const handoffT = curCfg.easing === "expo" ? 0.25 : 0.1;

        const isTimedReady = activeMode === "timed" && now >= demoStart + simLoadMsRef.current / spd;
        const isManualReady = activeMode === "manual" && manualReadyRef.current;
        const pageIsReady = isTimedReady || isManualReady;

        if (pageIsReady) {
          const targetFrame = computePawPushFrame(handoffT, curCfg, { reverse: simReverse });
          if (handoffStart === null) {
            handoffStart = now;
            handoffFrom = lastLiveFrame;
          }
          const fromF = handoffFrom ?? lastLiveFrame;
          const handoffMs = 140 / spd;
          const r = Math.min(1, (now - handoffStart) / handoffMs);
          const eased = r < 0.5 ? 2 * r * r : 1 - Math.pow(-2 * r + 2, 2) / 2;
          const cockDip = Math.sin(r * Math.PI) * (simReverse ? 8 : -8);
          const lerp = (a: number, b: number) => a + (b - a) * eased;

          const blended = {
            ...targetFrame,
            oldX: lerp(fromF.oldX, targetFrame.oldX),
            oldY: lerp(fromF.oldY, targetFrame.oldY),
            oldTilt: lerp(fromF.oldTilt, targetFrame.oldTilt),
            oldBlur: lerp(fromF.oldBlur, targetFrame.oldBlur),
            pawX: lerp(fromF.pawX, targetFrame.pawX) + cockDip,
            pawY: lerp(fromF.pawY, targetFrame.pawY),
            pawAngle: lerp(fromF.pawAngle, targetFrame.pawAngle),
            pawScale: lerp(fromF.pawScale, targetFrame.pawScale),
            pawOpacity: 1,
            pawBlur: lerp(fromF.pawBlur, targetFrame.pawBlur),
          };
          lastLiveFrame = blended;
          setFluidOverrideFrame(blended);
          if (r >= 1) {
            startFinalSwipe(handoffT);
            return;
          }
          rafRef.current = requestAnimationFrame(batTick);
          return;
        }

        // Timed / Manual rhythmic push mode: continuous, always-moving cat-paw push
        const slowStyle = curCfg.slowLoadStyle ?? "swipeLoop";
        if ((activeMode === "timed" || activeMode === "manual") && slowStyle === "fluidPush") {
          const fb = computePawFluidLoadingFrame((now - demoStart) * spd, curCfg, { reverse: simReverse });
          lastLiveFrame = fb;
          setFluidOverrideFrame(fb);
          rafRef.current = requestAnimationFrame(batTick);
          return;
        }

        if ((activeMode === "timed" || activeMode === "manual") && slowStyle === "hold") {
          const lungeEnd = Math.max(0.16, Math.min(0.6, (curCfg.slowLoadLungeRatio ?? 38) / 100));
          const holdCeil = lungeEnd * 0.985;
          const elapsedSec = (now - demoStart) / 1000;
          const baseBatSec = Math.max(0.24, batDur / 1000);
          const u = Math.min(holdCeil, holdCeil * (1 - Math.exp((-1.6 / baseBatSec) * elapsedSec)));
          const strain = Math.sin(elapsedSec * 5.2) * 0.032;
          const fb = computePawWaitingBatFrame(Math.max(0, Math.min(1, u - Math.max(0, strain))), curCfg, {
            reverse: simReverse,
            attemptIndex: 0,
          });
          lastLiveFrame = fb;
          setFluidOverrideFrame(fb);
          rafRef.current = requestAnimationFrame(batTick);
          return;
        }

        setFluidOverrideFrame(null);
        const elapsed = now - cycleStart;
        if (elapsed >= totalCycle) {
          const readyByBats =
            activeMode === "bats" && bats >= Math.max(1, simTargetBatsRef.current);

          if (readyByBats) {
            startFinalSwipe(0);
            return;
          }

          if (maxBats > 0 && bats >= maxBats) {
            setBatU(1);
            lastLiveFrame = computePawWaitingBatFrame(1, curCfg, { reverse: simReverse, attemptIndex: bats });
            rafRef.current = requestAnimationFrame(batTick);
            return;
          }

          cycleStart = now;
          bats += 1;
          setBatCount(bats);
        }

        const u = Math.min(1, (now - cycleStart) / batDur);
        lastLiveFrame = computePawWaitingBatFrame(u, curCfg, { reverse: simReverse, attemptIndex: Math.max(0, bats - 1) });
        setBatU(u);
        rafRef.current = requestAnimationFrame(batTick);
      };

      rafRef.current = requestAnimationFrame(batTick);
    },
    [stopPlayback]
  );

  const runSwipe = useCallback(
    (nextFrom?: number, nextTo?: number) => {
      stopPlayback();
      if (typeof nextFrom === "number") setFromPage(nextFrom);
      if (typeof nextTo === "number") setToPage(nextTo);

      setPlaying(true);
      setT(0);
      const start = performance.now();

      const tick = (now: number) => {
        const dur = Math.max(250, cfgRef.current.duration) / speedRef.current;
        const progress = Math.min(1, (now - start) / dur);
        setT(progress);

        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setPlaying(false);
          if (loopRef.current) {
            loopTimeoutRef.current = setTimeout(() => {
              setFromPage((curFrom) => {
                const newFrom = (curFrom + 1) % PAGES.length;
                const newTo = (newFrom + 1) % PAGES.length;
                runSwipe(newFrom, newTo);
                return newFrom;
              });
            }, 600);
          }
        }
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    [stopPlayback]
  );

  useEffect(() => {
    return () => stopPlayback();
  }, [stopPlayback]);

  const applyExample = useCallback(
    (id: number, autoPlay = true) => {
      const ex = PAW_PUSH_EXAMPLES.find((e) => e.id === id) ?? PAW_PUSH_EXAMPLES[0];
      setExampleId(ex.id);
      const merged: PawTransitionConfig = {
        ...DEFAULT_PAW_CONFIG,
        ...ex.config,
        mode: "paw",
        reveal: "push",
      };
      setCfg(merged);
      cfgRef.current = merged;
      if (autoPlay) {
        setTimeout(() => runSwipe(), 20);
      }
    },
    [runSwipe]
  );

  const stepExample = useCallback(
    (delta: number) => {
      const next = ((exampleId - 1 + delta + PAW_PUSH_EXAMPLES.length) % PAW_PUSH_EXAMPLES.length) + 1;
      applyExample(next, true);
    },
    [exampleId, applyExample]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "ArrowRight") stepExample(1);
      else if (e.code === "ArrowLeft") stepExample(-1);
      else if (e.code === "Space") {
        e.preventDefault();
        runSwipe();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [stepExample, runSwipe]);

  const patchCfg = useCallback(<K extends keyof PawTransitionConfig>(key: K, val: PawTransitionConfig[K]) => {
    setCfg((prev) => {
      const next = { ...prev, [key]: val };
      cfgRef.current = next;
      return next;
    });
  }, []);

  // Direct drag-on-stage paw positioning!
  const handlePawPointerDown = (e: React.PointerEvent<HTMLImageElement>) => {
    e.preventDefault();
    const wasSlowScrub = slowPhase === "scrubBat" || slowPhase === "batting";
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (loopTimeoutRef.current) clearTimeout(loopTimeoutRef.current);
    loopTimeoutRef.current = null;
    setPlaying(false);
    if (wasSlowScrub) {
      setSlowPhase("scrubBat");
    } else {
      setSlowPhase("idle");
    }
    (e.currentTarget as HTMLImageElement).setPointerCapture(e.pointerId);
    const zone: "start" | "mid" | "end" | "slowStart" | "slowPeek" = wasSlowScrub
      ? batU <= 0.12
        ? "slowStart"
        : "slowPeek"
      : t <= 0.25
        ? "start"
        : t >= 0.75
          ? "end"
          : "mid";
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      zone,
      origStartX: cfg.pawStartX,
      origStartY: cfg.pawStartY,
      origMidY: cfg.pawMidY,
      origEndX: cfg.pawEndX,
      origEndY: cfg.pawEndY,
      origContact: cfg.pawContactOffset,
      origSlowStartX: cfg.slowLoadStartX ?? cfg.pawStartX,
      origSlowPeekX: cfg.slowLoadPeekVw ?? 16,
      origSlowYOffset: cfg.slowLoadYOffset ?? 0,
    };
    setDraggingPaw(true);
  };

  const handlePawPointerMove = (e: React.PointerEvent<HTMLImageElement>) => {
    const d = dragStartRef.current;
    const stage = stageRef.current;
    if (!d || !stage) return;
    const rect = stage.getBoundingClientRect();
    const dxPct = ((e.clientX - d.clientX) / rect.width) * 100;
    const dyPct = ((e.clientY - d.clientY) / rect.height) * 100;

    setCfg((prev) => {
      const next = { ...prev };
      if (d.zone === "slowStart") {
        const signedDx = simReverse ? -dxPct : dxPct;
        next.slowLoadStartX = Math.round(Math.max(-60, Math.min(20, d.origSlowStartX + signedDx)));
        next.slowLoadYOffset = Math.round(Math.max(-35, Math.min(35, d.origSlowYOffset + dyPct)));
      } else if (d.zone === "slowPeek") {
        const signedDx = simReverse ? -dxPct : dxPct;
        next.slowLoadPeekVw = Math.round(Math.max(-10, Math.min(65, d.origSlowPeekX + signedDx)));
        next.slowLoadYOffset = Math.round(Math.max(-35, Math.min(35, d.origSlowYOffset + dyPct)));
      } else if (d.zone === "start") {
        next.pawStartX = Math.round(Math.max(-90, Math.min(60, d.origStartX + dxPct)));
        next.pawStartY = Math.round(Math.max(-40, Math.min(150, d.origStartY + dyPct)));
      } else if (d.zone === "end") {
        next.pawEndX = Math.round(Math.max(40, Math.min(190, d.origEndX + dxPct)));
        next.pawEndY = Math.round(Math.max(-40, Math.min(150, d.origEndY + dyPct)));
      } else {
        next.pawContactOffset = Math.round(Math.max(-50, Math.min(50, d.origContact + dxPct)));
        next.pawMidY = Math.round(Math.max(-40, Math.min(150, d.origMidY + dyPct)));
      }
      cfgRef.current = next;
      return next;
    });
  };

  const handlePawPointerUp = () => {
    dragStartRef.current = null;
    setDraggingPaw(false);
  };

  const handleSaveToSite = () => {
    savePawConfig({ ...cfg, mode: "paw", reveal: "push" });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2600);
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(cfg, null, 2));
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2200);
    } catch { }
  };

  const isReverse = slowPhase !== "idle" || ctrlTab === "slow" ? simReverse : toPage < fromPage;
  const frame = useMemo(() => {
    if (slowPhase === "batting" && fluidOverrideFrame) {
      return fluidOverrideFrame;
    }
    if (slowPhase === "batting" || slowPhase === "scrubBat") {
      return computePawWaitingBatFrame(batU, cfg, {
        reverse: isReverse,
        attemptIndex: Math.max(0, batCount - 1),
      });
    }
    return computePawPushFrame(t, cfg, { alwaysVisible: !playing, reverse: isReverse });
  }, [slowPhase, fluidOverrideFrame, batU, batCount, t, cfg, playing, isReverse]);
  const currentExample = PAW_PUSH_EXAMPLES[exampleId - 1] ?? PAW_PUSH_EXAMPLES[0];
  const flipSign = (cfg.flipX ? -1 : 1) * (isReverse ? -1 : 1);

  const dragZoneLabel =
    t <= 0.25 ? "Dragging updates START (0%) X/Y" : t >= 0.75 ? "Dragging updates END (100%) X/Y" : "Dragging updates MID (50%) Offset & Y";

  const seamBackground =
    cfg.seamStyle === "gold" || cfg.seamStyle === "glow"
      ? "var(--yellow)"
      : cfg.seamStyle === "shadow"
        ? "rgba(0,0,0,0.65)"
        : "transparent";

  const seamShadow =
    cfg.seamStyle === "glow"
      ? "0 0 26px rgba(230,169,63,0.9)"
      : cfg.seamStyle === "shadow"
        ? "14px 0 38px rgba(0,0,0,0.75)"
        : "none";

  // Bezier control point matching computePawPushFrame for visual trajectory guide
  const rawStartX = cfg.pawStartX + cfg.pawContactOffset;
  const rawEndX = cfg.pawEndX + cfg.pawContactOffset;
  const pathStartX = isReverse ? 100 - rawStartX : rawStartX;
  const pathEndX = isReverse ? 100 - rawEndX : rawEndX;
  const pathMidX = (pathStartX + pathEndX) / 2;
  const pathStartY = cfg.pawStartY + cfg.pawY;
  const pathMidY = cfg.pawMidY + cfg.pawY;
  const pathEndY = cfg.pawEndY + cfg.pawY;
  const pathCtrlY = 2 * pathMidY - 0.5 * (pathStartY + pathEndY);

  const pawFilter = buildPawFilter(frame.pawBlur, cfg, isReverse);

  return (
    <>
      {/* 10 Paw Push Slide-Over Examples Switcher Bar */}
      <div className="hl-bar">
        <div className="wrap hl-bar-inner">
          <div className="hl-bar-left">
            <span className="hl-badge-dark">10 Paw Slide-Over Examples</span>
            <strong className="hl-bar-title">{currentExample.name}</strong>
            <span className="hl-bar-vibe">{currentExample.vibe}</span>
          </div>
          <div className="hl-bar-actions">
            <button type="button" className="hl-ctl-btn" onClick={() => stepExample(-1)}>
              Prev
            </button>
            <button type="button" className="hl-ctl-btn" onClick={() => stepExample(1)}>
              Next
            </button>
          </div>
        </div>
        <div className="wrap sv-switcher-tabs">
          {PAW_PUSH_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              className={`sv-tab-btn${exampleId === ex.id ? " is-active" : ""}`}
              onClick={() => applyExample(ex.id, true)}
            >
              {ex.short}
            </button>
          ))}
        </div>
      </div>

      <section className={styles.labSection}>
        <div className="wrap">
          <div className={styles.studioGrid}>
            {/* LEFT: LIVE PREVIEW STAGE + SCRUBBER */}
            <div className={styles.stageCol}>
              <div className={styles.stageBar}>
                <div className={styles.pageTabs} role="group" aria-label="Swipe to page">
                  {PAGES.map((p, idx) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`${styles.pageTab}${toPage === idx ? ` ${styles.pageTabActive}` : ""}`}
                      onClick={() => {
                        const nextFrom = t >= 0.5 ? toPage : fromPage;
                        if (idx === nextFrom) {
                          runSwipe(idx, (idx + 1) % PAGES.length);
                        } else {
                          runSwipe(nextFrom, idx);
                        }
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className={styles.stageActions}>
                  <button
                    type="button"
                    className={`${styles.ctlBtn} ${styles.ctlBtnPrimary}`}
                    onClick={() => {
                      const nextFrom = toPage;
                      const nextTo = (toPage + 1) % PAGES.length;
                      runSwipe(nextFrom, nextTo);
                    }}
                  >
                    Swipe next page
                  </button>
                </div>
              </div>

              {/* Dual-Page Mounted Viewport: Fixed Nav on top, ONLY page content moves underneath */}
              <div className={styles.stageShell}>
                <div className={styles.pinnedMiniNav}>
                  <div className={styles.miniWordmark}>
                    Lasting&nbsp;<span>Paws</span>
                  </div>
                  <div className={styles.miniLinks}>
                    <span className={toPage === 3 && t >= 0.5 ? styles.miniLinkActive : undefined}>
                      Clinics
                    </span>
                    <span>FAQ</span>
                    <span className={toPage === 2 && t >= 0.5 ? styles.miniLinkActive : undefined}>
                      Profile
                    </span>
                    <span className={styles.miniCta}>Start keepsake</span>
                  </div>
                </div>

                <div ref={stageRef} className={styles.stageViewport}>
                  {/* OLD PAGE (pushed right) */}
                  <div
                    className={`${styles.pageLayer} ${styles.pageOld}`}
                    style={{
                      transform: `translate3d(${frame.oldX.toFixed(2)}%, ${frame.oldY.toFixed(
                        2
                      )}%, 0) scale(${frame.oldScale.toFixed(3)}) rotate(${frame.oldTilt.toFixed(
                        2
                      )}deg) skewX(${frame.oldSkew.toFixed(2)}deg)`,
                      opacity: frame.oldOpacity,
                      filter: frame.oldBlur > 0.15 ? `blur(${frame.oldBlur.toFixed(1)}px)` : undefined,
                    }}
                  >
                    <MiniSitePage pageIdx={fromPage} role={`Old Page · ${PAGES[fromPage].label}`} />
                  </div>

                  {/* NEW PAGE (pre-loaded off-left, sliding over to 0%) */}
                  <div
                    className={`${styles.pageLayer} ${styles.pageNew}`}
                    style={{
                      transform: `translate3d(${frame.newX.toFixed(2)}%, ${frame.newY.toFixed(
                        2
                      )}%, 0) scale(${frame.newScale.toFixed(3)}) rotate(${frame.newTilt.toFixed(
                        2
                      )}deg) skewX(${frame.newSkew.toFixed(2)}deg)`,
                      opacity: frame.newOpacity,
                      filter: frame.newBlur > 0.15 ? `blur(${frame.newBlur.toFixed(1)}px)` : undefined,
                    }}
                  >
                    <MiniSitePage pageIdx={toPage} role={`New Page (Pre-loaded) · ${PAGES[toPage].label}`} />
                  </div>

                  {/* Leading Seam Edge */}
                  {cfg.seamStyle !== "none" && cfg.seamWidth > 0 && frame.seamX > -2 && frame.seamX < 102 && (
                    <div
                      className={styles.seamEdge}
                      style={{
                        left: `${frame.seamX.toFixed(2)}%`,
                        width: `${cfg.seamWidth}px`,
                        background: seamBackground,
                        boxShadow: seamShadow,
                      }}
                    />
                  )}

                  {/* DRAGGABLE SWIPING CAT PAW */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img decoding="async"
                    src="/images/paw-swipe.png"
                    alt="Draggable cat paw"
                    draggable={false}
                    onPointerDown={handlePawPointerDown}
                    onPointerMove={handlePawPointerMove}
                    onPointerUp={handlePawPointerUp}
                    onPointerCancel={handlePawPointerUp}
                    className={`${styles.pawArm}${draggingPaw ? ` ${styles.pawArmDragging}` : ""}`}
                    style={{
                      height: `${cfg.pawHeight}%`,
                      left: `${frame.pawX.toFixed(2)}%`,
                      top: `${frame.pawY.toFixed(2)}%`,
                      opacity: frame.pawOpacity,
                      transformOrigin: "50% 50%",
                      transform: `translate(-50%, -50%) rotate(${frame.pawAngle.toFixed(
                        2
                      )}deg) scaleX(${(flipSign * frame.pawScale).toFixed(3)}) scaleY(${frame.pawScale.toFixed(
                        3
                      )})`,
                      filter: pawFilter || undefined,
                    }}
                  />

                  {/* Seam, Trajectory Path & Live Telemetry Overlay */}
                  {showGuides && (
                    <div className={styles.guideOverlay}>
                      <svg className={styles.pathSvg} viewBox="0 0 100 100" preserveAspectRatio="none">
                        <path
                          d={`M ${pathStartX} ${pathStartY} Q ${pathMidX} ${pathCtrlY} ${pathEndX} ${pathEndY}`}
                          fill="none"
                          stroke="#E6A93F"
                          strokeWidth="0.6"
                          strokeDasharray="2 1.8"
                          opacity="0.85"
                        />
                        <circle cx={pathStartX} cy={pathStartY} r="1.4" fill="#8FA38E" />
                        <circle cx={pathMidX} cy={pathMidY} r="1.4" fill="#E6A93F" />
                        <circle cx={pathEndX} cy={pathEndY} r="1.4" fill="#EDE4D6" />
                      </svg>

                      <div
                        className={styles.pawAnchor}
                        style={{
                          left: `${frame.pawX.toFixed(2)}%`,
                          top: `${frame.pawY.toFixed(2)}%`,
                        }}
                      />

                      <div className={styles.guideBadge}>
                        {slowPhase === "batting" || slowPhase === "scrubBat" ? (
                          <>
                            <span>
                              {slowPhase === "scrubBat" ? "SCRUB BAT" : "WAITING"} &middot;{" "}
                              <strong>BAT #{Math.max(1, batCount)}</strong>
                            </span>
                            <span>
                              CYCLE <strong>{Math.round(batU * 100)}%</strong>
                            </span>
                            <span>
                              OLD X <strong>{frame.oldX >= 0 ? "+" : ""}{frame.oldX.toFixed(1)}%</strong>
                            </span>
                            <span>
                              PAW X/Y <strong>{frame.pawX.toFixed(0)}% / {frame.pawY.toFixed(0)}%</strong>
                            </span>
                          </>
                        ) : slowPhase === "swiping" ? (
                          <span>
                            PAGE READY &middot; <strong>FULL SWIPE! ({Math.round(t * 100)}%)</strong>
                          </span>
                        ) : (
                          <>
                            <span>
                              OLD X <strong>+{frame.oldX.toFixed(0)}%</strong>
                            </span>
                            <span>
                              NEW X <strong>{frame.newX.toFixed(0)}%</strong>
                            </span>
                            <span>
                              PAW X/Y <strong>{frame.pawX.toFixed(0)}% / {frame.pawY.toFixed(0)}%</strong>
                            </span>
                            <span>
                              ANGLE <strong>{frame.pawAngle.toFixed(0)}&deg;</strong> &middot; SIZE{" "}
                              <strong>{cfg.pawHeight}%</strong>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* SCRUB & PLAYBACK DECK */}
              <div className={styles.scrubDeck}>
                <div className={styles.scrubTop}>
                  <div className={styles.playBtns}>
                    <button
                      type="button"
                      className={`${styles.ctlBtn} ${styles.ctlBtnPrimary}`}
                      onClick={() => runSwipe()}
                    >
                      {playing && slowPhase === "idle" ? "Replay" : "Play swipe"}
                    </button>
                    <button
                      type="button"
                      className={`${styles.ctlBtn}${slowPhase !== "idle" ? ` ${styles.ctlBtnOn}` : ""}`}
                      onClick={() => runSlowLoadDemo()}
                    >
                      {slowPhase === "batting"
                        ? `Batting #${batCount}...`
                        : slowPhase === "swiping"
                          ? "Page ready!"
                          : "Test slow load"}
                    </button>
                    {slowPhase === "batting" && simMode === "manual" && (
                      <button
                        type="button"
                        className={`${styles.ctlBtn} ${styles.ctlBtnPrimary}`}
                        onClick={triggerManualPageReady}
                      >
                        {manualReadyArmed ? "Swiping on next hit..." : "Page Ready -> Swipe!"}
                      </button>
                    )}
                    {playing && (
                      <button type="button" className={styles.ctlBtn} onClick={stopPlayback}>
                        Pause
                      </button>
                    )}
                    <button
                      type="button"
                      className={`${styles.ctlBtn}${loop ? ` ${styles.ctlBtnOn}` : ""}`}
                      onClick={() => setLoop((v) => !v)}
                    >
                      Loop: {loop ? "On" : "Off"}
                    </button>
                    <button
                      type="button"
                      className={`${styles.ctlBtn}${showGuides ? ` ${styles.ctlBtnOn}` : ""}`}
                      onClick={() => setShowGuides((v) => !v)}
                    >
                      Guides: {showGuides ? "On" : "Off"}
                    </button>
                  </div>

                  <div className={styles.playBtns}>
                    {([0.25, 0.5, 1] as const).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        className={`${styles.ctlBtn}${speed === sp ? ` ${styles.ctlBtnPrimary}` : ""}`}
                        onClick={() => setSpeed(sp)}
                      >
                        {sp}&times;
                      </button>
                    ))}
                  </div>
                </div>

                <div className={styles.scrubRow}>
                  <span className={styles.scrubLabel}>Scrub timeline</span>
                  <input
                    type="range"
                    min={0}
                    max={1000}
                    value={Math.round(t * 1000)}
                    className={styles.rangeInput}
                    aria-label="Scrub page transition timeline"
                    onChange={(e) => {
                      stopPlayback();
                      setT(Number(e.target.value) / 1000);
                    }}
                  />
                  <span className={styles.scrubReadout}>
                    {Math.round(t * 100)}% &middot; {Math.round(t * cfg.duration)}ms
                  </span>
                </div>

                {/* Quick Scrub Keyframe Jumps + Drag Hint */}
                <div className={styles.scrubQuickRow}>
                  <div className={styles.playBtns}>
                    {[
                      { label: "0% Start", val: 0 },
                      { label: "25%", val: 0.25 },
                      { label: "50% Mid", val: 0.5 },
                      { label: "75%", val: 0.75 },
                      { label: "100% End", val: 1 },
                    ].map((pt) => (
                      <button
                        key={pt.label}
                        type="button"
                        className={`${styles.chipBtn}${Math.abs(t - pt.val) < 0.03 ? ` ${styles.chipBtnActive}` : ""
                          }`}
                        onClick={() => {
                          stopPlayback();
                          setT(pt.val);
                        }}
                      >
                        {pt.label}
                      </button>
                    ))}
                  </div>
                  <span className={styles.dragHint}>
                    Drag paw directly on stage &middot; {dragZoneLabel}
                  </span>
                </div>
              </div>
            </div>

            {/* RIGHT: FULL LIVE CONTROL PANEL */}
            <aside className={styles.controlsCol} aria-label="Transition controls">
              <div className={styles.ctrlTabs} role="tablist">
                {(
                  [
                    { id: "paw", label: "Paw" },
                    { id: "old", label: "Old Page" },
                    { id: "new", label: "New Page" },
                    { id: "timing", label: "Timing" },
                    { id: "slow", label: "Slow Load" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={ctrlTab === tab.id}
                    className={`${styles.ctrlTab}${ctrlTab === tab.id ? ` ${styles.ctrlTabActive}` : ""}`}
                    onClick={() => setCtrlTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className={styles.ctrlBody}>
                {ctrlTab === "paw" && (
                  <>
                    <p className={styles.ctrlGroupTitle}>Paw Size &amp; 360&deg; Angle</p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-pawHeight">Paw size</label>
                        <output>{cfg.pawHeight}%</output>
                      </div>
                      <input
                        id="c-pawHeight"
                        type="range"
                        min={35}
                        max={180}
                        value={cfg.pawHeight}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pawHeight", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-pawAngle">Paw angle (0&deg; = vertical upright)</label>
                        <output>{cfg.pawAngle}&deg;</output>
                      </div>
                      <input
                        id="c-pawAngle"
                        type="range"
                        min={-180}
                        max={180}
                        value={cfg.pawAngle}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pawAngle", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-swingArc">Rotation swing across scrub</label>
                        <output>{cfg.swingArc > 0 ? `+${cfg.swingArc}` : cfg.swingArc}&deg;</output>
                      </div>
                      <input
                        id="c-swingArc"
                        type="range"
                        min={-90}
                        max={90}
                        value={cfg.swingArc}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("swingArc", Number(e.target.value))}
                      />
                    </div>

                    <p className={styles.ctrlGroupTitle} style={{ marginTop: 6 }}>
                      Paw Location Along Scrub (0% &rarr; 50% &rarr; 100%)
                    </p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-startX">Start location (0% scrub) — X / Y</label>
                        <output>
                          {cfg.pawStartX}% / {cfg.pawStartY}%
                        </output>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <input
                          id="c-startX"
                          aria-label="Paw start X"
                          type="range"
                          min={-90}
                          max={60}
                          value={cfg.pawStartX}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("pawStartX", Number(e.target.value))}
                        />
                        <input
                          aria-label="Paw start Y"
                          type="range"
                          min={-40}
                          max={150}
                          value={cfg.pawStartY}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("pawStartY", Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-midY">Mid-swipe height (50% scrub Y)</label>
                        <output>{cfg.pawMidY}%</output>
                      </div>
                      <input
                        id="c-midY"
                        type="range"
                        min={-20}
                        max={120}
                        value={cfg.pawMidY}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pawMidY", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-endX">End location (100% scrub) — X / Y</label>
                        <output>
                          {cfg.pawEndX}% / {cfg.pawEndY}%
                        </output>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <input
                          id="c-endX"
                          aria-label="Paw end X"
                          type="range"
                          min={40}
                          max={190}
                          value={cfg.pawEndX}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("pawEndX", Number(e.target.value))}
                        />
                        <input
                          aria-label="Paw end Y"
                          type="range"
                          min={-40}
                          max={150}
                          value={cfg.pawEndY}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("pawEndY", Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-pawContact">Seam X offset (lead / lag)</label>
                        <output>{cfg.pawContactOffset > 0 ? `+${cfg.pawContactOffset}` : cfg.pawContactOffset}%</output>
                      </div>
                      <input
                        id="c-pawContact"
                        type="range"
                        min={-60}
                        max={60}
                        value={cfg.pawContactOffset}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pawContactOffset", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-pawY">Seam Y offset (up / down)</label>
                        <output>{cfg.pawY > 0 ? `+${cfg.pawY}` : cfg.pawY}%</output>
                      </div>
                      <input
                        id="c-pawY"
                        type="range"
                        min={-60}
                        max={80}
                        value={cfg.pawY}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pawY", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-pawBlur">Motion blur</label>
                        <output>{cfg.pawBlur}px</output>
                      </div>
                      <input
                        id="c-pawBlur"
                        aria-label="Paw motion blur"
                        type="range"
                        min={0}
                        max={18}
                        value={cfg.pawBlur}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pawBlur", Number(e.target.value))}
                      />
                    </div>

                    <p className={styles.ctrlGroupTitle} style={{ marginTop: 10 }}>
                      Paw Shadow
                    </p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-shadow">Shadow opacity</label>
                        <output>{cfg.shadow}%</output>
                      </div>
                      <input
                        id="c-shadow"
                        type="range"
                        min={0}
                        max={100}
                        value={cfg.shadow}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("shadow", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-shadowX">Shadow X / Y offset</label>
                        <output>
                          {cfg.shadowX > 0 ? `+${cfg.shadowX}` : cfg.shadowX}px &middot;{" "}
                          {cfg.shadowY > 0 ? `+${cfg.shadowY}` : cfg.shadowY}px
                        </output>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                        <input
                          id="c-shadowX"
                          aria-label="Shadow X offset"
                          type="range"
                          min={-80}
                          max={80}
                          value={cfg.shadowX}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("shadowX", Number(e.target.value))}
                        />
                        <input
                          id="c-shadowY"
                          aria-label="Shadow Y offset"
                          type="range"
                          min={-80}
                          max={80}
                          value={cfg.shadowY}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("shadowY", Number(e.target.value))}
                        />
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-shadowBlur">Shadow blur (softness)</label>
                        <output>{cfg.shadowBlur}px</output>
                      </div>
                      <input
                        id="c-shadowBlur"
                        type="range"
                        min={0}
                        max={90}
                        value={cfg.shadowBlur}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("shadowBlur", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-shadowLayers">Shadow depth (layers)</label>
                        <output>
                          {cfg.shadowLayers === 1
                            ? "1 · Soft"
                            : cfg.shadowLayers === 2
                              ? "2 · Grounded"
                              : "3 · Heavy"}
                        </output>
                      </div>
                      <input
                        id="c-shadowLayers"
                        type="range"
                        min={1}
                        max={3}
                        step={1}
                        value={cfg.shadowLayers}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("shadowLayers", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-shadowColor">Shadow color</label>
                        <output>{(cfg.shadowColor || "#000000").toUpperCase()}</output>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          id="c-shadowColor"
                          type="color"
                          value={cfg.shadowColor || "#000000"}
                          onChange={(e) => patchCfg("shadowColor", e.target.value)}
                          style={{
                            width: 36,
                            height: 28,
                            padding: 0,
                            border: "1px solid var(--line)",
                            background: "transparent",
                            cursor: "pointer",
                          }}
                        />
                        {[
                          { hex: "#000000", label: "Black" },
                          { hex: "#111312", label: "Charcoal" },
                          { hex: "#2A1D0E", label: "Umber" },
                          { hex: "#B8924A", label: "Gold" },
                        ].map((sw) => (
                          <button
                            key={sw.hex}
                            type="button"
                            onClick={() => patchCfg("shadowColor", sw.hex)}
                            title={`${sw.label} (${sw.hex})`}
                            style={{
                              width: 24,
                              height: 24,
                              background: sw.hex,
                              border:
                                (cfg.shadowColor || "#000000").toLowerCase() === sw.hex.toLowerCase()
                                  ? "2px solid #EDE4D6"
                                  : "1px solid rgba(237,228,214,0.28)",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <label className={styles.checkRow}>
                      <span>Flip paw horizontally</span>
                      <input
                        type="checkbox"
                        checked={cfg.flipX}
                        onChange={(e) => patchCfg("flipX", e.target.checked)}
                      />
                    </label>

                    <label className={styles.checkRow}>
                      <span>Fade paw at very start &amp; end during play</span>
                      <input
                        type="checkbox"
                        checked={cfg.pawFadeEdges}
                        onChange={(e) => patchCfg("pawFadeEdges", e.target.checked)}
                      />
                    </label>
                  </>
                )}

                {ctrlTab === "old" && (
                  <>
                    <p className={styles.ctrlGroupTitle}>Old Page (Leaving Right)</p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldMoveX">Move X distance (right)</label>
                        <output>+{cfg.oldMoveX}%</output>
                      </div>
                      <input
                        id="c-oldMoveX"
                        type="range"
                        min={0}
                        max={150}
                        value={cfg.oldMoveX}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldMoveX", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldMoveY">Move Y offset (up / down)</label>
                        <output>{cfg.oldMoveY > 0 ? `+${cfg.oldMoveY}` : cfg.oldMoveY}%</output>
                      </div>
                      <input
                        id="c-oldMoveY"
                        type="range"
                        min={-60}
                        max={60}
                        value={cfg.oldMoveY}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldMoveY", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldDelay">Push delay</label>
                        <output>{cfg.oldDelay}%</output>
                      </div>
                      <input
                        id="c-oldDelay"
                        type="range"
                        min={0}
                        max={35}
                        value={cfg.oldDelay}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldDelay", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldScale">Exit scale</label>
                        <output>{cfg.oldScaleTo.toFixed(2)}&times;</output>
                      </div>
                      <input
                        id="c-oldScale"
                        type="range"
                        min={65}
                        max={115}
                        value={Math.round(cfg.oldScaleTo * 100)}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldScaleTo", Number(e.target.value) / 100)}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldTilt">Page rotation as it leaves</label>
                        <output>{cfg.oldTilt > 0 ? `+${cfg.oldTilt}` : cfg.oldTilt}&deg;</output>
                      </div>
                      <input
                        id="c-oldTilt"
                        type="range"
                        min={-45}
                        max={45}
                        value={cfg.oldTilt}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldTilt", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldSkew">Motion skew</label>
                        <output>{cfg.oldSkew > 0 ? `+${cfg.oldSkew}` : cfg.oldSkew}&deg;</output>
                      </div>
                      <input
                        id="c-oldSkew"
                        type="range"
                        min={-20}
                        max={20}
                        value={cfg.oldSkew}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldSkew", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldFade">Fade / dim out</label>
                        <output>{cfg.oldFade}%</output>
                      </div>
                      <input
                        id="c-oldFade"
                        type="range"
                        min={0}
                        max={100}
                        value={cfg.oldFade}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldFade", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-oldBlur">Exit blur</label>
                        <output>{cfg.oldBlur}px</output>
                      </div>
                      <input
                        id="c-oldBlur"
                        type="range"
                        min={0}
                        max={16}
                        value={cfg.oldBlur}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("oldBlur", Number(e.target.value))}
                      />
                    </div>
                  </>
                )}

                {ctrlTab === "new" && (
                  <>
                    <p className={styles.ctrlGroupTitle}>New Page (Coming In From Left)</p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newStartX">Start X distance (left)</label>
                        <output>{cfg.newStartX}%</output>
                      </div>
                      <input
                        id="c-newStartX"
                        type="range"
                        min={-150}
                        max={0}
                        value={cfg.newStartX}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newStartX", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newStartY">Start Y offset (up / down)</label>
                        <output>{cfg.newStartY > 0 ? `+${cfg.newStartY}` : cfg.newStartY}%</output>
                      </div>
                      <input
                        id="c-newStartY"
                        type="range"
                        min={-60}
                        max={60}
                        value={cfg.newStartY}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newStartY", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newDelay">Slide-in delay</label>
                        <output>{cfg.newDelay}%</output>
                      </div>
                      <input
                        id="c-newDelay"
                        type="range"
                        min={0}
                        max={35}
                        value={cfg.newDelay}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newDelay", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newScale">Entry scale</label>
                        <output>{cfg.newScaleFrom.toFixed(2)}&times;</output>
                      </div>
                      <input
                        id="c-newScale"
                        type="range"
                        min={65}
                        max={115}
                        value={Math.round(cfg.newScaleFrom * 100)}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newScaleFrom", Number(e.target.value) / 100)}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newTilt">Page rotation as it comes in</label>
                        <output>{cfg.newTilt > 0 ? `+${cfg.newTilt}` : cfg.newTilt}&deg;</output>
                      </div>
                      <input
                        id="c-newTilt"
                        type="range"
                        min={-45}
                        max={45}
                        value={cfg.newTilt}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newTilt", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newSkew">Motion skew</label>
                        <output>{cfg.newSkew > 0 ? `+${cfg.newSkew}` : cfg.newSkew}&deg;</output>
                      </div>
                      <input
                        id="c-newSkew"
                        type="range"
                        min={-20}
                        max={20}
                        value={cfg.newSkew}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newSkew", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newFade">Fade / dim in</label>
                        <output>{cfg.newFade}%</output>
                      </div>
                      <input
                        id="c-newFade"
                        type="range"
                        min={0}
                        max={100}
                        value={cfg.newFade}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newFade", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-newBlur">Entry blur</label>
                        <output>{cfg.newBlur}px</output>
                      </div>
                      <input
                        id="c-newBlur"
                        type="range"
                        min={0}
                        max={16}
                        value={cfg.newBlur}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("newBlur", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Motion curve</label>
                        <output>{cfg.easing}</output>
                      </div>
                      <div className={styles.chipRow}>
                        {(["expo", "whip", "back", "smooth", "linear"] as PushEasing[]).map((ease) => (
                          <button
                            key={ease}
                            type="button"
                            className={`${styles.chipBtn}${cfg.easing === ease ? ` ${styles.chipBtnActive}` : ""}`}
                            onClick={() => patchCfg("easing", ease)}
                          >
                            {ease}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Leading seam edge</label>
                        <output>{cfg.seamStyle}</output>
                      </div>
                      <div className={styles.chipRow}>
                        {(["none", "shadow", "gold", "glow"] as SeamStyle[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            className={`${styles.chipBtn}${cfg.seamStyle === st ? ` ${styles.chipBtnActive}` : ""}`}
                            onClick={() => patchCfg("seamStyle", st)}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    {cfg.seamStyle !== "none" && (
                      <div className={styles.sliderRow}>
                        <div className={styles.sliderHead}>
                          <label htmlFor="c-seamW">Seam edge width</label>
                          <output>{cfg.seamWidth}px</output>
                        </div>
                        <input
                          id="c-seamW"
                          type="range"
                          min={1}
                          max={16}
                          value={Math.max(1, cfg.seamWidth)}
                          className={styles.rangeInput}
                          onChange={(e) => patchCfg("seamWidth", Number(e.target.value))}
                        />
                      </div>
                    )}
                  </>
                )}

                {ctrlTab === "timing" && (
                  <>
                    <p className={styles.ctrlGroupTitle}>Timing &amp; Live Site</p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-dur">Total duration</label>
                        <output>{cfg.duration}ms</output>
                      </div>
                      <input
                        id="c-dur"
                        type="range"
                        min={350}
                        max={2200}
                        step={10}
                        value={cfg.duration}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("duration", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-pullback">Anticipation pull-back</label>
                        <output>{cfg.pullback}%</output>
                      </div>
                      <input
                        id="c-pullback"
                        type="range"
                        min={0}
                        max={18}
                        value={cfg.pullback}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("pullback", Number(e.target.value))}
                      />
                    </div>

                    <label className={styles.checkRow}>
                      <span>Enable paw transition on live site</span>
                      <input
                        type="checkbox"
                        checked={siteEnabled}
                        onChange={(e) => setSiteEnabled(e.target.checked)}
                      />
                    </label>

                    <div
                      style={{
                        border: "1px solid var(--line)",
                        background: "var(--bg)",
                        padding: "12px 14px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                      }}
                    >
                      <div className={styles.sliderHead}>
                        <label>Slow-Load Paw Batting</label>
                        <output>{cfg.slowLoadEnabled !== false ? "ON" : "OFF"}</output>
                      </div>
                      <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--on-bg-soft)", lineHeight: 1.45 }}>
                        Controls for when a page is taking a moment to load — timed/manual holds,
                        bat reach, page nudge, bounce, and live-site test delay.
                      </p>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        <button
                          type="button"
                          className={`${styles.ctlBtn} ${styles.ctlBtnPrimary}`}
                          onClick={() => setCtrlTab("slow")}
                        >
                          Open Slow Load Tab
                        </button>
                        <button
                          type="button"
                          className={styles.ctlBtn}
                          onClick={() => runSlowLoadDemo()}
                        >
                          Test Slow Load
                        </button>
                      </div>
                    </div>
                  </>
                )}

                {ctrlTab === "slow" && (
                  <>
                    <p className={styles.ctrlGroupTitle}>Slow-Load Simulator</p>
                    <p style={{ fontSize: "0.78rem", color: "var(--on-bg-soft)", margin: "0 0 10px", lineHeight: 1.45 }}>
                      Tune every detail of how the paw bats at a slow-loading page, test timed/manual
                      holds live, or scrub frame-by-frame through a single bat.
                    </p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Test simulator mode</label>
                        <output>
                          {simMode === "timed"
                            ? `${(simLoadMs / 1000).toFixed(1)}s wait`
                            : simMode === "bats"
                              ? `${simTargetBats} ${simTargetBats === 1 ? "bat" : "bats"}`
                              : "Manual hold"}
                        </output>
                      </div>
                      <div className={styles.chipRow}>
                        {(
                          [
                            { id: "timed", label: "Timed wait" },
                            { id: "bats", label: "Exact bats" },
                            { id: "manual", label: "Hold until ready" },
                          ] as const
                        ).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            className={`${styles.chipBtn}${simMode === m.id ? ` ${styles.chipBtnActive}` : ""}`}
                            onClick={() => setSimMode(m.id)}
                          >
                            {m.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Test direction</label>
                        <output>{simReverse ? "Right -> Left" : "Left -> Right"}</output>
                      </div>
                      <div className={styles.chipRow}>
                        <button
                          type="button"
                          className={`${styles.chipBtn}${!simReverse ? ` ${styles.chipBtnActive}` : ""}`}
                          onClick={() => setSimReverse(false)}
                        >
                          Left &rarr; Right
                        </button>
                        <button
                          type="button"
                          className={`${styles.chipBtn}${simReverse ? ` ${styles.chipBtnActive}` : ""}`}
                          onClick={() => setSimReverse(true)}
                        >
                          Right &rarr; Left
                        </button>
                      </div>
                    </div>

                    {simMode === "timed" && (
                      <div className={styles.sliderRow}>
                        <div className={styles.sliderHead}>
                          <label htmlFor="c-simLoad">Simulated load duration</label>
                          <output>{(simLoadMs / 1000).toFixed(2)}s</output>
                        </div>
                        <input
                          id="c-simLoad"
                          type="range"
                          min={400}
                          max={6000}
                          step={100}
                          value={simLoadMs}
                          className={styles.rangeInput}
                          onChange={(e) => setSimLoadMs(Number(e.target.value))}
                        />
                      </div>
                    )}

                    {simMode === "bats" && (
                      <div className={styles.sliderRow}>
                        <div className={styles.sliderHead}>
                          <label htmlFor="c-simBats">Bats before page is ready</label>
                          <output>
                            {simTargetBats} {simTargetBats === 1 ? "bat" : "bats"}
                          </output>
                        </div>
                        <input
                          id="c-simBats"
                          type="range"
                          min={1}
                          max={6}
                          step={1}
                          value={simTargetBats}
                          className={styles.rangeInput}
                          onChange={(e) => setSimTargetBats(Number(e.target.value))}
                        />
                      </div>
                    )}

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 10 }}>
                      <button
                        type="button"
                        className={`${styles.ctlBtn} ${styles.ctlBtnPrimary}`}
                        onClick={() => runSlowLoadDemo()}
                      >
                        {slowPhase === "batting"
                          ? `Restart (${simMode === "manual" ? "Hold" : "Test"})`
                          : simMode === "manual"
                            ? "Start Infinite Batting"
                            : simMode === "bats"
                              ? `Test ${simTargetBats} ${simTargetBats === 1 ? "Bat" : "Bats"}`
                              : `Test ${(simLoadMs / 1000).toFixed(1)}s Wait`}
                      </button>
                      {slowPhase === "batting" && simMode === "manual" ? (
                        <button
                          type="button"
                          className={`${styles.ctlBtn} ${styles.ctlBtnOn}`}
                          onClick={triggerManualPageReady}
                        >
                          {manualReadyArmed ? "Finishing bat..." : "Page Ready -> Swipe"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          className={styles.ctlBtn}
                          onClick={() => {
                            if (playing) {
                              stopPlayback();
                            } else {
                              runSlowLoadDemo("manual");
                            }
                          }}
                        >
                          {playing ? "Stop" : "Hold & Tune Live"}
                        </button>
                      )}
                    </div>

                    {/* Single Bat Frame Scrubber */}
                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-scrubBat">Scrub single bat cycle</label>
                        <output>
                          {Math.round(batU * 100)}% &middot; Bat #{Math.max(1, batCount)}
                        </output>
                      </div>
                      <input
                        id="c-scrubBat"
                        type="range"
                        min={0}
                        max={1000}
                        value={Math.round(batU * 1000)}
                        className={styles.rangeInput}
                        onChange={(e) => {
                          if (rafRef.current) cancelAnimationFrame(rafRef.current);
                          rafRef.current = null;
                          setPlaying(false);
                          setSlowPhase("scrubBat");
                          if (batCount < 1) setBatCount(1);
                          setBatU(Number(e.target.value) / 1000);
                        }}
                      />
                      <div className={styles.chipRow} style={{ marginTop: 4 }}>
                        {[
                          { label: "0% Start", u: 0 },
                          { label: "Contact", u: (cfg.slowLoadContactAt ?? 14) / 100 },
                          { label: "Peak Hit", u: (cfg.slowLoadLungeRatio ?? 36) / 100 },
                          { label: "Recoil", u: 0.65 },
                          { label: "100%", u: 1 },
                        ].map((k) => (
                          <button
                            key={k.label}
                            type="button"
                            className={`${styles.chipBtn}${slowPhase === "scrubBat" && Math.abs(batU - k.u) < 0.03
                                ? ` ${styles.chipBtnActive}`
                                : ""
                              }`}
                            onClick={() => {
                              if (rafRef.current) cancelAnimationFrame(rafRef.current);
                              rafRef.current = null;
                              setPlaying(false);
                              setSlowPhase("scrubBat");
                              if (batCount < 1) setBatCount(1);
                              setBatU(k.u);
                            }}
                          >
                            {k.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Preview bat attempt # (escalation)</label>
                        <output>Attempt #{Math.max(1, batCount)}</output>
                      </div>
                      <div className={styles.chipRow}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button
                            key={n}
                            type="button"
                            className={`${styles.chipBtn}${Math.max(1, batCount) === n ? ` ${styles.chipBtnActive}` : ""
                              }`}
                            onClick={() => {
                              setBatCount(n);
                              if (slowPhase === "idle") {
                                setSlowPhase("scrubBat");
                                setBatU((cfg.slowLoadLungeRatio ?? 36) / 100);
                              }
                            }}
                          >
                            #{n}
                          </button>
                        ))}
                      </div>
                    </div>

                    <p className={styles.ctrlGroupTitle} style={{ marginTop: 14 }}>
                      Quick Presets
                    </p>
                    <div className={styles.chipRow} style={{ marginBottom: 12 }}>
                      {SLOW_LOAD_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          title={preset.desc}
                          className={styles.chipBtn}
                          onClick={() => {
                            setCfg((prev) => {
                              const next = { ...prev, ...preset.patch };
                              cfgRef.current = next;
                              return next;
                            });
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <p className={styles.ctrlGroupTitle}>Trigger &amp; Timing</p>

                    <label className={styles.checkRow}>
                      <span>Enable slow-load paw batting</span>
                      <input
                        type="checkbox"
                        checked={cfg.slowLoadEnabled !== false}
                        onChange={(e) => patchCfg("slowLoadEnabled", e.target.checked)}
                      />
                    </label>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Motion style</label>
                        <output>
                          {(cfg.slowLoadStyle ?? "swipeLoop") === "swipeLoop"
                            ? "Repeated Swipes"
                            : cfg.slowLoadStyle === "fluidPush"
                              ? "Rhythmic Push"
                              : "Edge Hold"}
                        </output>
                      </div>
                      <div className={styles.chipRow}>
                        {(
                          [
                            { val: "swipeLoop", label: "Repeated Swipes" },
                            { val: "fluidPush", label: "Rhythmic Push" },
                            { val: "hold", label: "Edge Hold" },
                          ] as { val: SlowLoadStyle; label: string }[]
                        ).map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            className={`${styles.chipBtn}${(cfg.slowLoadStyle ?? "swipeLoop") === opt.val ? ` ${styles.chipBtnActive}` : ""}`}
                            onClick={() => patchCfg("slowLoadStyle", opt.val)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label>Bats per slow load</label>
                        <output>
                          {(cfg.slowLoadMaxBats ?? 0) === 0
                            ? "Loop until ready"
                            : (cfg.slowLoadMaxBats ?? 0) === 1
                              ? "Once (1 bat)"
                              : `${cfg.slowLoadMaxBats} bats`}
                        </output>
                      </div>
                      <div className={styles.chipRow}>
                        {[
                          { val: 0, label: "Loop ∞" },
                          { val: 1, label: "Once (1)" },
                          { val: 2, label: "2×" },
                          { val: 3, label: "3×" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            type="button"
                            className={`${styles.chipBtn}${(cfg.slowLoadMaxBats ?? 0) === opt.val ? ` ${styles.chipBtnActive}` : ""
                              }`}
                            onClick={() => patchCfg("slowLoadMaxBats", opt.val)}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowDelay">Wait before batting starts</label>
                        <output>{cfg.slowLoadDelayMs ?? 180}ms</output>
                      </div>
                      <input
                        id="c-slowDelay"
                        type="range"
                        min={0}
                        max={800}
                        step={20}
                        value={cfg.slowLoadDelayMs ?? 180}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadDelayMs", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowBat">Max bat pace (auto-adapts to load)</label>
                        <output>Auto &middot; {cfg.slowLoadBatMs ?? 560}ms</output>
                      </div>
                      <input
                        id="c-slowBat"
                        type="range"
                        min={240}
                        max={1400}
                        step={20}
                        value={cfg.slowLoadBatMs ?? 560}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadBatMs", Number(e.target.value))}
                      />
                      <p style={{ fontSize: "0.73rem", color: "var(--on-bg-soft)", margin: "4px 0 0", lineHeight: 1.4 }}>
                        Driven by real load time: the instant the page is ready, the bat snaps
                        cleanly to finish (&le;120ms) and swipes immediately — never slows down a
                        loaded page.
                      </p>
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowPause">Pause between bats</label>
                        <output>{cfg.slowLoadPauseMs ?? 0}ms</output>
                      </div>
                      <input
                        id="c-slowPause"
                        type="range"
                        min={0}
                        max={600}
                        step={20}
                        value={cfg.slowLoadPauseMs ?? 0}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadPauseMs", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowLunge">Forward lunge speed split</label>
                        <output>{cfg.slowLoadLungeRatio ?? 36}%</output>
                      </div>
                      <input
                        id="c-slowLunge"
                        type="range"
                        min={16}
                        max={60}
                        value={cfg.slowLoadLungeRatio ?? 36}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadLungeRatio", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowRecoil">Hover recoil between hits</label>
                        <output>{cfg.slowLoadRecoilRatio ?? 22}%</output>
                      </div>
                      <input
                        id="c-slowRecoil"
                        type="range"
                        min={0}
                        max={70}
                        value={cfg.slowLoadRecoilRatio ?? 22}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadRecoilRatio", Number(e.target.value))}
                      />
                    </div>

                    <p className={styles.ctrlGroupTitle} style={{ marginTop: 14 }}>
                      Paw Batting Motion
                    </p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowStartX">Bat start X (off-screen)</label>
                        <output>{cfg.slowLoadStartX ?? cfg.pawStartX}%</output>
                      </div>
                      <input
                        id="c-slowStartX"
                        type="range"
                        min={-60}
                        max={20}
                        value={cfg.slowLoadStartX ?? cfg.pawStartX}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadStartX", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowPeek">Bat peak reach X</label>
                        <output>{cfg.slowLoadPeekVw ?? 16}%</output>
                      </div>
                      <input
                        id="c-slowPeek"
                        type="range"
                        min={-10}
                        max={65}
                        value={cfg.slowLoadPeekVw ?? 16}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadPeekVw", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowYOff">Bat vertical height offset</label>
                        <output>
                          {(cfg.slowLoadYOffset ?? 0) > 0 ? "+" : ""}
                          {cfg.slowLoadYOffset ?? 0}%
                        </output>
                      </div>
                      <input
                        id="c-slowYOff"
                        type="range"
                        min={-35}
                        max={35}
                        value={cfg.slowLoadYOffset ?? 0}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadYOffset", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowArcY">Bat lift arc Y</label>
                        <output>{cfg.slowLoadArcY ?? 7}%</output>
                      </div>
                      <input
                        id="c-slowArcY"
                        type="range"
                        min={-20}
                        max={25}
                        value={cfg.slowLoadArcY ?? 7}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadArcY", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowAngle">Wrist flick angle on hit</label>
                        <output>
                          {(cfg.slowLoadAngleBoost ?? 15) > 0 ? "+" : ""}
                          {cfg.slowLoadAngleBoost ?? 15}&deg;
                        </output>
                      </div>
                      <input
                        id="c-slowAngle"
                        type="range"
                        min={-35}
                        max={45}
                        value={cfg.slowLoadAngleBoost ?? 15}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadAngleBoost", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowWindup">Recoil cock-back angle</label>
                        <output>
                          {(cfg.slowLoadWindupAngle ?? -6) > 0 ? "+" : ""}
                          {cfg.slowLoadWindupAngle ?? -6}&deg;
                        </output>
                      </div>
                      <input
                        id="c-slowWindup"
                        type="range"
                        min={-30}
                        max={20}
                        value={cfg.slowLoadWindupAngle ?? -6}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadWindupAngle", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowScale">Impact scale punch</label>
                        <output>+{cfg.slowLoadScaleBoost ?? 4}%</output>
                      </div>
                      <input
                        id="c-slowScale"
                        type="range"
                        min={0}
                        max={20}
                        value={cfg.slowLoadScaleBoost ?? 4}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadScaleBoost", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowPawBlur">Bat motion blur</label>
                        <output>{(cfg.slowLoadPawBlur ?? 2).toFixed(1)}px</output>
                      </div>
                      <input
                        id="c-slowPawBlur"
                        type="range"
                        min={0}
                        max={10}
                        step={0.5}
                        value={cfg.slowLoadPawBlur ?? 2}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadPawBlur", Number(e.target.value))}
                      />
                    </div>

                    <p className={styles.ctrlGroupTitle} style={{ marginTop: 14 }}>
                      Stubborn Page Reaction
                    </p>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowContact">Contact moment</label>
                        <output>{cfg.slowLoadContactAt ?? 14}%</output>
                      </div>
                      <input
                        id="c-slowContact"
                        type="range"
                        min={5}
                        max={45}
                        value={cfg.slowLoadContactAt ?? 14}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadContactAt", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowNudge">Horizontal page nudge</label>
                        <output>{(cfg.slowLoadNudgeVw ?? 4.5).toFixed(1)}%</output>
                      </div>
                      <input
                        id="c-slowNudge"
                        type="range"
                        min={0}
                        max={24}
                        step={0.5}
                        value={cfg.slowLoadNudgeVw ?? 4.5}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadNudgeVw", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowNudgeY">Vertical page bump</label>
                        <output>
                          {(cfg.slowLoadNudgeY ?? 0) > 0 ? "+" : ""}
                          {(cfg.slowLoadNudgeY ?? 0).toFixed(1)}%
                        </output>
                      </div>
                      <input
                        id="c-slowNudgeY"
                        type="range"
                        min={-10}
                        max={10}
                        step={0.5}
                        value={cfg.slowLoadNudgeY ?? 0}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadNudgeY", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowTilt">Page rock / tilt on hit</label>
                        <output>{(cfg.slowLoadTiltDeg ?? 1.3).toFixed(1)}&deg;</output>
                      </div>
                      <input
                        id="c-slowTilt"
                        type="range"
                        min={0}
                        max={8}
                        step={0.1}
                        value={cfg.slowLoadTiltDeg ?? 1.3}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadTiltDeg", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowBounce">Spring-back bounce</label>
                        <output>{cfg.slowLoadBounce ?? 14}%</output>
                      </div>
                      <input
                        id="c-slowBounce"
                        type="range"
                        min={0}
                        max={45}
                        value={cfg.slowLoadBounce ?? 14}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadBounce", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowPageBlur">Page hit blur</label>
                        <output>{(cfg.slowLoadPageBlur ?? 0).toFixed(1)}px</output>
                      </div>
                      <input
                        id="c-slowPageBlur"
                        type="range"
                        min={0}
                        max={6}
                        step={0.5}
                        value={cfg.slowLoadPageBlur ?? 0}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadPageBlur", Number(e.target.value))}
                      />
                    </div>

                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-slowEsc">Impatience escalation / bat</label>
                        <output>+{cfg.slowLoadEscalation ?? 8}%</output>
                      </div>
                      <input
                        id="c-slowEsc"
                        type="range"
                        min={0}
                        max={25}
                        value={cfg.slowLoadEscalation ?? 8}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadEscalation", Number(e.target.value))}
                      />
                    </div>

                    <p className={styles.ctrlGroupTitle} style={{ marginTop: 14 }}>
                      Live Site Test Override
                    </p>
                    <div className={styles.sliderRow}>
                      <div className={styles.sliderHead}>
                        <label htmlFor="c-forceDelay">Force slow load on real pages</label>
                        <output>
                          {(cfg.slowLoadForceDelayMs ?? 0) === 0
                            ? "OFF (0ms)"
                            : `${((cfg.slowLoadForceDelayMs ?? 0) / 1000).toFixed(1)}s`}
                        </output>
                      </div>
                      <input
                        id="c-forceDelay"
                        type="range"
                        min={0}
                        max={5000}
                        step={250}
                        value={cfg.slowLoadForceDelayMs ?? 0}
                        className={styles.rangeInput}
                        onChange={(e) => patchCfg("slowLoadForceDelayMs", Number(e.target.value))}
                      />
                      <p style={{ fontSize: "0.74rem", color: "var(--on-bg-soft)", margin: "4px 0 0", lineHeight: 1.4 }}>
                        Set &gt; 0s and click Save to force slow-load batting when clicking real nav
                        links on localhost. Set back to 0ms when done testing.
                      </p>
                    </div>
                  </>
                )}

                {ctrlTab === "timing" && (
                  <>

                    <div>
                      <p className={styles.ctrlGroupTitle} style={{ marginBottom: 8 }}>
                        Test live route transition
                      </p>
                      <div className={styles.routeStrip}>
                        <PawLink href="/" className={styles.routeLink}>
                          Home
                        </PawLink>
                        <PawLink href="/order" className={styles.routeLink}>
                          Order
                        </PawLink>
                        <PawLink href="/account" className={styles.routeLink}>
                          Profile
                        </PawLink>
                        <PawLink href="/clinics" className={styles.routeLink}>
                          Clinics
                        </PawLink>
                        <PawLink href="/faq" className={styles.routeLink}>
                          FAQ
                        </PawLink>
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className={styles.ctrlFoot}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: "100%", border: 0 }}
                  onClick={handleSaveToSite}
                >
                  {savedNotice ? "Saved & applied to live site ✓" : "Save & apply to live site"}
                </button>
                <div className={styles.ctrlFootRow}>
                  <button type="button" className={styles.ctlBtn} onClick={handleCopyJson}>
                    {copiedNotice ? "Copied JSON ✓" : "Copy config JSON"}
                  </button>
                  <button
                    type="button"
                    className={styles.ctlBtn}
                    onClick={() => applyExample(exampleId, true)}
                  >
                    Reset example
                  </button>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
