export type TransitionMode = "gooey" | "paw";
export type GooeyDirection = "bottomUp" | "topDown" | "leftRight" | "rightLeft" | "radial";
export type PushEasing = "whip" | "expo" | "back" | "smooth" | "linear";
export type SeamStyle = "none" | "gold" | "shadow" | "glow";
export type SlowLoadStyle = "swipeLoop" | "fluidPush" | "hold";

export interface PawTransitionConfig {
  mode: TransitionMode;
  duration: number;
  swapPoint: number;
  loopDelay: number;

  // Compatibility fields
  gooVariant: number;
  gooBlur: number;
  gooDirection: GooeyDirection;
  gooColor: string;
  gooEchoColor: string;
  gooTwoTone: boolean;
  gooEchoDelay: number;
  gooViscosity: number;
  gooWaveAmp: number;
  gooWaveFreq: number;
  gooDroplets: number;
  gooHold: number;
  gooEasing: "liquid" | "expo" | "smooth" | "bouncy";

  // Cat Paw Swipe & Push parameters
  direction: "ltr" | "rtl" | "auto";
  reveal: "whipSlide" | "pawWipe" | "push" | "crossfade";
  easing: PushEasing;
  reachRatio: number;
  pauseRatio: number;

  // Paw size, full 360° angle & 3-point scrub path (Start -> Mid -> End)
  pawHeight: number; // 35..180 (% of stage/viewport height)
  pawAngle: number; // -180..180 deg base rotation (0 = vertical upright paw)
  swingArc: number; // -90..90 deg rotation delta across the swipe
  pawStartX: number; // -50..100 (% X at t=0)
  pawStartY: number; // -20..120 (% Y at t=0)
  pawMidY: number; // -20..120 (% Y apex at t=0.5)
  pawEndX: number; // 20..160 (% X at t=1)
  pawEndY: number; // -20..120 (% Y at t=1)
  pawY: number;
  pawContactOffset: number; // -40..40 (% X offset from path/seam)
  pawFadeEdges: boolean;
  pullback: number; // 0..18 (% anticipatory wind-up)
  startX: number;
  travelX: number;
  reachY: number;
  exitDrop: number;
  windup: number;
  pivotY: number;
  scaleBoost: number;
  flipX: boolean;
  pawBlur: number;
  shadow: number;
  shadowX: number; // -80..80 px horizontal offset
  shadowY: number; // -80..80 px vertical offset
  shadowBlur: number; // 0..90 px blur radius
  shadowLayers: number; // 1..3 layered shadow depth
  shadowColor: string; // hex color for drop-shadow

  // Old Page (moving right / leaving) controls
  oldMoveX: number; // 0..150 (% move right)
  oldMoveY: number; // -60..60 (% move up/down)
  oldDelay: number; // 0..35 (% timeline delay)
  oldScaleTo: number; // 0.65..1.15
  oldTilt: number; // -45..45 deg rotation as it leaves
  oldSkew: number; // -20..20 deg
  oldFade: number; // 0..100 (% opacity reduction)
  oldBlur: number; // 0..16 px

  // New Page (pre-loaded, sliding in from left) controls
  newStartX: number; // -150..0 (% start X off-left)
  newStartY: number; // -60..60 (% start Y up/down)
  newDelay: number; // 0..35 (% timeline delay)
  newScaleFrom: number; // 0.65..1.15
  newTilt: number; // -45..45 deg rotation as it comes in
  newSkew: number; // -20..20 deg
  newFade: number; // 0..100 (% starting transparency fading in)
  newBlur: number; // 0..16 px
  seamStyle: SeamStyle;
  seamWidth: number; // 0..16 px

  // Legacy/extra FX
  pageBlur: number;
  dim: number;
  veilColor: string;
  shake: number;
  streaks: boolean;
  streakOpacity: number;

  // Slow-load playful paw-batting while waiting for a route to load
  slowLoadEnabled: boolean;
  slowLoadStyle: SlowLoadStyle; // "swipeLoop" = repeated full swipes (default), "fluidPush" = rhythmic push, "hold" = edge peek hold
  slowLoadMaxBats: number; // 0 = loop until ready (default), 1..6 = cap
  slowLoadDelayMs: number;
  slowLoadBatMs: number;
  slowLoadPauseMs: number;
  slowLoadLungeRatio: number; // 15..60 (% of cycle spent lunging forward)
  slowLoadRecoilRatio: number; // 0..70 (% of reach kept between bats before reset)
  slowLoadStartX: number; // -60..20 (% X starting edge for bat)
  slowLoadPeekVw: number; // -10..65 (% X peak bat reach)
  slowLoadYOffset: number; // -35..35 (% Y vertical offset from swipe start Y)
  slowLoadArcY: number; // -20..25 (% Y lift arc during bat)
  slowLoadAngleBoost: number; // -35..45 deg forward wrist flick on hit
  slowLoadWindupAngle: number; // -30..20 deg recoil cock-back angle
  slowLoadScaleBoost: number; // 0..20 (% scale punch on impact)
  slowLoadPawBlur: number; // 0..10 px motion blur during bat
  slowLoadContactAt: number; // 5..45 (% of cycle when paw hits the page)
  slowLoadNudgeVw: number; // 0..24 (% X stubborn page nudge)
  slowLoadNudgeY: number; // -10..10 (% Y stubborn page bump)
  slowLoadTiltDeg: number; // 0..8 deg stubborn page tilt on hit
  slowLoadBounce: number; // 0..45 (% spring-back overshoot)
  slowLoadPageBlur: number; // 0..6 px subtle page blur on hit
  slowLoadEscalation: number; // 0..25 (% extra reach/nudge per additional bat)
  slowLoadForceDelayMs: number; // 0..5000 ms artificial live-site test delay (0 = off)
}

export const PAW_CONFIG_STORAGE_KEY = "lp_paw_transition_cfg_v16";
export const PAW_CONFIG_EVENT = "lp-paw-config-updated";

export const DEFAULT_PAW_CONFIG: PawTransitionConfig = {
  mode: "paw",
  duration: 860,
  swapPoint: 50,
  loopDelay: 650,

  gooVariant: 0,
  gooBlur: 20,
  gooDirection: "bottomUp",
  gooColor: "#1F2321",
  gooEchoColor: "#B8924A",
  gooTwoTone: true,
  gooEchoDelay: 10,
  gooViscosity: 64,
  gooWaveAmp: 58,
  gooWaveFreq: 3,
  gooDroplets: 10,
  gooHold: 8,
  gooEasing: "liquid",

  direction: "ltr",
  reveal: "push",
  easing: "expo",
  reachRatio: 12,
  pauseRatio: 0,

  // Vertical upright paw enters completely from off-screen (-32vw -> +132vw)
  pawHeight: 96,
  pawAngle: -10,
  swingArc: 24,
  pawStartX: -32,
  pawStartY: 78,
  pawMidY: 65,
  pawEndX: 132,
  pawEndY: 78,
  pawY: 28,
  pawContactOffset: 24,
  pawFadeEdges: false,
  pullback: 0,
  startX: 22,
  travelX: 82,
  reachY: 8,
  exitDrop: 24,
  windup: 8,
  pivotY: 50,
  scaleBoost: 4,
  flipX: false,
  pawBlur: 3,
  shadow: 60,
  shadowX: 3,
  shadowY: 20,
  shadowBlur: 24,
  shadowLayers: 1,
  shadowColor: "#000000",

  oldMoveX: 99,
  oldMoveY: 5,
  oldDelay: 0,
  oldScaleTo: 1,
  oldTilt: 4,
  oldSkew: 0,
  oldFade: 0,
  oldBlur: 2,

  newStartX: -100,
  newStartY: 0,
  newDelay: 0,
  newScaleFrom: 1,
  newTilt: -4,
  newSkew: 1,
  newFade: 0,
  newBlur: 0,
  seamStyle: "none",
  seamWidth: 0,

  pageBlur: 0,
  dim: 0,
  veilColor: "#1F2321",
  shake: 0,
  streaks: false,
  streakOpacity: 28,

  slowLoadEnabled: true,
  slowLoadStyle: "swipeLoop",
  slowLoadMaxBats: 0,
  // 450ms, not 220. A warm route commits in 39-69ms and a cold one in
  // 360-490ms, so at 220 almost every first visit to a page tripped the
  // batting loop and the paw became the normal way the site moved rather
  // than the exception. 450 clears the ordinary cold route and keeps the
  // loop for pages that are genuinely making someone wait.
  slowLoadDelayMs: 450,
  // Shorter cycles, because this is the cost of starting at all: once a bat
  // begins the page is committed to the rest of it, so a route landing just
  // after the loop started still sat through most of 540ms. At 320 a late
  // arrival is interrupted sooner and the whole thing reads as quicker,
  // without changing when it triggers.
  slowLoadBatMs: 320,
  slowLoadPauseMs: 80,
  slowLoadLungeRatio: 38,
  slowLoadRecoilRatio: 0,
  slowLoadStartX: -32,
  slowLoadPeekVw: 20,
  slowLoadYOffset: 0,
  slowLoadArcY: 8,
  slowLoadAngleBoost: 16,
  slowLoadWindupAngle: -6,
  slowLoadScaleBoost: 5,
  slowLoadPawBlur: 2.5,
  slowLoadContactAt: 14,
  slowLoadNudgeVw: 6,
  slowLoadNudgeY: 0,
  slowLoadTiltDeg: 1.8,
  slowLoadBounce: 16,
  slowLoadPageBlur: 0,
  slowLoadEscalation: 8,
  slowLoadForceDelayMs: 0,
};

export interface SlowLoadPreset {
  id: string;
  label: string;
  desc: string;
  patch: Partial<PawTransitionConfig>;
}

export const SLOW_LOAD_PRESETS: SlowLoadPreset[] = [
  {
    id: "playful",
    label: "Playful Swipe",
    desc: "Crisp repeated swipes that pull all the way back off-screen",
    patch: {
      slowLoadStyle: "swipeLoop",
      slowLoadMaxBats: 0,
      slowLoadBatMs: 540,
      slowLoadPauseMs: 80,
      slowLoadLungeRatio: 38,
      slowLoadRecoilRatio: 0,
      slowLoadStartX: -32,
      slowLoadPeekVw: 20,
      slowLoadYOffset: 0,
      slowLoadArcY: 8,
      slowLoadAngleBoost: 16,
      slowLoadWindupAngle: -6,
      slowLoadScaleBoost: 5,
      slowLoadPawBlur: 2.5,
      slowLoadContactAt: 14,
      slowLoadNudgeVw: 6,
      slowLoadNudgeY: 0,
      slowLoadTiltDeg: 1.8,
      slowLoadBounce: 16,
      slowLoadPageBlur: 0,
      slowLoadEscalation: 8,
    },
  },
  {
    id: "impatient",
    label: "Impatient Cat",
    desc: "Rapid escalating swipes that hit faster & push harder",
    patch: {
      slowLoadStyle: "swipeLoop",
      slowLoadMaxBats: 0,
      slowLoadBatMs: 390,
      slowLoadPauseMs: 40,
      slowLoadLungeRatio: 32,
      slowLoadRecoilRatio: 10,
      slowLoadStartX: -28,
      slowLoadPeekVw: 24,
      slowLoadYOffset: -4,
      slowLoadArcY: 10,
      slowLoadAngleBoost: 22,
      slowLoadWindupAngle: -10,
      slowLoadScaleBoost: 7,
      slowLoadPawBlur: 3,
      slowLoadContactAt: 12,
      slowLoadNudgeVw: 7.5,
      slowLoadNudgeY: 1,
      slowLoadTiltDeg: 2.4,
      slowLoadBounce: 22,
      slowLoadPageBlur: 1,
      slowLoadEscalation: 14,
    },
  },
  {
    id: "heavy",
    label: "Heavy Shove",
    desc: "Deep deliberate shoves that rock the stubborn page",
    patch: {
      slowLoadStyle: "swipeLoop",
      slowLoadMaxBats: 0,
      slowLoadBatMs: 760,
      slowLoadPauseMs: 120,
      slowLoadLungeRatio: 44,
      slowLoadRecoilRatio: 0,
      slowLoadStartX: -34,
      slowLoadPeekVw: 30,
      slowLoadYOffset: 2,
      slowLoadArcY: 5,
      slowLoadAngleBoost: 18,
      slowLoadWindupAngle: -12,
      slowLoadScaleBoost: 9,
      slowLoadPawBlur: 2.5,
      slowLoadContactAt: 18,
      slowLoadNudgeVw: 11.5,
      slowLoadNudgeY: 2.5,
      slowLoadTiltDeg: 3.6,
      slowLoadBounce: 18,
      slowLoadPageBlur: 1.5,
      slowLoadEscalation: 10,
    },
  },
  {
    id: "peek",
    label: "Rhythmic Push",
    desc: "Continuous weighted push-and-give motion against the edge",
    patch: {
      slowLoadStyle: "fluidPush",
      slowLoadMaxBats: 0,
      slowLoadBatMs: 620,
      slowLoadPauseMs: 0,
      slowLoadLungeRatio: 38,
      slowLoadRecoilRatio: 12,
      slowLoadStartX: -34,
      slowLoadPeekVw: 18,
      slowLoadYOffset: 2,
      slowLoadArcY: 6,
      slowLoadAngleBoost: 14,
      slowLoadWindupAngle: -4,
      slowLoadScaleBoost: 4,
      slowLoadPawBlur: 1.5,
      slowLoadContactAt: 16,
      slowLoadNudgeVw: 5.5,
      slowLoadNudgeY: 0,
      slowLoadTiltDeg: 1.5,
      slowLoadBounce: 12,
      slowLoadPageBlur: 0,
      slowLoadEscalation: 6,
    },
  },
];

export interface PawPushExample {
  id: number;
  short: string;
  name: string;
  vibe: string;
  config: Partial<PawTransitionConfig>;
}

export const PAW_PUSH_EXAMPLES: PawPushExample[] = [
  {
    id: 1,
    short: "01 · 1:1 Direct Push",
    name: "01 · Vertical Paw Direct Push",
    vibe: "Upright vertical paw sweeps left to right — new page slides -100%→0% seamlessly while old page moves +100% right",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 860,
      easing: "expo",
      pawHeight: 96,
      pawAngle: -10,
      swingArc: 24,
      pawStartX: -32,
      pawStartY: 78,
      pawMidY: 65,
      pawEndX: 132,
      pawEndY: 78,
      pawY: 28,
      pawContactOffset: 24,
      pullback: 0,
      pawBlur: 3,
      shadow: 60,
      shadowX: 3,
      shadowY: 20,
      shadowBlur: 24,
      shadowLayers: 1,
      shadowColor: "#000000",
      oldMoveX: 99,
      oldMoveY: 5,
      oldDelay: 0,
      oldScaleTo: 1,
      oldTilt: 4,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 2,
      newStartX: -100,
      newStartY: 0,
      newDelay: 0,
      newScaleFrom: 1,
      newTilt: -4,
      newSkew: 1,
      newFade: 0,
      newBlur: 0,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 2,
    short: "02 · Heavy Shove",
    name: "02 · Heavy Vertical Shove + Tilt",
    vibe: "Tall vertical paw gives a strong sweep that knocks the old page right with a 7° tilt & slight shrink",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 920,
      easing: "whip",
      pawHeight: 114,
      pawAngle: -18,
      swingArc: 38,
      pawStartX: 0,
      pawStartY: 76,
      pawMidY: 56,
      pawEndX: 112,
      pawEndY: 76,
      pawContactOffset: 3,
      pullback: 5,
      pawBlur: 6,
      shadow: 75,
      oldMoveX: 114,
      oldDelay: 3,
      oldScaleTo: 0.9,
      oldTilt: 7,
      oldSkew: -4,
      oldFade: 0,
      oldBlur: 2,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 3,
    short: "03 · High Reach Arc",
    name: "03 · Bottom-Up High Arc Swipe",
    vibe: "Vertical paw reaches up high from the bottom-left and arcs cleanly across the center",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 900,
      easing: "expo",
      pawHeight: 108,
      pawAngle: -22,
      swingArc: 46,
      pawStartX: 6,
      pawStartY: 96,
      pawMidY: 56,
      pawEndX: 106,
      pawEndY: 94,
      pawContactOffset: 0,
      pullback: 0,
      pawBlur: 4,
      shadow: 65,
      oldMoveX: 100,
      oldDelay: 0,
      oldScaleTo: 0.97,
      oldTilt: 2,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 0,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 4,
    short: "04 · Parallax 2:1",
    name: "04 · Parallax Slide-Over (2:1 Depth)",
    vibe: "Vertical paw sweeps the new page over at full speed while the old page glides right at half speed and dims",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 980,
      easing: "smooth",
      pawHeight: 92,
      pawAngle: -4,
      swingArc: 12,
      pawStartX: 4,
      pawStartY: 74,
      pawMidY: 66,
      pawEndX: 106,
      pawEndY: 74,
      pawContactOffset: 0,
      pullback: 0,
      pawBlur: 2,
      shadow: 68,
      oldMoveX: 48,
      oldDelay: 0,
      oldScaleTo: 0.94,
      oldTilt: 0,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 2,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1,
      seamStyle: "shadow",
      seamWidth: 8,
    },
  },
  {
    id: 5,
    short: "05 · Elastic Snap",
    name: "05 · Elastic Spring Overshoot",
    vibe: "Playful vertical paw push overshoots slightly before snapping the new page flush into place",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 960,
      easing: "back",
      pawHeight: 100,
      pawAngle: -14,
      swingArc: 28,
      pawStartX: 4,
      pawStartY: 74,
      pawMidY: 60,
      pawEndX: 108,
      pawEndY: 74,
      pawContactOffset: 2,
      pullback: 0,
      pawBlur: 4,
      shadow: 55,
      oldMoveX: 106,
      oldDelay: 0,
      oldScaleTo: 0.96,
      oldTilt: 3,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 0,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 0.98,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 6,
    short: "06 · Straight Upright",
    name: "06 · Dead-Vertical 0° Linear Wipe",
    vibe: "Zero-rotation upright vertical paw gliding straight across the viewport at constant height",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 820,
      easing: "expo",
      pawHeight: 104,
      pawAngle: 0,
      swingArc: 0,
      pawStartX: 0,
      pawStartY: 64,
      pawMidY: 64,
      pawEndX: 104,
      pawEndY: 64,
      pawContactOffset: 0,
      pullback: 0,
      pawBlur: 3,
      shadow: 58,
      oldMoveX: 100,
      oldDelay: 0,
      oldScaleTo: 1,
      oldTilt: 0,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 0,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 7,
    short: "07 · Giant Close-Up",
    name: "07 · Giant Vertical Foreground Sweep",
    vibe: "Oversized 148% vertical paw fills the viewport height in one bold cinematic stroke",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 940,
      easing: "whip",
      pawHeight: 148,
      pawAngle: -12,
      swingArc: 26,
      pawStartX: -4,
      pawStartY: 68,
      pawMidY: 58,
      pawEndX: 114,
      pawEndY: 68,
      pawContactOffset: 4,
      pullback: 0,
      pawBlur: 7,
      shadow: 80,
      oldMoveX: 116,
      oldDelay: 2,
      oldScaleTo: 0.92,
      oldTilt: 4,
      oldSkew: -3,
      oldFade: 0,
      oldBlur: 3,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1.03,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 8,
    short: "08 · Nudge & Push",
    name: "08 · Anticipatory Pull-Back & Push",
    vibe: "Quick 10% pull-back wind-up before a decisive vertical swipe shoves the old page off-right",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 1040,
      easing: "expo",
      pawHeight: 102,
      pawAngle: -16,
      swingArc: 32,
      pawStartX: 8,
      pawStartY: 76,
      pawMidY: 60,
      pawEndX: 110,
      pawEndY: 76,
      pawContactOffset: 0,
      pullback: 10,
      pawBlur: 5,
      shadow: 64,
      oldMoveX: 108,
      oldDelay: 2,
      oldScaleTo: 0.95,
      oldTilt: 4,
      oldSkew: -2,
      oldFade: 0,
      oldBlur: 1,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 9,
    short: "09 · Deck Card Push",
    name: "09 · Flat Deck Card Slide",
    vibe: "Old page shrinks to 0.86× and slides right like a card off a deck while the new page sweeps in",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 900,
      easing: "smooth",
      pawHeight: 84,
      pawAngle: -6,
      swingArc: 14,
      pawStartX: 4,
      pawStartY: 80,
      pawMidY: 70,
      pawEndX: 106,
      pawEndY: 80,
      pawContactOffset: 0,
      pullback: 0,
      pawBlur: 2,
      shadow: 50,
      oldMoveX: 100,
      oldDelay: 0,
      oldScaleTo: 0.86,
      oldTilt: 0,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 0,
      newStartX: -100,
      newDelay: 4,
      newScaleFrom: 0.94,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
  {
    id: 10,
    short: "10 · Velvet Slow-Mo",
    name: "10 · Velvet Slow Editorial Glide",
    vibe: "Unhurried 1350ms silk vertical paw push tuned for a calm pet memorial site",
    config: {
      mode: "paw",
      reveal: "push",
      duration: 1350,
      easing: "smooth",
      pawHeight: 90,
      pawAngle: -6,
      swingArc: 12,
      pawStartX: 2,
      pawStartY: 76,
      pawMidY: 66,
      pawEndX: 106,
      pawEndY: 76,
      pawContactOffset: 0,
      pullback: 0,
      pawBlur: 1,
      shadow: 42,
      oldMoveX: 85,
      oldDelay: 0,
      oldScaleTo: 0.97,
      oldTilt: 0,
      oldSkew: 0,
      oldFade: 0,
      oldBlur: 1,
      newStartX: -100,
      newDelay: 0,
      newScaleFrom: 1,
      seamStyle: "none",
      seamWidth: 0,
    },
  },
];

export const GOOEY_PRESETS: Record<
  string,
  { label: string; desc: string; config: Partial<PawTransitionConfig> }
> = {};

export const PAW_PRESETS: Record<
  string,
  { label: string; desc: string; config: Partial<PawTransitionConfig> }
> = Object.fromEntries(
  PAW_PUSH_EXAMPLES.map((ex) => [
    `ex${ex.id}`,
    { label: ex.short, desc: ex.vibe, config: ex.config },
  ])
);

export function loadPawConfig(): PawTransitionConfig {
  if (typeof window === "undefined") return { ...DEFAULT_PAW_CONFIG };
  try {
    const raw = localStorage.getItem(PAW_CONFIG_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PAW_CONFIG };
    return { ...DEFAULT_PAW_CONFIG, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_PAW_CONFIG };
  }
}

export function savePawConfig(cfg: PawTransitionConfig) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PAW_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
    window.dispatchEvent(new CustomEvent(PAW_CONFIG_EVENT, { detail: cfg }));
  } catch {}
}

export function easeOutCubic(x: number) {
  const t = Math.max(0, Math.min(1, x));
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(x: number) {
  const t = Math.max(0, Math.min(1, x));
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function easeGooey(x: number, mode: PawTransitionConfig["gooEasing"]) {
  const t = Math.max(0, Math.min(1, x));
  if (mode === "expo") {
    return t === 0
      ? 0
      : t === 1
      ? 1
      : t < 0.5
      ? Math.pow(2, 14 * t - 7) / 2
      : (2 - Math.pow(2, -14 * t + 7)) / 2;
  }
  return easeInOutCubic(t);
}

export function easeSwipe(x: number, mode: PushEasing) {
  const t = Math.max(0, Math.min(1, x));
  if (mode === "linear") return t;
  if (mode === "expo") {
    return t === 0
      ? 0
      : t === 1
      ? 1
      : t < 0.5
      ? Math.pow(2, 16 * t - 8) / 2
      : (2 - Math.pow(2, -16 * t + 8)) / 2;
  }
  if (mode === "back") {
    const c1 = 1.25;
    const c2 = c1 * 1.525;
    return t < 0.5
      ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2
      : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
  }
  if (mode === "smooth") return easeInOutCubic(t);
  return t < 0.5 ? 8 * Math.pow(t, 4) : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function computePawPushFrame(
  tRaw: number,
  c: PawTransitionConfig,
  opts: { alwaysVisible?: boolean; reverse?: boolean } = {}
) {
  const t = Math.max(0, Math.min(1, tRaw));
  const pbFrac = Math.min(0.28, Math.max(0, (c.pullback ?? 0) / 100) * 1.4);

  let pushProgress = 0;
  let nudgeOffset = 0;

  if (pbFrac > 0 && t < pbFrac) {
    const u = t / pbFrac;
    nudgeOffset = -Math.sin(u * Math.PI) * (c.pullback ?? 0);
    pushProgress = 0;
  } else {
    const span = Math.max(0.05, 1 - pbFrac);
    pushProgress = Math.max(0, Math.min(1, (t - pbFrac) / span));
  }

  // New page (sliding over from left -> 0%)
  const newDelayFrac = Math.min(0.45, Math.max(0, (c.newDelay ?? 0) / 100));
  const newRaw = Math.max(
    0,
    Math.min(1, (pushProgress - newDelayFrac) / Math.max(0.1, 1 - newDelayFrac))
  );
  const newEased = easeSwipe(newRaw, c.easing);
  const newX = (c.newStartX ?? -100) * (1 - newEased) + nudgeOffset * 0.35;
  const newY = (c.newStartY ?? 0) * (1 - newEased);
  const newScale = (c.newScaleFrom ?? 1) + (1 - (c.newScaleFrom ?? 1)) * newEased;
  const newTilt = (c.newTilt ?? 0) * (1 - newEased);
  const newSkew = (c.newSkew ?? 0) * (1 - newEased);
  const newOpacity = Math.max(0, Math.min(1, 1 - ((c.newFade ?? 0) / 100) * (1 - newEased)));
  const newBlur = (c.newBlur ?? 0) * Math.sin(newRaw * Math.PI);

  // Old page (moving right off-screen)
  const oldDelayFrac = Math.min(0.45, Math.max(0, (c.oldDelay ?? 0) / 100));
  const oldRaw = Math.max(
    0,
    Math.min(1, (pushProgress - oldDelayFrac) / Math.max(0.1, 1 - oldDelayFrac))
  );
  const oldEased = easeSwipe(oldRaw, c.easing);
  const oldX = (c.oldMoveX ?? 100) * oldEased + nudgeOffset * 0.45;
  const oldY = (c.oldMoveY ?? 0) * oldEased;
  const oldScale = 1 + ((c.oldScaleTo ?? 1) - 1) * oldEased;
  const oldTilt = (c.oldTilt ?? 0) * oldEased;
  const oldSkew = (c.oldSkew ?? 0) * oldEased;
  const oldOpacity = Math.max(0, 1 - ((c.oldFade ?? 0) / 100) * oldEased);
  const oldBlur = (c.oldBlur ?? 0) * Math.sin(oldRaw * Math.PI);

  // Paw 3-point vertical swipe path: Start(X,Y) -> Mid(Y apex) -> End(X,Y)
  const p = easeSwipe(pushProgress, c.easing);
  const velocity = Math.pow(Math.sin(pushProgress * Math.PI), 1.2);

  const sx = c.pawStartX ?? -32;
  const ex = c.pawEndX ?? 132;
  const sy = c.pawStartY ?? 78;
  const my = c.pawMidY ?? 62;
  const ey = c.pawEndY ?? 78;

  const cy = 2 * my - 0.5 * (sy + ey);
  const inv = 1 - p;
  const pawX = sx + (ex - sx) * p + (c.pawContactOffset ?? 0) + nudgeOffset;
  const pawY = inv * inv * sy + 2 * inv * p * cy + p * p * ey + (c.pawY ?? 0);

  const pawAngle = (c.pawAngle ?? -10) + (c.swingArc ?? 24) * p;
  const pawScale = 1 + velocity * ((c.scaleBoost ?? 4) / 100);
  const shouldFade = !opts.alwaysVisible && Boolean(c.pawFadeEdges);
  const pawOpacity = shouldFade
    ? t < 0.08
      ? Math.min(1, t / 0.08)
      : t > 0.9
      ? Math.max(0, 1 - (t - 0.9) / 0.1)
      : 1
    : 1;
  const pawBlur = velocity * (c.pawBlur ?? 3);

  const seamX = 100 + newX;

  if (opts.reverse) {
    return {
      t,
      velocity,
      seamX: 100 - seamX,
      newX: -newX,
      newY,
      newScale,
      newTilt: -newTilt,
      newSkew: -newSkew,
      newOpacity,
      newBlur,
      oldX: -oldX,
      oldY,
      oldScale,
      oldTilt: -oldTilt,
      oldSkew: -oldSkew,
      oldOpacity,
      oldBlur,
      pawX: 100 - pawX,
      pawY,
      pawAngle: -pawAngle,
      pawScale,
      pawOpacity,
      pawBlur,
    };
  }

  return {
    t,
    velocity,
    seamX,
    newX,
    newY,
    newScale,
    newTilt,
    newSkew,
    newOpacity,
    newBlur,
    oldX,
    oldY,
    oldScale,
    oldTilt,
    oldSkew,
    oldOpacity,
    oldBlur,
    pawX,
    pawY,
    pawAngle,
    pawScale,
    pawOpacity,
    pawBlur,
  };
}

/**
 * Computes a single frame of the playful "trying to paw the stubborn page"
 * batting loop while a slow route is still loading.
 * At u = 0 and u = 1, the paw & page match computePawPushFrame(0, cfg) exactly
 * so once the new route is ready, the very next swipe flows seamlessly with zero pop!
 */
export function computePawWaitingBatFrame(
  rawU: number,
  cfg: PawTransitionConfig,
  opts: { reverse?: boolean; attemptIndex?: number } = {}
): ReturnType<typeof computePawPushFrame> {
  const u = Math.max(0, Math.min(1, rawU));
  const f0 = computePawPushFrame(0, cfg, { reverse: false });

  const attempt = Math.max(0, opts.attemptIndex ?? 0);
  const escPerBat = Math.max(0, Math.min(25, cfg.slowLoadEscalation ?? 8)) / 100;
  // Cap escalation at +65% so even long waits stay controlled and playful
  const escMult = 1 + Math.min(0.65, attempt * escPerBat);

  const baseStartX = cfg.slowLoadStartX ?? cfg.pawStartX ?? -32;
  const baseStartY = (cfg.pawStartY ?? 78) + (cfg.pawY ?? 0) + (cfg.slowLoadYOffset ?? 0);
  const baseAngle = cfg.pawAngle ?? -10;

  const rawPeekX = cfg.slowLoadPeekVw ?? 16;
  const reachDelta = Math.max(8, (rawPeekX - baseStartX) * escMult);
  const peekX = Math.min(72, baseStartX + reachDelta);

  const nudgeX = Math.min(32, Math.max(0, (cfg.slowLoadNudgeVw ?? 4.5) * escMult));
  const nudgeY = (cfg.slowLoadNudgeY ?? 0) * escMult;
  const maxTilt = Math.min(10, Math.max(0, (cfg.slowLoadTiltDeg ?? 1.3) * escMult));
  const tiltSign = cfg.oldTilt ? Math.sign(cfg.oldTilt) : 1;

  const arcY = cfg.slowLoadArcY ?? 7;
  const angleBoost = cfg.slowLoadAngleBoost ?? 15;
  const windupAngle = cfg.slowLoadWindupAngle ?? -6;
  const scaleBoost = (cfg.slowLoadScaleBoost ?? 4) / 100;
  const maxPawBlur = cfg.slowLoadPawBlur ?? 2;
  const maxPageBlur = cfg.slowLoadPageBlur ?? 0;
  const bounceAmt = (cfg.slowLoadBounce ?? 14) / 100;

  const lungeEnd = Math.max(0.16, Math.min(0.6, (cfg.slowLoadLungeRatio ?? 36) / 100));
  const contactStart = Math.max(0.04, Math.min(lungeEnd - 0.05, (cfg.slowLoadContactAt ?? 14) / 100));
  const recoilEnd = Math.min(0.92, lungeEnd + (1 - lungeEnd) * 0.66);
  const recoilFrac = Math.max(0, Math.min(0.7, (cfg.slowLoadRecoilRatio ?? 22) / 100));
  const recoilX = baseStartX + (peekX - baseStartX) * recoilFrac;

  let pawX = baseStartX;
  let pawY = baseStartY;
  let pawAngle = baseAngle;
  let pawScale = 1;
  let pawBlur = 0;
  let oldX = 0;
  let oldY = 0;
  let oldTilt = 0;
  let oldBlur = 0;

  if (u <= lungeEnd) {
    // Forward playful bat lunge!
    const k = easeOutCubic(u / lungeEnd);
    pawX = baseStartX + (peekX - baseStartX) * k;
    pawY = baseStartY - Math.sin(k * Math.PI) * arcY;
    pawAngle = baseAngle + angleBoost * k;
    pawScale = 1 + scaleBoost * Math.sin(k * Math.PI);
    pawBlur = Math.sin(k * Math.PI) * maxPawBlur;

    // Contact & nudge once paw hits the edge
    if (u >= contactStart) {
      const c = easeOutCubic((u - contactStart) / Math.max(0.01, lungeEnd - contactStart));
      oldX = nudgeX * c;
      oldY = nudgeY * c;
      oldTilt = tiltSign * maxTilt * c;
      oldBlur = Math.sin(c * Math.PI) * maxPageBlur;
    }
  } else if (u <= recoilEnd) {
    // Stubborn page springs back to 0 while paw recoils off it
    const k = easeInOutCubic((u - lungeEnd) / Math.max(0.01, recoilEnd - lungeEnd));
    pawX = peekX + (recoilX - peekX) * k;
    pawY = baseStartY + Math.sin(k * Math.PI) * (arcY * 0.55);
    pawAngle = baseAngle + angleBoost * (1 - k) + windupAngle * k;
    pawBlur = Math.sin(k * Math.PI) * (maxPawBlur * 0.55);

    // Slight damped spring bounce on the stubborn old page
    const back = 1 - k;
    const bounce = Math.sin(k * Math.PI * 1.5) * bounceAmt * (1 - k);
    oldX = Math.max(0, nudgeX * (back + bounce));
    oldY = nudgeY * back;
    oldTilt = tiltSign * maxTilt * back;
    oldBlur = Math.sin(k * Math.PI) * (maxPageBlur * 0.45);
  } else {
    // Smooth wind-up right into exact computePawPushFrame(0) coordinates so the full swipe launches with ZERO jump
    const k = easeInOutCubic((u - recoilEnd) / Math.max(0.01, 1 - recoilEnd));
    pawX = recoilX + (f0.pawX - recoilX) * k;
    pawY = baseStartY + (f0.pawY - baseStartY) * k;
    pawAngle = baseAngle + windupAngle * (1 - k) + (f0.pawAngle - baseAngle) * k;
    oldX = 0;
    oldY = 0;
    oldTilt = 0;
    oldBlur = 0;
  }

  const pawOpacity = 1;
  const newX = f0.newX;
  const seamX = 100 + newX;

  if (opts.reverse) {
    return {
      ...f0,
      t: u,
      seamX: 100 - seamX,
      newX: -newX,
      oldX: -oldX,
      oldY,
      oldTilt: -oldTilt,
      oldBlur,
      pawX: 100 - pawX,
      pawY,
      pawAngle: -pawAngle,
      pawScale,
      pawOpacity,
      pawBlur,
    };
  }

  return {
    ...f0,
    t: u,
    seamX,
    newX,
    oldX,
    oldY,
    oldTilt,
    oldBlur,
    pawX,
    pawY,
    pawAngle,
    pawScale,
    pawOpacity,
    pawBlur,
  };
}

/**
 * Computes a continuous, unbroken, always-moving "cat pushing against a stubborn loading page"
 * frame for ANY load duration (200ms -> 5000ms+).
 * - Never finishes early and disappears off-screen while loading.
 * - Never freezes dead still at an asymptote (uses continuous weighted push-and-give motion).
 * - Hands off cleanly into the full swipe with zero dead gap the instant the page is ready.
 */
export function computePawFluidLoadingFrame(
  elapsedMs: number,
  cfg: PawTransitionConfig,
  opts: { reverse?: boolean } = {}
): ReturnType<typeof computePawPushFrame> {
  const f0 = computePawPushFrame(0, cfg, { reverse: false });
  const tSec = Math.max(0, elapsedMs / 1000);
  const batSec = Math.max(0.28, (cfg.slowLoadBatMs ?? 560) / 1000);

  const baseStartX = cfg.slowLoadStartX ?? cfg.pawStartX ?? -32;
  const baseStartY = (cfg.pawStartY ?? 78) + (cfg.pawY ?? 0) + (cfg.slowLoadYOffset ?? 0);
  const baseAngle = cfg.pawAngle ?? -10;

  const peekX = Math.min(72, Math.max(baseStartX + 10, cfg.slowLoadPeekVw ?? 16));
  const nudgeX = Math.min(32, Math.max(1.5, cfg.slowLoadNudgeVw ?? 4.5));
  const nudgeY = cfg.slowLoadNudgeY ?? 0;
  const maxTilt = Math.min(10, Math.max(0.4, cfg.slowLoadTiltDeg ?? 1.3));
  const tiltSign = cfg.oldTilt ? Math.sign(cfg.oldTilt) : 1;
  const arcY = cfg.slowLoadArcY ?? 7;
  const angleBoost = cfg.slowLoadAngleBoost ?? 15;
  const scaleBoost = (cfg.slowLoadScaleBoost ?? 4) / 100;
  const maxPawBlur = cfg.slowLoadPawBlur ?? 2;
  const maxPageBlur = cfg.slowLoadPageBlur ?? 0;

  // Phase 1: Smooth entry glide onto the edge (0 -> entrySec)
  const entrySec = Math.max(0.18, Math.min(0.32, batSec * 0.45));
  const entryK = easeOutCubic(Math.min(1, tSec / entrySec));

  // Phase 2: Continuous weighted cat-paw pushing rhythm while the page is still loading.
  // Never converges to zero velocity: the paw visibly pushes, eases slightly, and pushes deeper!
  const afterEntrySec = Math.max(0, tSec - entrySec * 0.65);
  const cycleHz = 1 / Math.max(0.48, batSec * 1.15);
  // 0..1 smooth push wave (starts at 0 at contact, crests on push, dips gently to re-push)
  const wave = 0.5 - 0.5 * Math.cos(afterEntrySec * Math.PI * 2 * cycleHz);
  // Subtle progressive effort lean the longer the page holds out (capped so it stays tasteful)
  const creep = 1 - Math.exp(-afterEntrySec * 0.55);

  const pushDepth = entryK * (0.62 + 0.38 * wave + 0.24 * creep);
  const pawX = baseStartX + (peekX - baseStartX) * Math.min(1.38, pushDepth);
  const pawY =
    baseStartY -
    Math.sin(entryK * Math.PI * 0.65) * arcY * 0.8 -
    wave * (arcY * 0.42);
  const pawAngle =
    baseAngle + angleBoost * entryK * (0.65 + 0.45 * wave + 0.15 * creep);
  const pawScale = 1 + scaleBoost * entryK * (0.45 + 0.55 * wave);
  const pawBlur =
    (1 - entryK) * maxPawBlur * 0.8 +
    Math.abs(Math.sin(afterEntrySec * Math.PI * 2 * cycleHz)) * maxPawBlur * 0.45;

  // Stubborn old page visibly gives & flexes in direct contact with the pushing paw
  const contactK = easeOutCubic(Math.max(0, Math.min(1, (tSec - entrySec * 0.28) / (entrySec * 0.72))));
  const pagePush = contactK * (0.48 + 0.52 * wave + 0.32 * creep);
  const oldX = nudgeX * pagePush;
  const oldY = nudgeY * pagePush;
  const oldTilt = tiltSign * maxTilt * pagePush;
  const oldBlur = Math.abs(Math.sin(afterEntrySec * Math.PI * 2 * cycleHz)) * maxPageBlur * contactK;

  const pawOpacity = 1;
  const newX = f0.newX;
  const seamX = 100 + newX;

  if (opts.reverse) {
    return {
      ...f0,
      t: Math.min(0.99, entryK * 0.5 + 0.5 * wave),
      seamX: 100 - seamX,
      newX: -newX,
      oldX: -oldX,
      oldY,
      oldTilt: -oldTilt,
      oldBlur,
      pawX: 100 - pawX,
      pawY,
      pawAngle: -pawAngle,
      pawScale,
      pawOpacity,
      pawBlur,
    };
  }

  return {
    ...f0,
    t: Math.min(0.99, entryK * 0.5 + 0.5 * wave),
    seamX,
    newX,
    oldX,
    oldY,
    oldTilt,
    oldBlur,
    pawX,
    pawY,
    pawAngle,
    pawScale,
    pawOpacity,
    pawBlur,
  };
}

/**
 * Left-to-right position of each route matching the top SiteHeader navigation bar:
 * 0: LASTING PAWS (/) -> 1: FOR CLINICS -> 2: FAQ -> 3: START YOUR KEEPSAKE -> 4: ACCOUNT / SIGN IN
 */
export function getNavOrderIndex(rawPath: string): number {
  const path = (rawPath || "/").split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (path === "/") return 0;
  if (path === "/clinics") return 1;
  if (path === "/faq") return 2;
  if (path === "/shop") return 3;
  if (path.startsWith("/shop/")) return 3.5;
  if (path === "/order") return 4;
  if (path === "/account" || path.startsWith("/account/") || path === "/signin") return 5;
  if (path === "/bag") return 6;
  if (path === "/checkout") return 7;
  if (path === "/privacy") return 8;
  if (path === "/terms") return 9;
  if (path === "/refunds") return 10;
  if (path === "/shipping") return 11;
  if (path === "/accessibility") return 12;
  if (path === "/style-guide") return 13;
  if (path === "/paw-transition") return 14;
  if (path === "/ideas") return 15;
  if (path === "/admin") return 16;
  if (path === "/depth-lab") return 17;
  return 20;
}

/**
 * Moving rightward in the top nav (e.g. For Clinics -> FAQ) swipes right ("ltr").
 * Moving leftward / back in the top nav (e.g. FAQ -> For Clinics, or Clinics -> Home) swipes left ("rtl").
 */
export function getSwipeDirection(fromPath: string, toPath: string): "ltr" | "rtl" {
  const fromIdx = getNavOrderIndex(fromPath);
  const toIdx = getNavOrderIndex(toPath);
  return toIdx < fromIdx ? "rtl" : "ltr";
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || "#000000").replace("#", "").trim();
  if (/^[0-9a-fA-F]{6}$/.test(clean)) {
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  }
  if (/^[0-9a-fA-F]{3}$/.test(clean)) {
    return [
      parseInt(clean[0] + clean[0], 16),
      parseInt(clean[1] + clean[1], 16),
      parseInt(clean[2] + clean[2], 16),
    ];
  }
  return [0, 0, 0];
}

export function buildPawFilter(
  pawBlurPx: number,
  cfg: PawTransitionConfig,
  reverse = false
): string {
  const parts: string[] = [];
  if (pawBlurPx > 0.2) {
    parts.push(`blur(${pawBlurPx.toFixed(1)}px)`);
  }
  const opacityPct = Math.max(0, Math.min(100, cfg.shadow ?? 60));
  if (opacityPct > 0) {
    const [r, g, b] = hexToRgb(cfg.shadowColor ?? "#000000");
    const alpha = (opacityPct / 100).toFixed(2);
    const sx = (cfg.shadowX ?? -14) * (reverse ? -1 : 1);
    const sy = cfg.shadowY ?? 20;
    const sb = Math.max(0, cfg.shadowBlur ?? 24);
    const layers = Math.max(1, Math.min(3, Math.round(cfg.shadowLayers ?? 1)));

    // Primary cast shadow
    parts.push(`drop-shadow(${sx}px ${sy}px ${sb}px rgba(${r},${g},${b},${alpha}))`);
    // Optional second contact shadow for extra grounded depth
    if (layers >= 2) {
      const a2 = Math.min(1, (opacityPct / 100) * 0.85).toFixed(2);
      parts.push(
        `drop-shadow(${Math.round(sx * 0.35)}px ${Math.round(sy * 0.35)}px ${Math.round(
          sb * 0.38
        )}px rgba(${r},${g},${b},${a2}))`
      );
    }
    // Optional third wide ambient shadow
    if (layers >= 3) {
      const a3 = Math.min(1, (opacityPct / 100) * 0.65).toFixed(2);
      parts.push(
        `drop-shadow(${Math.round(sx * 1.4)}px ${Math.round(sy * 1.4)}px ${Math.round(
          sb * 1.6
        )}px rgba(${r},${g},${b},${a3}))`
      );
    }
  }
  return parts.join(" ");
}
