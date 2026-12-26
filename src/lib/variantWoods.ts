import type { CatalogProduct, ProductVariant } from "@/data/catalog";
import type { ModularFrameConfig } from "@/components/ModularFrameBuilder";

/**
 * The woods a product option means, and the option a choice of woods means.
 *
 * The page has two ways of saying "walnut": the priced option at the top and
 * the free swatches in the builder. Left on their own they could disagree, and
 * an order would arrive paid as maple and drawn in walnut.
 */
type Woods = Pick<ModularFrameConfig, "outerFinish" | "frameWood" | "backerWood">;

/** Woods for a frame option, or null when its label doesn't name any. */
export function woodsForVariant(label: string | undefined): Woods | null {
  const lbl = (label ?? "").toLowerCase();
  if (lbl.includes("solid") && lbl.includes("walnut") && !lbl.includes("birch")) {
    return { outerFinish: "solid-walnut", frameWood: "walnut", backerWood: "walnut" };
  }
  if (lbl.includes("charcoal")) {
    return { outerFinish: "charcoal-birch", frameWood: "charcoal", backerWood: "birch" };
  }
  if (lbl.includes("birch") || lbl.includes("maple")) {
    // "Hard Maple Shadow Frame" is a maple moulding; "Hard Maple & Birch" is a
    // walnut moulding over a maple backer. Reading maple as the frame only when
    // birch is absent keeps the preview matching the option that was paid for.
    const mapleFrame = lbl.includes("maple") && !lbl.includes("birch");
    return {
      outerFinish: "walnut-birch",
      frameWood: mapleFrame ? "maple" : "walnut",
      backerWood: mapleFrame ? "maple" : "birch",
    };
  }
  return null;
}

const isWalnutEdition = (label: string) =>
  /walnut/i.test(label) && !/birch|maple|charcoal/i.test(label);

/** "8×10″ — Solid American Walnut" is the 8×10″. */
const sizePart = (label: string) => label.split("—")[0].trim();

/**
 * The option that matches the board the customer picked.
 *
 * Only ever moves between options of the same size, and only when one of them
 * is the walnut edition and the other is not. A piece sold in one wood at that
 * size keeps the option it has.
 */
export function variantForBoard(
  product: CatalogProduct,
  current: ProductVariant,
  boardWood: string
): ProductVariant {
  const wantsWalnut = boardWood === "walnut";
  if (isWalnutEdition(current.label) === wantsWalnut) return current;
  return (
    product.variants.find(
      (v) =>
        v.id !== current.id &&
        sizePart(v.label) === sizePart(current.label) &&
        isWalnutEdition(v.label) === wantsWalnut
    ) ?? current
  );
}
