import type { BackerWoodFinish } from "@/components/ModularFrameBuilder";

/**
 * How each backer species is DRAWN in the composite proof.
 *
 * Separate from the swatch dots in the builder, which only have to be
 * distinguishable at 20px. This is the board at 500px with lettering burned
 * into it, so it needs a grain photograph, a base colour under it in case the
 * photograph never loads, and — the part that actually matters — the colour a
 * burn comes out on that species.
 *
 * Burn colour is not one value. A CO2 or diode burn chars the surface to much
 * the same brown-black whatever it lands on, but what you SEE is the contrast
 * against the ground: on birch at #E8D2AE the same char reads as strong dark
 * brown, on walnut at #573722 it is barely two shades below the board and the
 * real piece relies on the recess shadow to read at all. Drawing both with one
 * ink would make walnut lettering look crisper on screen than it ever comes out
 * on the bench, which is the one direction a proof must never be wrong in.
 */
export interface ProofWood {
  id: BackerWoodFinish;
  label: string;
  /** Base fill under the grain image. Matches the builder's swatch. */
  base: string;
  /** Grain photograph, tiled over the base. */
  texture: string;
  /** What an engraved mark looks like on this species. */
  burn: string;
  /** Opacity of the burn. Lower on dark stock, where char barely shows. */
  burnAlpha: number;
  /** Freshly cut edge inside a recess — lighter than the face on dark woods. */
  kerfEdge: string;
  /** How strongly the grain photograph shows through. */
  textureAlpha: number;
}

export const WOOD_PROOF: Record<BackerWoodFinish, ProofWood> = {
  walnut: {
    id: "walnut",
    label: "American Walnut",
    base: "#573722",
    texture: "/images/engraving-blanks/grain-walnut.jpg",
    burn: "#140B04",
    burnAlpha: 0.82,
    kerfEdge: "#2B180C",
    textureAlpha: 0.9,
  },
  birch: {
    id: "birch",
    label: "Baltic Birch",
    base: "#E8D2AE",
    texture: "/images/engraving-blanks/grain-birch.jpg",
    burn: "#3A2410",
    burnAlpha: 0.94,
    kerfEdge: "#A9825A",
    textureAlpha: 0.85,
  },
  maple: {
    id: "maple",
    label: "Hard Maple",
    base: "#F0E0C2",
    texture: "/images/materials/swatch-maple.jpg",
    burn: "#42290F",
    burnAlpha: 0.95,
    kerfEdge: "#B99A6C",
    textureAlpha: 0.8,
  },
  charcoal: {
    id: "charcoal",
    label: "Charcoal Wood",
    base: "#282C2A",
    texture: "/images/lettering-textures/letter-charcoal.jpg",
    burn: "#070908",
    burnAlpha: 0.7,
    kerfEdge: "#5A605C",
    textureAlpha: 0.75,
  },
};

export function getProofWood(id?: BackerWoodFinish): ProofWood {
  return (id && WOOD_PROOF[id]) || WOOD_PROOF.walnut;
}

/**
 * A cut shape big enough to be the blank's own outline rather than a hole in it.
 *
 * The cut layer carries both, and they have to be drawn as opposites: the
 * outline is the edge of the board and everything inside it is wood, while a
 * recess is a void. Told apart by area rather than by order in the file,
 * because the file's order is the machine's running order and is free to
 * change — an outline is simply the only cut that covers most of the blank.
 */
export function isBlankOutline(
  bbox: { width: number; height: number },
  widthMm: number,
  heightMm: number
): boolean {
  if (widthMm <= 0 || heightMm <= 0) return false;
  return (bbox.width * bbox.height) / (widthMm * heightMm) >= 0.92;
}
