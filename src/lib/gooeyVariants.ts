import { easeInOutCubic, easeOutCubic } from "./pawTransitionConfig";

export interface GooeyVariantMeta {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  category: "Wave" | "Splash" | "Drip" | "Geometric" | "Playful";
  defaultColor: string;
  defaultEcho: string;
  defaultBlur: number;
  defaultDuration: number;
  defaultTwoTone: boolean;
}

export const GOOEY_VARIANTS: GooeyVariantMeta[] = [
  {
    id: 0,
    slug: "hello-monday-wave",
    name: "01 · Hello Monday Wave",
    tagline: "Classic rising viscous wave + detaching metaball droplets",
    category: "Wave",
    defaultColor: "#132F7A",
    defaultEcho: "#E6A93F",
    defaultBlur: 20,
    defaultDuration: 1150,
    defaultTwoTone: true,
  },
  {
    id: 1,
    slug: "sticky-paint-drip",
    name: "02 · Sticky Paint Drip",
    tagline: "Thick staggered paint icicles dripping down from the top",
    category: "Drip",
    defaultColor: "#E85065",
    defaultEcho: "#FAEAD1",
    defaultBlur: 22,
    defaultDuration: 1320,
    defaultTwoTone: true,
  },
  {
    id: 2,
    slug: "side-splash-wipe",
    name: "03 · Side Splash Wipe",
    tagline: "High-speed left-to-right liquid surge with trailing beads",
    category: "Wave",
    defaultColor: "#3A86FE",
    defaultEcho: "#7ABB77",
    defaultBlur: 18,
    defaultDuration: 960,
    defaultTwoTone: true,
  },
  {
    id: 3,
    slug: "reverse-whip-tide",
    name: "04 · Reverse Whip Tide",
    tagline: "Right-to-left liquid wave pulling out of the side nav",
    category: "Wave",
    defaultColor: "#0D1B3E",
    defaultEcho: "#E85065",
    defaultBlur: 20,
    defaultDuration: 1000,
    defaultTwoTone: true,
  },
  {
    id: 4,
    slug: "center-ink-splash",
    name: "05 · Center Ink Splash",
    tagline: "Exploding organic ink blot + 18 orbiting splash droplets",
    category: "Splash",
    defaultColor: "#153624",
    defaultEcho: "#E6A93F",
    defaultBlur: 22,
    defaultDuration: 1120,
    defaultTwoTone: true,
  },
  {
    id: 5,
    slug: "dual-pincer-crush",
    name: "06 · Dual Pincer Crush",
    tagline: "Left & right walls collide, fuse sticky bridges, then pull apart",
    category: "Geometric",
    defaultColor: "#6B172A",
    defaultEcho: "#E6A93F",
    defaultBlur: 20,
    defaultDuration: 1160,
    defaultTwoTone: true,
  },
  {
    id: 6,
    slug: "top-bottom-jaws",
    name: "07 · Top & Bottom Jaws",
    tagline: "Vertical curtains clamp shut and stretch gooey strands apart",
    category: "Geometric",
    defaultColor: "#1E4FD6",
    defaultEcho: "#FAEAD1",
    defaultBlur: 22,
    defaultDuration: 1140,
    defaultTwoTone: true,
  },
  {
    id: 7,
    slug: "four-corner-flood",
    name: "08 · Four-Corner Flood",
    tagline: "4 giant corner blobs swell, bridge into an X, then retract",
    category: "Splash",
    defaultColor: "#1E1916",
    defaultEcho: "#E85065",
    defaultBlur: 24,
    defaultDuration: 1200,
    defaultTwoTone: true,
  },
  {
    id: 8,
    slug: "diagonal-slash-pour",
    name: "09 · Diagonal Slash Pour",
    tagline: "45° diagonal liquid curtain slicing corner-to-corner",
    category: "Wave",
    defaultColor: "#3A86FE",
    defaultEcho: "#E6A93F",
    defaultBlur: 19,
    defaultDuration: 1050,
    defaultTwoTone: true,
  },
  {
    id: 9,
    slug: "liquid-vortex-swirl",
    name: "10 · Liquid Vortex Swirl",
    tagline: "24 spiraling metaballs swirling into a solid whirlpool",
    category: "Playful",
    defaultColor: "#132F7A",
    defaultEcho: "#7ABB77",
    defaultBlur: 22,
    defaultDuration: 1280,
    defaultTwoTone: true,
  },
  {
    id: 10,
    slug: "bubble-foam-rise",
    name: "11 · Bubble Foam Rise",
    tagline: "42 rising foam bubbles fusing into a full wall then popping",
    category: "Playful",
    defaultColor: "#7ABB77",
    defaultEcho: "#153624",
    defaultBlur: 20,
    defaultDuration: 1240,
    defaultTwoTone: true,
  },
  {
    id: 11,
    slug: "melting-pillars",
    name: "12 · Melting Pillars",
    tagline: "9 thick liquid columns pouring at staggered rhythms",
    category: "Drip",
    defaultColor: "#B87A14",
    defaultEcho: "#2A1D0E",
    defaultBlur: 21,
    defaultDuration: 1220,
    defaultTwoTone: true,
  },
  {
    id: 12,
    slug: "venetian-goo-blinds",
    name: "13 · Venetian Goo Blinds",
    tagline: "7 horizontal liquid ribbons swelling together then snapping open",
    category: "Geometric",
    defaultColor: "#0D1B3E",
    defaultEcho: "#3A86FE",
    defaultBlur: 18,
    defaultDuration: 1080,
    defaultTwoTone: true,
  },
  {
    id: 13,
    slug: "paw-cluster-burst",
    name: "14 · Paw-Cluster Burst",
    tagline: "Playful giant gooey paw pad + 4 toe beans swelling full-screen",
    category: "Playful",
    defaultColor: "#E85065",
    defaultEcho: "#E6A93F",
    defaultBlur: 22,
    defaultDuration: 1180,
    defaultTwoTone: true,
  },
  {
    id: 14,
    slug: "cellular-mitosis-grid",
    name: "15 · Cellular Mitosis Grid",
    tagline: "Living 5×3 jelly cells fusing seamlessly then dividing apart",
    category: "Geometric",
    defaultColor: "#1C4B30",
    defaultEcho: "#7ABB77",
    defaultBlur: 20,
    defaultDuration: 1150,
    defaultTwoTone: true,
  },
  {
    id: 15,
    slug: "corner-whip-arc",
    name: "16 · Corner Whip Arc",
    tagline: "Giant swinging pendulum brush arc flinging from bottom-right",
    category: "Splash",
    defaultColor: "#B82942",
    defaultEcho: "#FAEAD1",
    defaultBlur: 21,
    defaultDuration: 1060,
    defaultTwoTone: true,
  },
  {
    id: 16,
    slug: "heavy-honey-pour",
    name: "17 · Heavy Honey Pour",
    tagline: "Ultra-thick slow golden honey with dramatic syrupy tendrils",
    category: "Drip",
    defaultColor: "#E6A93F",
    defaultEcho: "#7A4C0D",
    defaultBlur: 28,
    defaultDuration: 1450,
    defaultTwoTone: true,
  },
  {
    id: 17,
    slug: "elastic-slingshot",
    name: "18 · Elastic Slingshot",
    tagline: "Stretched rubbery bow snapping from the right edge across",
    category: "Wave",
    defaultColor: "#111111",
    defaultEcho: "#E85065",
    defaultBlur: 20,
    defaultDuration: 980,
    defaultTwoTone: true,
  },
  {
    id: 18,
    slug: "raindrop-storm",
    name: "19 · Raindrop Storm",
    tagline: "36 heavy raindrop blobs merging mid-air into a solid flood",
    category: "Drip",
    defaultColor: "#132F7A",
    defaultEcho: "#3A86FE",
    defaultBlur: 20,
    defaultDuration: 1260,
    defaultTwoTone: true,
  },
  {
    id: 19,
    slug: "ripple-ring-melt",
    name: "20 · Ripple Ring Melt",
    tagline: "Concentric liquid shockwaves fusing solid then dissolving out",
    category: "Splash",
    defaultColor: "#4A1220",
    defaultEcho: "#E6A93F",
    defaultBlur: 19,
    defaultDuration: 1180,
    defaultTwoTone: true,
  },
];

// Deterministic pseudo-random helper so scrubbing is 100% repeatable frame-for-frame
function hash(i: number, seed = 1) {
  const x = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  if (r <= 0.5) return;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function pill(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  r: number
) {
  if (r <= 0.5) return;
  ctx.beginPath();
  ctx.lineWidth = r * 2;
  ctx.lineCap = "round";
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

/**
 * Draws a single solid-color gooey liquid layer for any of the 20 variants
 * onto a Canvas 2D context at normalized progress `t` in [0, 1].
 * The SVG feGaussianBlur + feColorMatrix gooey filter turns overlapping shapes
 * into sticky, glossy Hello Monday metaball liquid!
 */
export function drawGooeyVariantLayer(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variantId: number,
  tRaw: number,
  color: string,
  holdPct: number,
  intensity = 1 // wave/droplet multiplier from UI slider
) {
  ctx.clearRect(0, 0, w, h);
  const t = Math.max(0, Math.min(1, tRaw));
  if (t <= 0.002 || t >= 0.998) return;

  const holdHalf = Math.min(0.18, (holdPct / 100) * 0.5);
  const enterEnd = Math.max(0.26, 0.5 - holdHalf);
  const exitStart = Math.min(0.74, 0.5 + holdHalf);

  const eIn = easeInOutCubic(Math.min(1, t / enterEnd));
  const eOut = t <= exitStart ? 0 : easeInOutCubic(Math.min(1, (t - exitStart) / (1 - exitStart)));
  const isHold = t >= enterEnd && t <= exitStart;

  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  // Guaranteed full-bleed solid coverage during hold beat (padded beyond blur radius)
  const pad = 70;
  if (isHold) {
    ctx.fillRect(-pad, -pad, w + pad * 2, h + pad * 2);
    return;
  }

  const diag = Math.hypot(w, h);
  const waveScale = 0.6 + intensity * 0.6;

  switch (variantId) {
    // 01 · Hello Monday Wave (bottom -> top)
    case 0: {
      const topY = h + pad - (h + pad * 2.4) * eIn;
      const botY = eOut > 0 ? h + pad - (h + pad * 2.4) * eOut : h + pad;
      const amp = Math.min(w, h) * 0.1 * waveScale;
      const activeIn = Math.sin(eIn * Math.PI);
      const activeOut = Math.sin(eOut * Math.PI);

      ctx.beginPath();
      const steps = 28;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -pad + (w + pad * 2) * u;
        const y =
          topY +
          (Math.sin(u * Math.PI * 3 + t * 5) * amp +
            Math.cos(u * Math.PI * 5 - t * 3.2) * amp * 0.45) *
            activeIn;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const u = i / steps;
        const x = -pad + (w + pad * 2) * u;
        const y =
          botY +
          (Math.sin(u * Math.PI * 3.5 - t * 4.5) * amp +
            Math.cos(u * Math.PI * 6 + t * 2.8) * amp * 0.4) *
            activeOut;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      // Sticky metaball droplets leading/trailing
      for (let i = 0; i < 12; i++) {
        const u = (i + 0.5) / 12 + (hash(i, 1) - 0.5) * 0.05;
        const x = w * u;
        if (activeIn > 0.05) {
          const r = (18 + hash(i, 2) * 34) * activeIn * waveScale;
          const dy = -(20 + hash(i, 3) * 90) * activeIn;
          circle(ctx, x, topY + dy, r);
        }
        if (activeOut > 0.05) {
          const r = (16 + hash(i, 4) * 32) * activeOut * waveScale;
          const dy = (20 + hash(i, 5) * 95) * activeOut;
          circle(ctx, x, botY + dy, r);
        }
      }
      break;
    }

    // 02 · Sticky Paint Drip (top -> bottom icicles)
    case 1: {
      const cols = 13;
      const colW = (w + pad * 2) / cols;
      for (let i = 0; i < cols; i++) {
        const delay = hash(i, 10) * 0.34;
        const pIn = easeInOutCubic(Math.max(0, Math.min(1, (eIn - delay * 0.45) / (1 - delay * 0.45))));
        const pOut =
          eOut <= 0
            ? 0
            : easeInOutCubic(Math.max(0, Math.min(1, (eOut - delay * 0.4) / (1 - delay * 0.4))));
        const x = -pad + colW * (i + 0.5);
        const yStart = -pad + (h + pad * 2.4) * pOut;
        const yEnd = -pad + (h + pad * 2.4) * pIn;
        if (yEnd > yStart) {
          pill(ctx, x, yStart, x, yEnd, colW * 0.58);
          // Heavy rounded drip head
          if (pIn > 0.04 && pIn < 0.96) {
            circle(ctx, x, yEnd + 18 * Math.sin(pIn * Math.PI), colW * (0.48 + hash(i, 11) * 0.25));
          }
          if (pOut > 0.05 && pOut < 0.92) {
            circle(ctx, x, yStart - 36 * Math.sin(pOut * Math.PI), colW * 0.34 * Math.sin(pOut * Math.PI));
          }
        }
      }
      break;
    }

    // 03 · Side Splash Wipe (left -> right)
    case 2: {
      const leadX = -pad + (w + pad * 2.4) * eIn;
      const trailX = eOut > 0 ? -pad + (w + pad * 2.4) * eOut : -pad;
      const amp = Math.min(w, h) * 0.12 * waveScale;
      const aIn = Math.sin(eIn * Math.PI);
      const aOut = Math.sin(eOut * Math.PI);

      ctx.beginPath();
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = -pad + (h + pad * 2) * u;
        const x = leadX + Math.sin(u * Math.PI * 3.2 + t * 6) * amp * aIn;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const u = i / steps;
        const y = -pad + (h + pad * 2) * u;
        const x = trailX + Math.cos(u * Math.PI * 3.5 - t * 5) * amp * aOut;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 12; i++) {
        const y = h * ((i + 0.5) / 12);
        if (aIn > 0.05) {
          circle(ctx, leadX + (25 + hash(i, 20) * 110) * aIn, y, (16 + hash(i, 21) * 32) * aIn);
        }
        if (aOut > 0.05) {
          circle(ctx, trailX - (25 + hash(i, 22) * 100) * aOut, y, (14 + hash(i, 23) * 30) * aOut);
        }
      }
      break;
    }

    // 04 · Reverse Whip Tide (right -> left)
    case 3: {
      const leadX = w + pad - (w + pad * 2.4) * eIn;
      const trailX = eOut > 0 ? w + pad - (w + pad * 2.4) * eOut : w + pad;
      const amp = Math.min(w, h) * 0.14 * waveScale;
      const aIn = Math.sin(eIn * Math.PI);
      const aOut = Math.sin(eOut * Math.PI);

      ctx.beginPath();
      const steps = 26;
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const y = -pad + (h + pad * 2) * u;
        // Center leads out of the curved right-edge nav!
        const bow = Math.sin(u * Math.PI) * amp * 1.4;
        const x = leadX - (bow + Math.sin(u * Math.PI * 4 - t * 6) * amp * 0.5) * aIn;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let i = steps; i >= 0; i--) {
        const u = i / steps;
        const y = -pad + (h + pad * 2) * u;
        const bow = Math.sin(u * Math.PI) * amp * 1.2;
        const x = trailX - (bow + Math.cos(u * Math.PI * 3 + t * 5) * amp * 0.45) * aOut;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < 10; i++) {
        const y = h * ((i + 0.5) / 10);
        if (aIn > 0.05) circle(ctx, leadX - (30 + hash(i, 30) * 115) * aIn, y, (18 + hash(i, 31) * 32) * aIn);
        if (aOut > 0.05) circle(ctx, trailX + (30 + hash(i, 32) * 95) * aOut, y, (16 + hash(i, 33) * 28) * aOut);
      }
      break;
    }

    // 05 · Center Ink Splash (radial blot + orbiting satellite droplets)
    case 4: {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = diag * 0.62;
      const rOuter = maxR * eIn;
      const rInner = maxR * eOut;
      const aIn = Math.sin(eIn * Math.PI);
      const aOut = Math.sin(eOut * Math.PI);

      if (eOut <= 0.001) {
        circle(ctx, cx, cy, rOuter);
        for (let i = 0; i < 18; i++) {
          const ang = (i / 18) * Math.PI * 2 + t * 1.6;
          const dist = rOuter * (0.72 + hash(i, 40) * 0.45);
          const br = (22 + hash(i, 41) * 44) * aIn * waveScale;
          circle(ctx, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, br);
        }
      } else {
        // Flooded canvas with expanding gooey hole punched out from center!
        ctx.fillRect(-pad, -pad, w + pad * 2, h + pad * 2);
        ctx.globalCompositeOperation = "destination-out";
        circle(ctx, cx, cy, rInner);
        for (let i = 0; i < 16; i++) {
          const ang = (i / 16) * Math.PI * 2 - t * 1.4;
          const dist = rInner * (0.75 + hash(i, 42) * 0.35);
          const br = (24 + hash(i, 43) * 42) * aOut * waveScale;
          circle(ctx, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, br);
        }
        ctx.globalCompositeOperation = "source-over";
      }
      break;
    }

    // 06 · Dual Pincer Crush (left & right walls collide then pull apart)
    case 5: {
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const reach = (w * 0.5 + pad) * prog;
      const a = Math.sin(prog * Math.PI);
      ctx.fillRect(-pad, -pad, reach + pad, h + pad * 2);
      ctx.fillRect(w - reach, -pad, reach + pad, h + pad * 2);
      for (let i = 0; i < 10; i++) {
        const y = h * ((i + 0.5) / 10);
        const r = (24 + hash(i, 50) * 44) * a * waveScale;
        const j = (15 + hash(i, 51) * 70) * a;
        circle(ctx, reach + j, y, r);
        circle(ctx, w - reach - j, y, r);
      }
      break;
    }

    // 07 · Top & Bottom Jaws
    case 6: {
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const reach = (h * 0.5 + pad) * prog;
      const a = Math.sin(prog * Math.PI);
      ctx.fillRect(-pad, -pad, w + pad * 2, reach + pad);
      ctx.fillRect(-pad, h - reach, w + pad * 2, reach + pad);
      for (let i = 0; i < 12; i++) {
        const x = w * ((i + 0.5) / 12);
        const r = (22 + hash(i, 60) * 42) * a * waveScale;
        const j = (18 + hash(i, 61) * 65) * a;
        circle(ctx, x, reach + j, r);
        circle(ctx, x, h - reach - j, r);
      }
      break;
    }

    // 08 · Four-Corner Flood
    case 7: {
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const maxR = diag * 0.62;
      const r = maxR * prog;
      const corners = [
        [0, 0],
        [w, 0],
        [0, h],
        [w, h],
      ];
      corners.forEach(([cx, cy], idx) => {
        circle(ctx, cx, cy, r * (0.94 + hash(idx, 70) * 0.14));
      });
      const a = Math.sin(prog * Math.PI);
      for (let i = 0; i < 12; i++) {
        const [cx, cy] = corners[i % 4];
        const dx = w * 0.5 - cx;
        const dy = h * 0.5 - cy;
        const frac = (0.35 + hash(i, 71) * 0.55) * prog;
        circle(
          ctx,
          cx + dx * frac + (hash(i, 72) - 0.5) * 140 * a,
          cy + dy * frac + (hash(i, 73) - 0.5) * 140 * a,
          (22 + hash(i, 74) * 42) * a
        );
      }
      break;
    }

    // 09 · Diagonal Slash Pour (45° corner-to-corner)
    case 8: {
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-Math.PI / 4);
      const span = diag + pad * 2;
      const lead = -span * 0.55 + span * 1.15 * eIn;
      const trail = eOut > 0 ? -span * 0.55 + span * 1.15 * eOut : -span * 0.6;
      ctx.fillRect(trail, -span * 0.6, Math.max(0, lead - trail), span * 1.2);
      const aIn = Math.sin(eIn * Math.PI);
      const aOut = Math.sin(eOut * Math.PI);
      for (let i = 0; i < 14; i++) {
        const y = -span * 0.45 + (span * 0.9 * i) / 13;
        if (aIn > 0.05) circle(ctx, lead + (20 + hash(i, 80) * 90) * aIn, y, (20 + hash(i, 81) * 34) * aIn);
        if (aOut > 0.05) circle(ctx, trail - (20 + hash(i, 82) * 85) * aOut, y, (18 + hash(i, 83) * 32) * aOut);
      }
      ctx.restore();
      break;
    }

    // 10 · Liquid Vortex Swirl (24 spiraling metaballs)
    case 9: {
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const count = 24;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 4 + t * Math.PI * 2.4;
        const orbit = diag * 0.55 * (1 - prog * 0.82) * (0.35 + (i / count) * 0.7);
        const r = Math.max(0, (diag * 0.24) * Math.pow(prog, 0.85) * (0.55 + hash(i, 90) * 0.65));
        circle(ctx, cx + Math.cos(ang) * orbit, cy + Math.sin(ang) * orbit, r);
      }
      circle(ctx, cx, cy, diag * 0.6 * Math.pow(prog, 1.4));
      break;
    }

    // 11 · Bubble Foam Rise (42 rising bubbles fusing into a wall)
    case 10: {
      const count = 42;
      for (let i = 0; i < count; i++) {
        const x = w * hash(i, 100);
        const speedMult = 0.72 + hash(i, 101) * 0.65;
        const pIn = Math.min(1, eIn * speedMult * 1.15);
        const pOut = Math.min(1, eOut * speedMult * 1.15);
        const y = h + 120 - (h + 280) * (eOut > 0 ? pOut : pIn * 0.72 + hash(i, 102) * 0.35);
        const swell = eOut > 0 ? Math.max(0, 1 - pOut) : Math.sin(Math.min(1, pIn) * Math.PI * 0.5);
        const r = (48 + hash(i, 103) * 95) * swell * waveScale;
        circle(ctx, x, y, r);
      }
      if (eIn > 0.72 && eOut < 0.28) {
        const fillP = eOut > 0 ? 1 - eOut / 0.28 : (eIn - 0.72) / 0.28;
        circle(ctx, w * 0.5, h * 0.5, diag * 0.62 * fillP);
      }
      break;
    }

    // 12 · Melting Pillars (9 thick vertical bars)
    case 11: {
      const cols = 9;
      const colW = (w + pad * 2) / cols;
      for (let i = 0; i < cols; i++) {
        const stg = (i % 3) * 0.14 + hash(i, 110) * 0.12;
        const pIn = easeInOutCubic(Math.max(0, Math.min(1, (eIn - stg * 0.5) / (1 - stg * 0.5))));
        const pOut =
          eOut <= 0 ? 0 : easeInOutCubic(Math.max(0, Math.min(1, (eOut - stg * 0.45) / (1 - stg * 0.45))));
        const x = -pad + colW * (i + 0.5);
        const top = -pad + (h + pad * 2.4) * pOut;
        const bot = -pad + (h + pad * 2.4) * pIn;
        if (bot > top) {
          pill(ctx, x, top, x, bot, colW * 0.56);
        }
      }
      break;
    }

    // 13 · Venetian Goo Blinds (7 horizontal swelling ribbons)
    case 12: {
      const rows = 7;
      const rowH = (h + pad * 2) / rows;
      const prog = eOut > 0 ? 1 - eOut : eIn;
      for (let i = 0; i < rows; i++) {
        const stg = (i / rows) * 0.22;
        const lp = easeInOutCubic(Math.max(0, Math.min(1, (prog - stg * 0.5) / (1 - stg * 0.5))));
        const cy = -pad + rowH * (i + 0.5);
        const halfH = rowH * 0.62 * lp;
        if (halfH > 1) {
          ctx.fillRect(-pad, cy - halfH, w + pad * 2, halfH * 2);
          const a = Math.sin(lp * Math.PI);
          for (let j = 0; j < 5; j++) {
            const bx = w * ((j + 0.5) / 5) + Math.sin(t * 5 + i + j) * 40;
            circle(ctx, bx, cy, rowH * 0.45 * a);
          }
        }
      }
      break;
    }

    // 14 · Paw-Cluster Burst (1 main paw pad + 4 toe beans swelling full-screen!)
    case 13: {
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const cx = w * 0.5;
      const cy = h * 0.54;
      const unit = Math.min(w, h) * 0.22;
      const spread = 1 - prog * 0.35;
      const grow = Math.pow(prog, 0.85) * diag * 0.46;

      // Main metacarpal paw pad
      circle(ctx, cx, cy + unit * 0.35 * spread, grow * 1.15);
      // 4 playful toe beans arched above!
      const toes = [
        [-1.08, -0.32],
        [-0.4, -0.82],
        [0.4, -0.82],
        [1.08, -0.32],
      ];
      toes.forEach(([tx, ty], idx) => {
        const d = idx * 0.05;
        const tp = Math.max(0, Math.min(1, (prog - d) / (1 - d)));
        circle(
          ctx,
          cx + tx * unit * 1.35 * spread,
          cy + ty * unit * 1.25 * spread,
          Math.pow(tp, 0.85) * diag * 0.34
        );
      });
      break;
    }

    // 15 · Cellular Mitosis Grid (5x3 living jelly cells)
    case 14: {
      const cols = 5;
      const rows = 3;
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const cellW = w / cols;
      const cellH = h / rows;
      const maxR = Math.hypot(cellW, cellH) * 0.68;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const stg = hash(idx, 140) * 0.28;
          const lp = easeInOutCubic(Math.max(0, Math.min(1, (prog - stg * 0.5) / (1 - stg * 0.5))));
          const wobbleX = Math.sin(t * 6 + idx) * 24 * Math.sin(lp * Math.PI);
          const wobbleY = Math.cos(t * 5 + idx) * 24 * Math.sin(lp * Math.PI);
          circle(ctx, cellW * (c + 0.5) + wobbleX, cellH * (r + 0.5) + wobbleY, maxR * lp);
        }
      }
      break;
    }

    // 16 · Corner Whip Arc (giant swinging pendulum stroke from bottom-right)
    case 15: {
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const ox = w * 1.05;
      const oy = h * 1.05;
      const steps = 14;
      for (let i = 0; i < steps; i++) {
        const u = i / (steps - 1);
        const sweep = -Math.PI * 0.5 - Math.PI * 0.55 * prog;
        const ang = -Math.PI * 0.45 + (sweep + Math.PI * 0.45) * u;
        const dist = diag * (0.18 + u * 0.85);
        const r = diag * 0.24 * prog * (0.65 + u * 0.5);
        circle(ctx, ox + Math.cos(ang) * dist, oy + Math.sin(ang) * dist, r);
      }
      circle(ctx, w * 0.5, h * 0.5, diag * 0.58 * Math.pow(prog, 1.8));
      break;
    }

    // 17 · Heavy Honey Pour (ultra-thick slow viscous curtain)
    case 16: {
      const cols = 7;
      const colW = (w + pad * 2) / cols;
      for (let i = 0; i < cols; i++) {
        const phase = Math.sin(i * 1.9) * 0.14 + 0.14;
        const pIn = easeOutCubic(Math.max(0, Math.min(1, (eIn - phase * 0.5) / (1 - phase * 0.5))));
        const pOut =
          eOut <= 0
            ? 0
            : easeInOutCubic(Math.max(0, Math.min(1, (eOut - phase * 0.4) / (1 - phase * 0.4))));
        const x = -pad + colW * (i + 0.5);
        const yTop = -pad + (h + pad * 2.5) * pOut;
        const yBot = -pad + (h + pad * 2.5) * pIn;
        if (yBot > yTop) {
          pill(ctx, x, yTop, x, yBot, colW * 0.64);
          const a = Math.sin(pIn * Math.PI);
          if (a > 0.05) circle(ctx, x, yBot + 42 * a, colW * 0.48 * a);
        }
      }
      break;
    }

    // 18 · Elastic Slingshot (stretched bow snapping from right edge)
    case 17: {
      const leadX = w + pad - (w + pad * 2.5) * eIn;
      const trailX = eOut > 0 ? w + pad - (w + pad * 2.5) * eOut : w + pad;
      const bowIn = Math.sin(eIn * Math.PI) * w * 0.28 * waveScale;
      const bowOut = Math.sin(eOut * Math.PI) * w * 0.25 * waveScale;

      ctx.beginPath();
      ctx.moveTo(leadX, -pad);
      ctx.quadraticCurveTo(leadX - bowIn, h * 0.5, leadX, h + pad);
      ctx.lineTo(trailX, h + pad);
      ctx.quadraticCurveTo(trailX - bowOut, h * 0.5, trailX, -pad);
      ctx.closePath();
      ctx.fill();

      const aIn = Math.sin(eIn * Math.PI);
      const aOut = Math.sin(eOut * Math.PI);
      if (aIn > 0.05) {
        circle(ctx, leadX - bowIn * 0.72, h * 0.5, 52 * aIn);
        circle(ctx, leadX - bowIn * 0.45, h * 0.28, 34 * aIn);
        circle(ctx, leadX - bowIn * 0.45, h * 0.72, 34 * aIn);
      }
      if (aOut > 0.05) {
        circle(ctx, trailX + bowOut * 0.5, h * 0.5, 44 * aOut);
      }
      break;
    }

    // 19 · Raindrop Storm (36 oversized falling drops)
    case 18: {
      const count = 36;
      for (let i = 0; i < count; i++) {
        const x = w * hash(i, 180);
        const startY = -180 - hash(i, 181) * h * 0.6;
        const endY = h + 220 + hash(i, 182) * h * 0.4;
        const p = eOut > 0 ? 0.55 + eOut * 0.45 : eIn * 0.65;
        const y = startY + (endY - startY) * p;
        const sizeBoost = eOut > 0 ? Math.max(0, 1 - eOut * 1.1) : Math.min(1, eIn * 1.4);
        const r = (52 + hash(i, 183) * 88) * sizeBoost * waveScale;
        pill(ctx, x, y - r * 0.6, x, y + r * 0.6, r * 0.85);
      }
      if (eIn > 0.65 && eOut < 0.35) {
        const cover = eOut > 0 ? 1 - eOut / 0.35 : (eIn - 0.65) / 0.35;
        ctx.fillRect(-pad, -pad, w + pad * 2, (h + pad * 2) * cover);
      }
      break;
    }

    // 20 · Ripple Ring Melt (concentric shockwave rings fusing solid)
    case 19:
    default: {
      const cx = w * 0.5;
      const cy = h * 0.5;
      const prog = eOut > 0 ? 1 - eOut : eIn;
      const rings = 4;
      for (let rIdx = 0; rIdx < rings; rIdx++) {
        const ringP = Math.max(0, Math.min(1, prog * 1.35 - rIdx * 0.14));
        const radius = diag * 0.58 * ringP;
        const thickness = (diag * 0.14) * prog;
        if (radius > 1 && thickness > 1) {
          ctx.beginPath();
          ctx.lineWidth = thickness * 2;
          ctx.arc(cx, cy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      circle(ctx, cx, cy, diag * 0.36 * prog);
      const a = Math.sin(prog * Math.PI);
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * Math.PI * 2 + t * 2;
        const dist = diag * 0.42 * prog;
        circle(ctx, cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist, (26 + hash(i, 190) * 32) * a);
      }
      break;
    }
  }
}

