import { unsupportedCharacters } from "@/lib/letterOutlines";
import { engravedWords } from "@/lib/engravedWords";
import type { AdminOrderItem } from "@/lib/admin/store";

type Lettering = Pick<
  AdminOrderItem,
  "personalization" | "frameConfig" | "studioConfig" | "productName"
>;

/** A letter, accent, number or mark in some language, as opposed to a picture. */
const WRITING = /^[\p{L}\p{M}\p{N}\p{P}\p{Zs}]+$/u;

function missingIn(item: Lettering): { where: string; missing: string[] }[] {
  const { name, dates, note, fontId } = engravedWords(item);
  return [
    { where: "the name", missing: unsupportedCharacters(name, fontId) },
    { where: "the dates", missing: unsupportedCharacters(dates, fontId) },
    { where: "the engraving", missing: unsupportedCharacters(note, fontId) },
  ].filter((m) => m.missing.length > 0);
}

/**
 * Refuses characters the workshop has no way to engrave.
 *
 * The preview borrows any font on the customer's phone, so an emoji looks
 * perfect on screen and then burns as an empty box, or as nothing. The
 * customer is the only person who can choose what to write instead, so they
 * are asked while they are still here.
 *
 * Writing is never refused. The shop promises any language, and a name in
 * Japanese or Hebrew is drawn at the bench when no cutting font carries it.
 */
export function missingGlyphReport(item: Lettering): string | null {
  for (const { where, missing } of missingIn(item)) {
    const pictures = missing.filter((ch) => !WRITING.test(ch));
    if (pictures.length === 0) continue;
    const list = pictures.map((ch) => `“${ch}”`).join(", ");
    return (
      `We can't engrave ${list} in ${where} on your ${item.productName}. ` +
      `Please remove it, or write it another way, and we'll be glad to make it.`
    );
  }
  return null;
}

/** Writing the cutting fonts don't carry, which the workshop sets itself. */
export function handSetCharacters(item: Lettering): string[] {
  return [
    ...new Set(missingIn(item).flatMap((m) => m.missing.filter((ch) => WRITING.test(ch)))),
  ];
}
