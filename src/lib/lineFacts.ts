import { ENGRAVING_FONTS } from "@/data/engraving-fonts";
import type { CartItem } from "@/components/CartProvider";

/** What makes a line this family's piece, in reading order. */
export function lineFacts(item: CartItem): { label: string; value: string }[] {
  const p = item.personalization;
  const facts: { label: string; value: string }[] = [];
  const engraving = [p.petName, p.dates].map((s) => s.trim()).filter(Boolean).join(" · ");
  if (engraving) facts.push({ label: "Engraving", value: engraving });
  if (p.engravingNote.trim()) facts.push({ label: "Line", value: `“${p.engravingNote.trim()}”` });
  const s = item.studioConfig;
  if (s) {
    const font = ENGRAVING_FONTS.find((f) => f.id === s.fontId)?.label;
    const design = [font, s.materialLabel, s.letteringStyle === "raised" ? "raised letters" : ""]
      .filter(Boolean)
      .join(", ");
    if (design) facts.push({ label: "Design", value: design });
  }
  if (p.pawMeasurement) facts.push({ label: "Print measurement", value: p.pawMeasurement });
  if (item.photo) facts.push({ label: "Photo", value: "Your photo is attached" });
  if (p.wrapPaper) facts.push({ label: "Gift wrap", value: p.wrapPaper });
  return facts;
}
