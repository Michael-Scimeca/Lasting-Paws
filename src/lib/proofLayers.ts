import type { BackerWoodFinish, CollarStyle, FrameWoodFinish } from "@/components/ModularFrameBuilder";
import type { CutLayerRole } from "./cutLayers";
import type { CutOp } from "./cutFileShapes";

/**
 * The inserts that sit in the pockets the cut file makes.
 *
 * Each one is matched to a cut by the operation's own label rather than by
 * guessing from its shape, so the clay disc is drawn in the hole that was cut
 * for the clay disc. A round pocket could be a clay recess or a photo aperture
 * and the two take entirely different artwork; the label already knows which.
 *
 * An insert is art, never geometry. It is clipped to the cut it belongs to, so
 * it cannot misrepresent the hole: if the pocket moves, the picture moves with
 * it, and if the pocket is wrong the picture is wrong in the same way.
 */
export interface InsertArt {
  id: string;
  label: string;
  /** Substring of the operation label this insert fills. */
  matches: string;
  src: string;
  /** Inserts stand proud of the pocket rather than sitting flush in it. */
  inflateMm?: number;
}

export function insertsFor(collar: CollarStyle | undefined): InsertArt[] {
  return [
    {
      id: "clay",
      label: "Clay paw print",
      matches: "clay",
      src: "/images/frame-builder/insert-clay-paw.png",
      inflateMm: 1.5,
    },
    {
      id: "vial",
      label: "Fur vial",
      matches: "vial",
      src: "/images/frame-builder/insert-fur-vial.png",
      /* The vial stands proud of its pocket, but only just: inflated far it
       * reads as a bottle resting on the board rather than seated in it, and
       * it covers the cut line that says how big the pocket really is. */
      inflateMm: 1.5,
    },
    {
      id: "collar",
      label: collar === "woven" ? "Collar (woven)" : "Collar (leather)",
      matches: "collar",
      /* The -cutout sprites, not the originals.
       *
       * The originals were rendered over a pale backer and carry the drop
       * shadow painted into their opaque pixels rather than in the alpha
       * channel. Against maple that reads as a shadow; against walnut or
       * charcoal it is a grey smear lying across the board, and no amount of
       * positioning hides it because it is part of the picture. The cutouts
       * are the same artwork with the painted ground removed, so the proof can
       * cast its own shadow and have it be the right colour for the wood. */
      src:
        collar === "woven"
          ? "/images/frame-builder/insert-collar-woven-cutout.png"
          : "/images/frame-builder/insert-collar-leather-cutout.png",
      inflateMm: 3,
    },
  ];
}

export const FRAME_ART: Record<FrameWoodFinish, string> = {
  walnut: "/images/frame-builder/outer-frame-walnut.png",
  maple: "/images/frame-builder/outer-frame-maple.png",
  birch: "/images/frame-builder/outer-frame-birch.png",
  charcoal: "/images/frame-builder/outer-frame-charcoal.png",
};

/** Width of the moulding drawn around the backer, millimetres. */
export const FRAME_MM = 17;

export interface ProofLayerSpec {
  id: string;
  label: string;
  /**
   * "machine" layers are the cut file's own geometry and export as SVG in the
   * colours LightBurn keys off. "art" layers are the photographic inserts and
   * the board, and export as PNG — there is no vector of a clay print to give.
   */
  kind: "art" | "machine";
  role?: CutLayerRole;
  /** Written under the layer name in the panel. */
  note?: string;
}

/**
 * Bottom of the stack first, which is the order they are painted. The panel
 * reverses it, because a layers panel reads top-down like the thing it
 * describes: the mark nearest your eye is the row nearest the top.
 */
export function layerStack(ops: CutOp[] | undefined, hasFrame: boolean): ProofLayerSpec[] {
  const has = (s: string) => (ops ?? []).some((o) => o.label.toLowerCase().includes(s));
  const stack: ProofLayerSpec[] = [];
  if (hasFrame) stack.push({ id: "frame", label: "Frame moulding", kind: "art", note: "not cut here" });
  stack.push({ id: "backer", label: "Backer board", kind: "art" });
  if (has("clay")) stack.push({ id: "clay", label: "Clay paw print", kind: "art", note: "insert" });
  if (has("vial")) stack.push({ id: "vial", label: "Fur vial", kind: "art", note: "insert" });
  if (has("collar")) stack.push({ id: "collar", label: "Collar", kind: "art", note: "insert" });
  stack.push({ id: "engrave", label: "Engraving", kind: "machine", role: "engrave", note: "fill → burned" });
  stack.push({ id: "applique", label: "Appliqué", kind: "machine", role: "applique", note: "cut from 1/8″ stock" });
  stack.push({ id: "score", label: "Score", kind: "machine", role: "score" });
  stack.push({ id: "cut", label: "Cut", kind: "machine", role: "cut", note: "through the blank" });
  stack.push({ id: "sizes", label: "Sizes", kind: "art", note: "annotation" });
  return stack;
}
