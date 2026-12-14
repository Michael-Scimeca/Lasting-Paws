/**
 * Shared configuration for Laser Engraved (incised) vs. Raised 3D Wood Letters
 * (1/8" laser-cut appliqué laminated proud onto the backer), with Nano Banana
 * tight-grain hardwood face textures and live-tunable 3D edge & cast shadow controls.
 */

export type LetteringStyle = "engraved" | "raised";

export type RaisedLetterFinishId =
  | "walnut"
  | "birch"
  | "charcoal"
  | "gold"
  | "cream";

export interface RaisedShadowConfig {
  /** 1/8" laser-cut wood sidewall thickness in px (0..5, default 2.5) */
  extrusionDepth: number;
  /** Direction of cast shadow & wood edge in degrees (0..360, default 135 = bottom-right) */
  angleDeg: number;
  /** Cast drop-shadow offset distance in px (0..14, default 4.5) */
  shadowDistance: number;
  /** Cast drop-shadow blur softness in px (0..18, default 6) */
  shadowBlur: number;
  /** Cast drop-shadow darkness opacity (0..0.95, default 0.52) */
  shadowOpacity: number;
}

export const DEFAULT_RAISED_SHADOW: RaisedShadowConfig = {
  extrusionDepth: 2.5,
  angleDeg: 135,
  shadowDistance: 4.5,
  shadowBlur: 6,
  shadowOpacity: 0.52,
};

export const RAISED_SHADOW_PRESETS: {
  id: string;
  label: string;
  config: RaisedShadowConfig;
}[] = [
  {
    id: "studio",
    label: "Studio Soft",
    config: { extrusionDepth: 2.5, angleDeg: 135, shadowDistance: 4.5, shadowBlur: 6, shadowOpacity: 0.52 },
  },
  {
    id: "deep",
    label: "Deep 1/4″",
    config: { extrusionDepth: 4.5, angleDeg: 140, shadowDistance: 7.5, shadowBlur: 9, shadowOpacity: 0.68 },
  },
  {
    id: "crisp",
    label: "Crisp Overhead",
    config: { extrusionDepth: 2, angleDeg: 180, shadowDistance: 3, shadowBlur: 3.5, shadowOpacity: 0.58 },
  },
  {
    id: "subtle",
    label: "Flush Subtle",
    config: { extrusionDepth: 1.5, angleDeg: 130, shadowDistance: 2.5, shadowBlur: 4, shadowOpacity: 0.36 },
  },
];

export interface RaisedLetterFinish {
  id: RaisedLetterFinishId;
  label: string;
  /** Fallback face fill color of the 1/8" laser-cut letter */
  faceColor: string;
  /** Nano Banana tight-grain macro wood texture clipped into the letter face */
  textureImage: string;
  /** Subtle top-edge bevel highlight color */
  highlightColor: string;
  /** Dark laser-charred 1/8" sidewall edge tone */
  edgeColor: string;
  /** Deeper base edge tone for 3D extrusion depth */
  edgeDeep: string;
  /** Swatch dot preview color */
  swatch: string;
}

export const RAISED_LETTERING_PRICE = 14;

/** Products that include 3D raised lettering in their base price by default */
export const RAISED_LETTERING_INCLUDED_SLUGS = new Set([
  "slotted-collar-vial-frame",
  "silhouette-wall-sign",
]);

export const RAISED_LETTER_FINISHES: RaisedLetterFinish[] = [
  {
    id: "walnut",
    label: "Walnut",
    faceColor: "#633F26",
    textureImage: "/images/lettering-textures/letter-walnut.jpg",
    highlightColor: "rgba(255, 228, 192, 0.42)",
    edgeColor: "#2B180C",
    edgeDeep: "#160B04",
    swatch: "#5B3922",
  },
  {
    id: "birch",
    label: "Pale Birch",
    faceColor: "#E8D3B0",
    textureImage: "/images/lettering-textures/letter-birch.jpg",
    highlightColor: "rgba(255, 253, 246, 0.62)",
    edgeColor: "#7A5533",
    edgeDeep: "#442C16",
    swatch: "#E8D3B0",
  },
  {
    id: "charcoal",
    label: "Matte Black",
    faceColor: "#252927",
    textureImage: "/images/lettering-textures/letter-charcoal.jpg",
    highlightColor: "rgba(255, 255, 255, 0.24)",
    edgeColor: "#131615",
    edgeDeep: "#070908",
    swatch: "#252927",
  },
  {
    id: "gold",
    label: "Antique Gold",
    faceColor: "#C8A052",
    textureImage: "/images/lettering-textures/letter-gold.jpg",
    highlightColor: "rgba(255, 248, 220, 0.56)",
    edgeColor: "#78581F",
    edgeDeep: "#46320E",
    swatch: "#C8A052",
  },
  {
    id: "cream",
    label: "Warm Cream",
    faceColor: "#F2EADF",
    textureImage: "/images/lettering-textures/letter-cream.jpg",
    highlightColor: "rgba(255, 255, 255, 0.72)",
    edgeColor: "#8F7C64",
    edgeDeep: "#524535",
    swatch: "#F2EADF",
  },
];

export function getRaisedLetterFinish(id: RaisedLetterFinishId): RaisedLetterFinish {
  return (
    RAISED_LETTER_FINISHES.find((f) => f.id === id) ?? RAISED_LETTER_FINISHES[0]
  );
}

/**
 * Builds silky sub-pixel 3D laser-charred sidewall extrusion + directional studio
 * cast drop shadow for the back extrusion layer beneath the wood-grain letter face.
 */
export function buildRaised3DTextShadow(
  finish: RaisedLetterFinish,
  cfg: RaisedShadowConfig = DEFAULT_RAISED_SHADOW
): string {
  const rad = ((cfg.angleDeg - 90) * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);

  const layers: string[] = [];

  // Tight 0.35px sub-pixel sidewall steps so the 1/8" laser-charred wood edge looks solid, never jagged stairs!
  const steps = Math.max(0, Math.round(cfg.extrusionDepth / 0.35));
  for (let i = 1; i <= steps; i++) {
    const d = i * 0.35;
    const col = i > steps * 0.62 ? finish.edgeDeep : finish.edgeColor;
    layers.push(`${(dx * d).toFixed(2)}px ${(dy * d).toFixed(2)}px 0 ${col}`);
  }

  // Contact ambient-occlusion shadow hugging the glue seam
  if (cfg.shadowOpacity > 0.01) {
    const contactD = Math.max(0.6, cfg.extrusionDepth * 0.9 + 0.6);
    const contactAlpha = Math.min(0.85, cfg.shadowOpacity * 0.95);
    layers.push(
      `${(dx * contactD).toFixed(2)}px ${(dy * contactD).toFixed(2)}px ${Math.max(1.2, cfg.shadowBlur * 0.32).toFixed(1)}px rgba(12, 7, 3, ${contactAlpha.toFixed(2)})`
    );

    // Primary directional studio cast shadow onto the backer wood
    const castD = cfg.extrusionDepth + cfg.shadowDistance;
    layers.push(
      `${(dx * castD).toFixed(2)}px ${(dy * castD).toFixed(2)}px ${cfg.shadowBlur.toFixed(1)}px rgba(12, 7, 3, ${cfg.shadowOpacity.toFixed(2)})`
    );

    // Secondary soft ambient penumbra
    const softD = castD * 1.45;
    const softBlur = cfg.shadowBlur * 1.85 + 2;
    layers.push(
      `${(dx * softD).toFixed(2)}px ${(dy * softD).toFixed(2)}px ${softBlur.toFixed(1)}px rgba(12, 7, 3, ${(cfg.shadowOpacity * 0.42).toFixed(2)})`
    );
  }

  return layers.join(", ");
}

/** Top-edge studio light bevel filter for the textured wood face layer */
export function buildRaisedFaceHighlightFilter(
  finish: RaisedLetterFinish,
  cfg: RaisedShadowConfig = DEFAULT_RAISED_SHADOW
): string {
  const rad = ((cfg.angleDeg - 90) * Math.PI) / 180;
  // Highlight sits opposite the cast shadow direction
  const hx = (-Math.cos(rad) * 0.65).toFixed(2);
  const hy = (-Math.sin(rad) * 0.65).toFixed(2);
  return `drop-shadow(${hx}px ${hy}px 0px ${finish.highlightColor})`;
}

export function isRaisedLetteringIncluded(slug?: string): boolean {
  return Boolean(slug && RAISED_LETTERING_INCLUDED_SLUGS.has(slug));
}

/**
 * Faces that survive being cut out of 1/8" stock as appliqué.
 *
 * The constraint is not the laser — the 10W head cuts 3.2 mm basswood easily.
 * It is the wood. A letter cut from solid stock is a physical object that has
 * to be lifted off the sheet, handled and glued, so anywhere the outline
 * narrows to a hairline the letter snaps at that point.
 *
 * That rules out three things:
 *  - high-contrast serifs (Bodoni, Playfair, Cormorant, Garamond), whose
 *    serifs and thin strokes are a fraction of the stem width;
 *  - every joined script, whose connecting strokes are thinner still and run
 *    the whole length of the word;
 *  - light display faces, which look delicate on screen for the same reason
 *    they break in the hand.
 *
 * What is left is even-stroke sans faces, the sturdier low-contrast serifs,
 * and the heavy display faces. Pacifico is the one script included: its strokes
 * are uniform and heavy enough to hold together.
 *
 * This is a judgement per face, not a formula — confirm a new one by cutting a
 * test letter before offering it, since stock and grain direction both matter.
 */
export const RAISED_SAFE_FONT_IDS = new Set<string>([
  // Serif — low contrast only
  "cinzel",
  "lora",
  "merriweather",
  "raylinbold",
  // Sans — even stroke weight throughout
  "barlow",
  "montserrat",
  "opensans",
  "raleway",
  "poppins",
  "oswald",
  "quicksand",
  "doublecaramelsans",
  "thickcondensed",
  // Script — the one with uniform heavy strokes
  "pacifico",
  // Display — solid by design
  "barnhorse",
  "summerbreak",
  "blacksticky",
  "sugarbakery",
  "sweetcupcake",
  "thick",
  "craftblock",
]);

export function isRaisedSafeFont(fontId: string): boolean {
  return RAISED_SAFE_FONT_IDS.has(fontId);
}

/**
 * The extrusion used for a raised SYMBOL rather than raised text.
 *
 * `text-shadow` only applies to glyphs, so the symbol — which is an SVG —
 * needs the same sidewall and cast shadow expressed as a chain of
 * `drop-shadow()` filters. Same geometry as buildRaised3DTextShadow: a stack of
 * sub-pixel steps in the charred edge colour to read as a 1/8" sidewall, a
 * tight contact shadow at the glue seam, then the directional cast shadow.
 */
export function buildRaised3DDropShadow(
  finish: RaisedLetterFinish,
  cfg: RaisedShadowConfig = DEFAULT_RAISED_SHADOW
): string {
  const rad = ((cfg.angleDeg - 90) * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const parts: string[] = [];

  const steps = Math.max(0, Math.round(cfg.extrusionDepth / 0.5));
  for (let i = 1; i <= steps; i++) {
    const d = i * 0.5;
    const col = i > steps * 0.62 ? finish.edgeDeep : finish.edgeColor;
    parts.push(`drop-shadow(${(dx * d).toFixed(2)}px ${(dy * d).toFixed(2)}px 0 ${col})`);
  }

  if (cfg.shadowOpacity > 0.01) {
    const contactD = Math.max(0.6, cfg.extrusionDepth * 0.9 + 0.6);
    parts.push(
      `drop-shadow(${(dx * contactD).toFixed(2)}px ${(dy * contactD).toFixed(2)}px ` +
        `${Math.max(1.2, cfg.shadowBlur * 0.32).toFixed(1)}px rgba(12, 7, 3, ${Math.min(
          0.85,
          cfg.shadowOpacity * 0.95
        ).toFixed(2)}))`
    );
    const castD = cfg.extrusionDepth + cfg.shadowDistance;
    parts.push(
      `drop-shadow(${(dx * castD).toFixed(2)}px ${(dy * castD).toFixed(2)}px ` +
        `${cfg.shadowBlur.toFixed(1)}px rgba(12, 7, 3, ${cfg.shadowOpacity.toFixed(2)}))`
    );
  }

  return parts.join(" ");
}

/**
 * Can this symbol be made as appliqué at all?
 *
 * A raised symbol is a physical piece of 1/8" stock that has to be lifted off
 * the sheet and glued down. The solid glyphs — paw, heart, bone — are fine. The
 * breed silhouettes are not: at 34 mm their finest features measure about
 * 0.09 mm, so in wood those areas are not thin, they are absent. The feathering
 * and the gaps between the legs would disintegrate on the way to the glue.
 */
export function isRaisedSafeSymbol(symbolId: string | undefined): boolean {
  if (!symbolId || symbolId === "none") return false;
  return !symbolId.startsWith("breed-") && !symbolId.startsWith("clipart-");
}
