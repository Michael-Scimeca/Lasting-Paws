import { unsupportedCharacters } from "@/lib/letterOutlines";
import { engravedWords } from "@/lib/engravedWords";
import type { AdminOrderItem } from "@/lib/admin/store";

/**
 * Refuses lettering the workshop has no way to cut.
 *
 * The preview borrows any font on the customer's phone, so an emoji or a
 * script none of our faces carry looks perfect on screen and then burns as an
 * empty box, or as nothing. The customer is the only person who can choose
 * what to write instead, so they are asked while they are still here.
 */
export function missingGlyphReport(
  item: Pick<AdminOrderItem, "personalization" | "frameConfig" | "studioConfig" | "productName">
): string | null {
  const { name, dates, note, fontId } = engravedWords(item);
  const parts: [string, string][] = [
    ["the name", name],
    ["the dates", dates],
    ["the engraving", note],
  ];
  for (const [where, text] of parts) {
    const missing = unsupportedCharacters(text, fontId);
    if (missing.length === 0) continue;
    const list = missing.map((ch) => `“${ch}”`).join(", ");
    return (
      `We can't engrave ${list} in ${where} on your ${item.productName}. ` +
      `Please remove it, or write it another way, and we'll be glad to make it.`
    );
  }
  return null;
}
