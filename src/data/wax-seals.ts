export interface WaxSealOption {
  id: string;
  num: string;
  name: string;
  subtitle: string;
  bestFor: string;
  photoSrc: string;
  svgColorSrc: string;
  svgDieSrc: string;
  pourSeed: number;
}

export const OFFICIAL_WAX_SEAL_ID = "topographic-wood-ring" as const;
export const OFFICIAL_WAX_SEAL_SVG = "/images/wax-seals/seal-07.svg" as const;
export const OFFICIAL_WAX_SEAL_DIE_SVG = "/images/wax-seals/seal-07-die.svg" as const;

export const WAX_SEAL_OPTIONS: WaxSealOption[] = [
  {
    id: "classic-heirloom-paw",
    num: "01",
    name: "Classic Heirloom Paw",
    subtitle: "Organic poured gold rim · single recessed bevel ring · centered dog paw",
    bestFor: "Signature gift wrap & envelope seal — cleanest at 25mm and 30mm",
    photoSrc: "/images/wax-seals/seal-01.jpg",
    svgColorSrc: "/images/wax-seals/seal-01.svg",
    svgDieSrc: "/images/wax-seals/seal-01-die.svg",
    pourSeed: 1,
  },
  {
    id: "botanical-olive-wreath",
    num: "02",
    name: "Botanical Olive Wreath",
    subtitle: "Symmetrical laurel branches curving around a recessed center paw",
    bestFor: "Sympathy notes, vet clinic handoff envelopes & kraft gift parcels",
    photoSrc: "/images/wax-seals/seal-02.jpg",
    svgColorSrc: "/images/wax-seals/seal-02.svg",
    svgDieSrc: "/images/wax-seals/seal-02-die.svg",
    pourSeed: 2,
  },
  {
    id: "lp-monogram-crest",
    num: "03",
    name: "LP Monogram & Paw Crest",
    subtitle: "Double rim · classic serif L & P flanking an elevated paw & atelier bar",
    bestFor: "Luxury boxes, satin ribbon intersections & brand stationery",
    photoSrc: "/images/wax-seals/seal-03.jpg",
    svgColorSrc: "/images/wax-seals/seal-03.svg",
    svgDieSrc: "/images/wax-seals/seal-03-die.svg",
    pourSeed: 3,
  },
  {
    id: "heart-pad-beaded",
    num: "04",
    name: "Heart-Pad Memorial Paw",
    subtitle: "Sculpted heart center pad encircled by a delicate 28-pearl beaded ring",
    bestFor: "Family keepsake parcels, fur vial boxes & pet memorial gifts",
    photoSrc: "/images/wax-seals/seal-04.jpg",
    svgColorSrc: "/images/wax-seals/seal-04.svg",
    svgDieSrc: "/images/wax-seals/seal-04-die.svg",
    pourSeed: 4,
  },
  {
    id: "workshop-perimeter-ring",
    num: "05",
    name: "Schaumburg Workshop Ring",
    subtitle: "Arched LASTING PAWS · SCHAUMBURG IL typography around a bold center paw",
    bestFor: "30mm–35mm brass stamp dies, shipping tissue & local vet clinic kits",
    photoSrc: "/images/wax-seals/seal-05.jpg",
    svgColorSrc: "/images/wax-seals/seal-05.svg",
    svgDieSrc: "/images/wax-seals/seal-05-die.svg",
    pourSeed: 5,
  },
  {
    id: "starburst-halo-paw",
    num: "06",
    name: "Starburst Halo Paw",
    subtitle: "16-point engraved celestial sunburst rays inside a vintage coin border",
    bestFor: "High-contrast metallic gold wax & holiday ornament packaging",
    photoSrc: "/images/wax-seals/seal-06.jpg",
    svgColorSrc: "/images/wax-seals/seal-06.svg",
    svgDieSrc: "/images/wax-seals/seal-06-die.svg",
    pourSeed: 6,
  },
  {
    id: "topographic-wood-ring",
    num: "07",
    name: "Topographic Wood-Ring Paw",
    subtitle: "Organic concentric timber growth rings echoing Lasting Paws wrap paper",
    bestFor: "Signature brand identity seal matching dark woodgrain wrapping paper",
    photoSrc: "/images/wax-seals/seal-07.jpg",
    svgColorSrc: "/images/wax-seals/seal-07.svg",
    svgDieSrc: "/images/wax-seals/seal-07-die.svg",
    pourSeed: 7,
  },
  {
    id: "winged-memorial-paw",
    num: "08",
    name: "Winged Memorial Paw",
    subtitle: "Minimalist layered angel wings cradling a centered paw inside double rings",
    bestFor: "Rainbow Bridge tributes, condolence cards & heirloom keepsake frames",
    photoSrc: "/images/wax-seals/seal-08.jpg",
    svgColorSrc: "/images/wax-seals/seal-08.svg",
    svgDieSrc: "/images/wax-seals/seal-08-die.svg",
    pourSeed: 8,
  },
  {
    id: "octagonal-signet-paw",
    num: "09",
    name: "Octagonal Signet Paw",
    subtitle: "Architectural 8-sided beveled signet impression pressed into molten wax",
    bestFor: "Modern flat-corner brand alignment, wax stickers & leather tags",
    photoSrc: "/images/wax-seals/seal-09.jpg",
    svgColorSrc: "/images/wax-seals/seal-09.svg",
    svgDieSrc: "/images/wax-seals/seal-09-die.svg",
    pourSeed: 9,
  },
  {
    id: "atelier-crest-seal",
    num: "10",
    name: "Hand-Engraved Atelier Seal",
    subtitle: "Double-struck rim · upper paw · hairline rule · LASTING PAWS · HAND ENGRAVED",
    bestFor: "Certificate of authenticity, proof folders & 30mm+ brass stamps",
    photoSrc: "/images/wax-seals/seal-10.jpg",
    svgColorSrc: "/images/wax-seals/seal-10.svg",
    svgDieSrc: "/images/wax-seals/seal-10-die.svg",
    pourSeed: 10,
  },
];

/** Builds a smooth closed organic hand-poured molten wax blob path centered at (200, 200). */
function buildWaxBlobPath(seed: number, baseR = 172): string {
  const pts: [number, number][] = [];
  const N = 64;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const r =
      seed === 7
        ? baseR -
          11 +
          Math.cos(a * 7 - 0.1) * 6.8 +
          Math.sin(a * 3 + 0.5) * 3.2 +
          Math.cos(a * 5 - 0.9) * 2.4 +
          Math.sin(a * 2 - 0.3) * 1.8
        : baseR +
          Math.sin(a * 3 + seed * 1.1) * 9.5 +
          Math.cos(a * 5 - seed * 0.7) * 6.2 +
          Math.sin(a * 7 + seed * 2.3) * 3.8 +
          Math.cos(a * 2 + seed * 1.7) * 5.4;
    pts.push([200 + Math.cos(a) * r, 200 + Math.sin(a) * r]);
  }
  // Smooth closed quadratic Catmull-Rom-style path via midpoints
  const mid = (p1: [number, number], p2: [number, number]): [number, number] => [
    (p1[0] + p2[0]) / 2,
    (p1[1] + p2[1]) / 2,
  ];
  const start = mid(pts[N - 1], pts[0]);
  const segs: string[] = [`M ${start[0].toFixed(2)} ${start[1].toFixed(2)}`];
  for (let i = 0; i < N; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % N];
    const m = mid(curr, next);
    segs.push(`Q ${curr[0].toFixed(2)} ${curr[1].toFixed(2)} ${m[0].toFixed(2)} ${m[1].toFixed(2)}`);
  }
  segs.push("Z");
  return segs.join(" ");
}

/** Crisp classic dog paw print paths centered at (cx, cy) scaled by `s` (default 1 = ~120px wide). */
function pawGroupMarkup(cx: number, cy: number, s: number, fill: string, heartPad = false): string {
  const padPath = heartPad
    ? `M 0 38 C -30 22 -42 -2 -28 -18 C -17 -30 -3 -20 0 -10 C 3 -20 17 -30 28 -18 C 42 -2 30 22 0 38 Z`
    : `M 0 -14 C 15 -14 23 -3 30 9 C 37 21 30 34 17 34 C 9 34 5 30 0 30 C -5 30 -9 34 -17 34 C -30 34 -37 21 -30 9 C -23 -3 -15 -14 0 -14 Z`;

  return `
    <g transform="translate(${cx}, ${cy}) scale(${s})" fill="${fill}">
      <path d="${padPath}" />
      <ellipse cx="-38" cy="-16" rx="11.5" ry="16" transform="rotate(-24 -38 -16)" />
      <ellipse cx="-14" cy="-35" rx="11.5" ry="17" transform="rotate(-8 -14 -35)" />
      <ellipse cx="14" cy="-35" rx="11.5" ry="17" transform="rotate(8 14 -35)" />
      <ellipse cx="38" cy="-16" rx="11.5" ry="16" transform="rotate(24 38 -16)" />
    </g>`;
}

/** Builds a regular octagon path centered at (200, 200) with radius `r`. */
function octagonPath(r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const px = 200 + Math.cos(a) * r;
    const py = 200 + Math.sin(a) * r;
    pts.push(`${i === 0 ? "M" : "L"} ${px.toFixed(2)} ${py.toFixed(2)}`);
  }
  return pts.join(" ") + " Z";
}

/** Generates the unique inner stamp motif markup for each of the 10 designs. */
function buildMotifMarkup(id: string, ink: string, uid: string): string {
  switch (id) {
    case "classic-heirloom-paw":
      return `
        <circle cx="200" cy="200" r="124" fill="none" stroke="${ink}" stroke-width="5.5" />
        <circle cx="200" cy="200" r="113" fill="none" stroke="${ink}" stroke-width="1.8" opacity="0.65" />
        ${pawGroupMarkup(200, 206, 1.38, ink)}
      `;

    case "botanical-olive-wreath": {
      const leaves: string[] = [];
      const angles = [-142, -124, -106, -88, -70, -52, -34];
      for (const deg of angles) {
        for (const side of [-1, 1]) {
          const rad = ((side === 1 ? deg : 180 - deg) * Math.PI) / 180;
          const bx = 200 + Math.cos(rad) * 102;
          const by = 200 - Math.sin(rad) * 102;
          // Outer & inner paired olive leaves
          const rotOut = (side === 1 ? -deg + 42 : deg + 138);
          const rotIn = (side === 1 ? -deg - 38 : deg + 218);
          leaves.push(
            `<ellipse cx="${(bx + Math.cos(rad) * 11).toFixed(1)}" cy="${(by - Math.sin(rad) * 11).toFixed(1)}" rx="12" ry="4.8" transform="rotate(${rotOut.toFixed(1)} ${(bx + Math.cos(rad) * 11).toFixed(1)} ${(by - Math.sin(rad) * 11).toFixed(1)})" fill="${ink}" />`,
            `<ellipse cx="${(bx - Math.cos(rad) * 10).toFixed(1)}" cy="${(by + Math.sin(rad) * 10).toFixed(1)}" rx="10.5" ry="4.4" transform="rotate(${rotIn.toFixed(1)} ${(bx - Math.cos(rad) * 10).toFixed(1)} ${(by + Math.sin(rad) * 10).toFixed(1)})" fill="${ink}" />`
          );
        }
      }
      return `
        <circle cx="200" cy="200" r="128" fill="none" stroke="${ink}" stroke-width="4" />
        <path d="M 198 302 A 102 102 0 0 1 134 120" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" />
        <path d="M 202 302 A 102 102 0 0 0 266 120" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round" />
        ${leaves.join("\n")}
        <circle cx="200" cy="303" r="5" fill="${ink}" />
        <path d="M 184 313 Q 200 301 216 313" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round" />
        ${pawGroupMarkup(200, 204, 1.06, ink)}
      `;
    }

    case "lp-monogram-crest":
      return `
        <circle cx="200" cy="200" r="126" fill="none" stroke="${ink}" stroke-width="5" />
        <circle cx="200" cy="200" r="115" fill="none" stroke="${ink}" stroke-width="2" />
        ${pawGroupMarkup(200, 146, 0.66, ink)}
        <line x1="126" y1="184" x2="274" y2="184" stroke="${ink}" stroke-width="2.4" />
        <text x="158" y="256" text-anchor="middle" fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="82" letter-spacing="4">L</text>
        <text x="242" y="256" text-anchor="middle" fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="82" letter-spacing="4">P</text>
        <circle cx="200" cy="228" r="4.5" fill="${ink}" />
        <line x1="146" y1="274" x2="254" y2="274" stroke="${ink}" stroke-width="2" />
      `;

    case "heart-pad-beaded": {
      const beads: string[] = [];
      const count = 32;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const bx = 200 + Math.cos(a) * 116;
        const by = 200 + Math.sin(a) * 116;
        beads.push(`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="4.4" fill="${ink}" />`);
      }
      return `
        <circle cx="200" cy="200" r="128" fill="none" stroke="${ink}" stroke-width="3.6" />
        ${beads.join("\n")}
        <circle cx="200" cy="200" r="103" fill="none" stroke="${ink}" stroke-width="1.8" />
        ${pawGroupMarkup(200, 206, 1.32, ink, true)}
      `;
    }

    case "workshop-perimeter-ring":
      return `
        <defs>
          <path id="${uid}-topArc" d="M 96 200 A 104 104 0 0 1 304 200" />
          <path id="${uid}-botArc" d="M 88 200 A 112 112 0 0 0 312 200" />
        </defs>
        <circle cx="200" cy="200" r="130" fill="none" stroke="${ink}" stroke-width="4.5" />
        <circle cx="200" cy="200" r="80" fill="none" stroke="${ink}" stroke-width="2.4" />
        <text fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="22" letter-spacing="4.2">
          <textPath href="#${uid}-topArc" startOffset="50%" text-anchor="middle">LASTING PAWS</textPath>
        </text>
        <text fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="16" letter-spacing="3.5">
          <textPath href="#${uid}-botArc" startOffset="50%" text-anchor="middle">SCHAUMBURG · IL</textPath>
        </text>
        <circle cx="96" cy="200" r="3.6" fill="${ink}" />
        <circle cx="304" cy="200" r="3.6" fill="${ink}" />
        ${pawGroupMarkup(200, 206, 1.05, ink)}
      `;

    case "starburst-halo-paw": {
      const rays: string[] = [];
      const count = 24;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const rIn = i % 2 === 0 ? 78 : 88;
        const rOut = i % 2 === 0 ? 116 : 108;
        const x1 = 200 + Math.cos(a) * rIn;
        const y1 = 200 + Math.sin(a) * rIn;
        const x2 = 200 + Math.cos(a) * rOut;
        const y2 = 200 + Math.sin(a) * rOut;
        rays.push(
          `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${ink}" stroke-width="${i % 2 === 0 ? 3.2 : 1.8}" stroke-linecap="round" />`
        );
      }
      return `
        <circle cx="200" cy="200" r="128" fill="none" stroke="${ink}" stroke-width="4.5" stroke-dasharray="10 6" />
        <circle cx="200" cy="200" r="121" fill="none" stroke="${ink}" stroke-width="2" />
        ${rays.join("\n")}
        ${pawGroupMarkup(200, 206, 1.04, ink)}
      `;
    }

    case "topographic-wood-ring": {
      // High-detail pure-vector topographic woodgrain contour extraction via SDF + Marching Squares.
      // Generates authentic flowing timber growth rings that hug the sculpted paw halo and morph
      // organically outward to the double circular stamp rim — 100% pure <path> vectors (CNC/LightBurn safe).
      const cx = 200;
      const cy = 200;
      const pawCx = 200;
      const pawCy = 207;
      const pawS = 1.12;

      const toeDefs = [
        { x: -38.5, y: -11.5, rx: 11.4, ry: 16.4, rot: -22 },
        { x: -14.2, y: -33.5, rx: 11.8, ry: 18.2, rot: -7 },
        { x: 14.2, y: -33.5, rx: 11.8, ry: 18.2, rot: 7 },
        { x: 38.5, y: -11.5, rx: 11.4, ry: 16.4, rot: 22 },
      ];

      // Polynomial smooth minimum (smin) for organic rounded fillets between toes & pad
      const smin = (a: number, b: number, k: number): number => {
        const h = Math.max(k - Math.abs(a - b), 0) / k;
        return Math.min(a, b) - h * h * k * 0.25;
      };

      // Approximate Euclidean signed distance to a rotated ellipse
      const sdEllipse = (
        px: number,
        py: number,
        ex: number,
        ey: number,
        rx: number,
        ry: number,
        rotDeg: number
      ): number => {
        const dx = px - ex;
        const dy = py - ey;
        const rad = (-rotDeg * Math.PI) / 180;
        const lx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ly = dx * Math.sin(rad) + dy * Math.cos(rad);
        const k0 = Math.hypot(lx / rx, ly / ry);
        if (k0 < 1e-6) return -Math.min(rx, ry);
        const k1 = Math.hypot(lx / (rx * rx), ly / (ry * ry));
        return (k0 * (k0 - 1)) / k1;
      };

      // Smooth signed distance (in 400x400 SVG units) from the entire sculpted paw silhouette
      const sdPaw = (px: number, py: number): number => {
        const lx = (px - pawCx) / pawS;
        const ly = (py - pawCy) / pawS;
        // Main pad: broad sculpted dome with two lower rounded lobes
        let dPad = sdEllipse(lx, ly, 0, 7, 22.5, 20.5, 0);
        dPad = smin(dPad, sdEllipse(lx, ly, -14, 18.5, 17.5, 14.8, -14), 10);
        dPad = smin(dPad, sdEllipse(lx, ly, 14, 18.5, 17.5, 14.8, 14), 10);
        let d = dPad;
        for (const t of toeDefs) {
          const dt = sdEllipse(lx, ly, t.x, t.y, t.rx, t.ry, t.rot);
          d = smin(d, dt, 10.5);
        }
        return d * pawS;
      };

      // Blended topographic timber field:
      // Near the paw -> strictly follows the paw contour halo;
      // Moving outward -> smoothly morphs into organic concentric timber growth rings with natural ripples.
      const topoField = (px: number, py: number): number => {
        const dp = sdPaw(px, py);
        const dx = px - cx;
        const dy = py - cy;
        const r = Math.hypot(dx, dy);
        const a = Math.atan2(dy, dx);
        // Rich organic timber ripples (pronouncing the signature wave pinch above toes & below pad)
        const grainWave =
          Math.sin(a * 2 - 1.55) * 5.6 +
          Math.sin(a * 4 + 0.35) * 4.2 +
          Math.cos(a * 6 - 0.85) * 2.6 +
          Math.sin(a * 3 + 1.2 + r * 0.03) * 2.9 +
          Math.cos(a * 9 + 0.45) * 1.15;
        // Blend weight: 0 right next to paw, rising smoothly to 0.72 near outer rim
        const t = Math.max(0, Math.min(1, (dp - 6.5) / 44));
        const blend = t * t * (3 - 2 * t) * 0.72;
        const warpedR = r - 48 + grainWave;
        return dp * (1 - blend) + warpedR * blend;
      };

      // Marching squares contour extractor over the inner stamp disc (r <= 113)
      const N = 148;
      const minC = 82;
      const maxC = 318;
      const step = (maxC - minC) / N;
      const grid = new Float32Array((N + 1) * (N + 1));
      const radGrid = new Float32Array((N + 1) * (N + 1));
      for (let j = 0; j <= N; j++) {
        const y = minC + j * step;
        for (let i = 0; i <= N; i++) {
          const x = minC + i * step;
          const idx = j * (N + 1) + i;
          grid[idx] = topoField(x, y);
          radGrid[idx] = Math.hypot(x - cx, y - cy);
        }
      }

      const extractContours = (level: number, clipR: number): [number, number][][] => {
        // Collect tiny edge segments inside clipR
        const segs: [[number, number], [number, number]][] = [];
        const interp = (
          x1: number,
          y1: number,
          v1: number,
          x2: number,
          y2: number,
          v2: number
        ): [number, number] => {
          const denom = v2 - v1;
          const t = Math.abs(denom) < 1e-6 ? 0.5 : (level - v1) / denom;
          return [x1 + t * (x2 - x1), y1 + t * (y2 - y1)];
        };

        for (let j = 0; j < N; j++) {
          const y0 = minC + j * step;
          const y1 = y0 + step;
          for (let i = 0; i < N; i++) {
            const i00 = j * (N + 1) + i;
            const i10 = i00 + 1;
            const i11 = i00 + (N + 1) + 1;
            const i01 = i00 + (N + 1);
            // Skip cells completely outside inner stamp circle
            if (
              radGrid[i00] > clipR + 2 &&
              radGrid[i10] > clipR + 2 &&
              radGrid[i11] > clipR + 2 &&
              radGrid[i01] > clipR + 2
            ) {
              continue;
            }
            const v00 = grid[i00];
            const v10 = grid[i10];
            const v11 = grid[i11];
            const v01 = grid[i01];
            const mask =
              (v00 >= level ? 1 : 0) |
              (v10 >= level ? 2 : 0) |
              (v11 >= level ? 4 : 0) |
              (v01 >= level ? 8 : 0);
            if (mask === 0 || mask === 15) continue;

            const x0 = minC + i * step;
            const x1 = x0 + step;
            const eTop = () => interp(x0, y0, v00, x1, y0, v10);
            const eRight = () => interp(x1, y0, v10, x1, y1, v11);
            const eBot = () => interp(x0, y1, v01, x1, y1, v11);
            const eLeft = () => interp(x0, y0, v00, x0, y1, v01);

            const addSeg = (p: [number, number], q: [number, number]) => {
              const mx = (p[0] + q[0]) * 0.5;
              const my = (p[1] + q[1]) * 0.5;
              if (Math.hypot(mx - cx, my - cy) <= clipR) segs.push([p, q]);
            };

            switch (mask) {
              case 1:
              case 14:
                addSeg(eLeft(), eTop());
                break;
              case 2:
              case 13:
                addSeg(eTop(), eRight());
                break;
              case 3:
              case 12:
                addSeg(eLeft(), eRight());
                break;
              case 4:
              case 11:
                addSeg(eRight(), eBot());
                break;
              case 5:
                addSeg(eLeft(), eBot());
                addSeg(eTop(), eRight());
                break;
              case 6:
              case 9:
                addSeg(eTop(), eBot());
                break;
              case 7:
              case 8:
                addSeg(eLeft(), eBot());
                break;
              case 10:
                addSeg(eLeft(), eTop());
                addSeg(eRight(), eBot());
                break;
            }
          }
        }

        // Chain segments into continuous polylines by hashed endpoint keys
        const keyOf = (p: [number, number]) => `${Math.round(p[0] * 20)},${Math.round(p[1] * 20)}`;
        const adj = new Map<string, number[]>();
        for (let idx = 0; idx < segs.length; idx++) {
          const k0 = keyOf(segs[idx][0]);
          const k1 = keyOf(segs[idx][1]);
          if (!adj.has(k0)) adj.set(k0, []);
          if (!adj.has(k1)) adj.set(k1, []);
          adj.get(k0)!.push(idx);
          adj.get(k1)!.push(idx);
        }

        const used = new Uint8Array(segs.length);
        const chains: [number, number][][] = [];

        const extend = (chain: [number, number][], atEnd: boolean) => {
          while (true) {
            const tip = atEnd ? chain[chain.length - 1] : chain[0];
            const candidates = adj.get(keyOf(tip));
            if (!candidates) break;
            let nextIdx = -1;
            for (const c of candidates) {
              if (!used[c]) {
                nextIdx = c;
                break;
              }
            }
            if (nextIdx === -1) break;
            used[nextIdx] = 1;
            const [a, b] = segs[nextIdx];
            const nextPt = keyOf(a) === keyOf(tip) ? b : a;
            if (atEnd) chain.push(nextPt);
            else chain.unshift(nextPt);
          }
        };

        for (let idx = 0; idx < segs.length; idx++) {
          if (used[idx]) continue;
          used[idx] = 1;
          const chain: [number, number][] = [segs[idx][0], segs[idx][1]];
          extend(chain, true);
          extend(chain, false);
          if (chain.length >= 6) chains.push(chain);
        }
        return chains;
      };

      // Convert a polyline into a sleek decimated quadratic Bezier SVG path
      const chainToSvgPath = (pts: [number, number][]): string => {
        const isClosed =
          Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 3;
        // Decimate by ~2x + Laplacian micro-smooth for silky organic curves & compact SVG size
        const sub: [number, number][] = [];
        for (let i = 0; i < pts.length; i += 2) sub.push(pts[i]);
        if (!isClosed && sub[sub.length - 1] !== pts[pts.length - 1]) {
          sub.push(pts[pts.length - 1]);
        }
        if (sub.length < 4) return "";
        const sm: [number, number][] = sub.map((p, i) => {
          if (!isClosed && (i === 0 || i === sub.length - 1)) return p;
          const prev = sub[(i - 1 + sub.length) % sub.length];
          const next = sub[(i + 1) % sub.length];
          return [
            prev[0] * 0.22 + p[0] * 0.56 + next[0] * 0.22,
            prev[1] * 0.22 + p[1] * 0.56 + next[1] * 0.22,
          ];
        });

        if (isClosed) {
          const n = sm.length;
          const m0x = (sm[n - 1][0] + sm[0][0]) * 0.5;
          const m0y = (sm[n - 1][1] + sm[0][1]) * 0.5;
          const d: string[] = [`M ${m0x.toFixed(1)} ${m0y.toFixed(1)}`];
          for (let i = 0; i < n; i++) {
            const c = sm[i];
            const nx = sm[(i + 1) % n];
            d.push(
              `Q ${c[0].toFixed(1)} ${c[1].toFixed(1)} ${((c[0] + nx[0]) * 0.5).toFixed(1)} ${((c[1] + nx[1]) * 0.5).toFixed(1)}`
            );
          }
          d.push("Z");
          return d.join(" ");
        }

        const d: string[] = [`M ${sm[0][0].toFixed(1)} ${sm[0][1].toFixed(1)}`];
        for (let i = 1; i < sm.length - 1; i++) {
          const c = sm[i];
          const nx = sm[i + 1];
          d.push(
            `Q ${c[0].toFixed(1)} ${c[1].toFixed(1)} ${((c[0] + nx[0]) * 0.5).toFixed(1)} ${((c[1] + nx[1]) * 0.5).toFixed(1)}`
          );
        }
        const last = sm[sm.length - 1];
        d.push(`L ${last[0].toFixed(1)} ${last[1].toFixed(1)}`);
        return d.join(" ");
      };

      const contourPaths: string[] = [];
      // Level 0 (6.0): Sculpted outer halo wall closely wrapping the paw toes & pad
      // Levels 1..13: Dense concentric organic timber growth rings (~0.60mm pitch at 30mm CNC scale)
      const levels = [6.0, 12.4, 18.8, 25.2, 31.6, 38.0, 44.4, 50.8, 57.2, 63.6, 70.0, 76.4, 82.8, 89.2];
      for (let li = 0; li < levels.length; li++) {
        const chains = extractContours(levels[li], 112.5);
        const sw = li === 0 ? 3.2 : li % 3 === 1 ? 2.25 : 1.95;
        for (const ch of chains) {
          const d = chainToSvgPath(ch);
          if (d) {
            contourPaths.push(
              `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" />`
            );
          }
        }
      }

      const mainPadD =
        "M 0 -13.5 C 14.5 -13.5 23.5 -2.5 30.5 10.5 C 37.5 23 30 35 17 35 C 9 35 5 30.5 0 30.5 C -5 30.5 -9 35 -17 35 C -30 35 -37.5 23 -30.5 10.5 C -23.5 -2.5 -14.5 -13.5 0 -13.5 Z";

      return `
        <!-- Double concentric recessed stamp rim -->
        <circle cx="200" cy="200" r="127" fill="none" stroke="${ink}" stroke-width="5.2" />
        <circle cx="200" cy="200" r="118.5" fill="none" stroke="${ink}" stroke-width="2.1" />
        <circle cx="200" cy="200" r="113" fill="none" stroke="${ink}" stroke-width="2.6" />
        <!-- True topographic timber growth rings morphing organically from paw silhouette to rim -->
        <g id="${uid}-rings">
          ${contourPaths.join("\n          ")}
        </g>
        <!-- Sculpted embossed paw print walls & subtle inner timber growth knot inside main pad -->
        <g transform="translate(${pawCx}, ${pawCy}) scale(${pawS})" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
          <path d="${mainPadD}" stroke-width="4.2" />
          <path d="M -13 18 C -4 11 9 12 18 19" stroke-width="1.6" />
          <path d="M -6 24.5 C 1 20.5 9 21 15 25" stroke-width="1.4" />
          ${toeDefs
            .map(
              (t) =>
                `<ellipse cx="${t.x}" cy="${t.y}" rx="${t.rx}" ry="${t.ry}" transform="rotate(${t.rot} ${t.x} ${t.y})" stroke-width="4.0" />`
            )
            .join("\n          ")}
        </g>
      `;
    }

    case "winged-memorial-paw":
      return `
        <circle cx="200" cy="200" r="127" fill="none" stroke="${ink}" stroke-width="4.5" />
        <circle cx="200" cy="200" r="117" fill="none" stroke="${ink}" stroke-width="1.8" />
        <!-- Left minimalist memorial wing -->
        <g fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M 142 230 C 110 218 96 184 106 146 C 122 162 136 176 146 196" />
          <path d="M 136 226 C 114 214 108 192 114 168" stroke-width="3.2" />
          <path d="M 138 238 C 118 232 108 218 106 200" stroke-width="2.8" />
        </g>
        <!-- Right minimalist memorial wing -->
        <g fill="none" stroke="${ink}" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M 258 230 C 290 218 304 184 294 146 C 278 162 264 176 254 196" />
          <path d="M 264 226 C 286 214 292 192 286 168" stroke-width="3.2" />
          <path d="M 262 238 C 282 232 292 218 294 200" stroke-width="2.8" />
        </g>
        <circle cx="200" cy="128" r="3.8" fill="${ink}" />
        ${pawGroupMarkup(200, 208, 0.96, ink)}
      `;

    case "octagonal-signet-paw":
      return `
        <path d="${octagonPath(132)}" fill="none" stroke="${ink}" stroke-width="6.5" stroke-linejoin="miter" />
        <path d="${octagonPath(117)}" fill="none" stroke="${ink}" stroke-width="2.2" stroke-linejoin="miter" />
        ${pawGroupMarkup(200, 206, 1.3, ink)}
      `;

    case "atelier-crest-seal":
    default:
      return `
        <defs>
          <path id="${uid}-atelierBot" d="M 98 212 A 104 104 0 0 0 302 212" />
        </defs>
        <circle cx="200" cy="200" r="129" fill="none" stroke="${ink}" stroke-width="5" />
        <circle cx="200" cy="200" r="118" fill="none" stroke="${ink}" stroke-width="1.8" />
        ${pawGroupMarkup(200, 152, 0.72, ink)}
        <line x1="112" y1="196" x2="288" y2="196" stroke="${ink}" stroke-width="2.2" />
        <text x="200" y="232" text-anchor="middle" fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="25" letter-spacing="3.5">LASTING PAWS</text>
        <line x1="132" y1="246" x2="268" y2="246" stroke="${ink}" stroke-width="1.8" />
        <text fill="${ink}" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="13.5" letter-spacing="3">
          <textPath href="#${uid}-atelierBot" startOffset="50%" text-anchor="middle">HAND ENGRAVED</textPath>
        </text>
      `;
  }
}

/**
 * Generates a standalone, print-ready, pure-vector SVG string at real physical millimeter scale.
 * - mode="wax": Full antique-gold metallic poured wax seal with bevel highlights & recessed stamp
 * - mode="die": Pure 1-color black vector paths for CNC brass wax-stamp dies & laser engraving
 */
export function buildWaxSealSvg(
  seal: WaxSealOption,
  mode: "wax" | "die" = "wax",
  sizeMm = 30
): string {
  const uid = `lp-seal-${seal.num}-${mode}`;
  const blobPath = buildWaxBlobPath(seal.pourSeed);

  if (mode === "die") {
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${sizeMm}mm" height="${sizeMm}mm" viewBox="0 0 400 400" role="img" aria-label="Lasting Paws ${seal.name} Brass Stamp Die">
  <!-- Lasting Paws · ${seal.num} ${seal.name} · 1-Color Vector Die (${sizeMm}mm) -->
  <g id="stamp-die">
    ${buildMotifMarkup(seal.id, "#000000", uid)}
  </g>
</svg>`;
  }

  const blobInnerPath = buildWaxBlobPath(seal.pourSeed, 159);
  const isTopoRelief = seal.id === "topographic-wood-ring";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${sizeMm}mm" height="${sizeMm}mm" viewBox="0 0 400 400" role="img" aria-label="Lasting Paws ${seal.name} Wax Seal">
  <defs>
    <radialGradient id="${uid}-waxBase" cx="34%" cy="26%" r="74%">
      <stop offset="0%" stop-color="#EBC878" />
      <stop offset="28%" stop-color="#BE8E3E" />
      <stop offset="68%" stop-color="#8F6320" />
      <stop offset="92%" stop-color="#613F10" />
      <stop offset="100%" stop-color="#3B2306" />
    </radialGradient>
    <radialGradient id="${uid}-well" cx="38%" cy="32%" r="68%">
      <stop offset="0%" stop-color="#C39441" />
      <stop offset="52%" stop-color="#9A6E26" />
      <stop offset="86%" stop-color="#704C15" />
      <stop offset="100%" stop-color="#4A2F09" />
    </radialGradient>
    <linearGradient id="${uid}-rimSheen" x1="12%" y1="10%" x2="88%" y2="90%">
      <stop offset="0%" stop-color="#FFF2C6" stop-opacity="0.82" />
      <stop offset="32%" stop-color="#D9AE59" stop-opacity="0.28" />
      <stop offset="65%" stop-color="#6A4512" stop-opacity="0.24" />
      <stop offset="100%" stop-color="#241303" stop-opacity="0.78" />
    </linearGradient>
    <linearGradient id="${uid}-lipHighlight" x1="18%" y1="8%" x2="82%" y2="92%">
      <stop offset="0%" stop-color="#FFF0C2" stop-opacity="0.78" />
      <stop offset="45%" stop-color="#D8AA52" stop-opacity="0.2" />
      <stop offset="100%" stop-color="#331D04" stop-opacity="0.62" />
    </linearGradient>
    <filter id="${uid}-drop" x="-14%" y="-14%" width="128%" height="132%">
      <feDropShadow dx="1" dy="9" stdDeviation="9" flood-color="#090704" flood-opacity="0.66" />
    </filter>
    <filter id="${uid}-softGlow" x="-10%" y="-10%" width="120%" height="120%">
      <feGaussianBlur stdDeviation="3.2" />
    </filter>
  </defs>

  <!-- Organic hand-poured antique gold molten wax perimeter -->
  <g filter="url(#${uid}-drop)">
    <path d="${blobPath}" fill="url(#${uid}-waxBase)" />
    <!-- Thick rolled outer molten lip highlight -->
    <path d="${blobInnerPath}" fill="none" stroke="url(#${uid}-lipHighlight)" stroke-width="10" filter="url(#${uid}-softGlow)" />
    <path d="${blobPath}" fill="none" stroke="url(#${uid}-rimSheen)" stroke-width="4" />
  </g>

  <!-- Deep stamped circular well wall + recessed brass lip groove -->
  <circle cx="200" cy="200" r="138" fill="none" stroke="#331C04" stroke-width="5.5" opacity="0.72" />
  <circle cx="200" cy="200" r="135" fill="url(#${uid}-well)" stroke="#4E3009" stroke-width="2.4" />
  <circle cx="200" cy="200" r="132.5" fill="none" stroke="#F8DF9C" stroke-width="1.5" opacity="0.45" />

  ${
    isTopoRelief
      ? `<!-- Recessed interior paw valleys for authentic deep-stamped wax contrast -->
  <g transform="translate(200, 207) scale(1.12)" fill="#58370B" opacity="0.48">
    <path d="M 0 -13.5 C 14.5 -13.5 23.5 -2.5 30.5 10.5 C 37.5 23 30 35 17 35 C 9 35 5 30.5 0 30.5 C -5 30.5 -9 35 -17 35 C -30 35 -37.5 23 -30.5 10.5 C -23.5 -2.5 -14.5 -13.5 0 -13.5 Z" />
    <ellipse cx="-38.5" cy="-11.5" rx="11.4" ry="16.4" transform="rotate(-22 -38.5 -11.5)" />
    <ellipse cx="-14.2" cy="-33.5" rx="11.8" ry="18.2" transform="rotate(-7 -14.2 -33.5)" />
    <ellipse cx="14.2" cy="-33.5" rx="11.8" ry="18.2" transform="rotate(7 14.2 -33.5)" />
    <ellipse cx="38.5" cy="-11.5" rx="11.4" ry="16.4" transform="rotate(22 38.5 -11.5)" />
  </g>
  <!-- 3D Embossed Wax Relief Passes (cast shadow + warm gold specular catchlight + sculpted bronze ridge crest) -->
  <g transform="translate(1.8, 2.2)" opacity="0.82">
    ${buildMotifMarkup(seal.id, "#2F1A04", `${uid}-sh`)}
  </g>
  <g transform="translate(-1.1, -1.1)" opacity="0.72">
    ${buildMotifMarkup(seal.id, "#FFE7A0", `${uid}-hi`)}
  </g>
  <g opacity="0.96">
    ${buildMotifMarkup(seal.id, "#AA7B2D", uid)}
  </g>`
      : `<!-- Subtle highlight offset (emboss bottom-right catch light) -->
  <g transform="translate(1.8, 1.8)" opacity="0.42">
    ${buildMotifMarkup(seal.id, "#FCE8B2", `${uid}-hi`)}
  </g>

  <!-- Deep stamped antique bronze crest -->
  <g>
    ${buildMotifMarkup(seal.id, "#4F330C", uid)}
  </g>`
  }
</svg>`;
}
