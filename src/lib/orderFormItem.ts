/** The product and option behind a choice on the /order form. */
export function orderFormItem(itemId: string): { productSlug: string; variantId?: string } | null {
  const id = itemId.replace(/^idea-/, "");
  if (!id || id === "unsure") return null;
  // The case is one product in the shop and two lines on the form.
  if (id === "case-8x10") return { productSlug: "the-keepsake-case", variantId: "8x10-maple" };
  if (id === "case-10x12") return { productSlug: "the-keepsake-case", variantId: "10x12-maple" };
  return { productSlug: id };
}
