/**
 * Reading a LightBurn material library (.clb).
 *
 * The published tables that ship with the CAM library cover 34 materials for a
 * 10 W diode and none of them is slate, and they carry no photo settings at all
 * for this class of machine. The settings that fit this bench therefore come from
 * two places: the test grid, and the libraries people publish for their own
 * machines — which are distributed as .clb almost without exception.
 *
 * A .clb is plain XML, so this needs no dependency at all:
 *
 *   LightBurnLibrary
 *     Material (name)
 *       Entry (Thickness, Desc)
 *         CutSetting (type="Cut" | "Scan" | "Image")
 *           speed, maxPower, numPasses, interval, ...
 *
 * LightBurn's speeds are mm/SECOND and everything here is mm/min, which is the
 * one conversion that will quietly ruin a burn if it is missed: importing 20
 * mm/s as 20 mm/min is sixty times too slow, at power, which is how a plaque
 * catches fire rather than engraves.
 */
import type { CustomPreset } from "./ray5-presets";

export interface ImportedPreset extends Omit<CustomPreset, "id" | "savedAt"> {
  /** What the library called this, kept so a bad import can be recognised. */
  sourceLabel: string;
}

export interface ClbImport {
  presets: ImportedPreset[];
  /** Entries that were found but could not be used, with the reason. */
  skipped: string[];
  libraryName: string | null;
}

function text(el: Element, tag: string): string | null {
  const node = el.querySelector(tag);
  if (!node) return null;
  // LightBurn writes both <speed>12</speed> and <speed Value="12"/> across versions.
  return node.getAttribute("Value") ?? node.textContent ?? null;
}

function num(el: Element, tag: string): number | null {
  const raw = text(el, tag);
  if (raw == null) return null;
  const v = Number(String(raw).trim());
  return Number.isFinite(v) ? v : null;
}

/** LightBurn's cut-setting types, mapped onto what this bench does with them. */
function operationFor(type: string | null): CustomPreset["operation"] | null {
  switch ((type ?? "").toLowerCase()) {
    case "cut":
      return "cut";
    case "scan":
    case "fill":
      return "engrave";
    case "image":
      return "image";
    case "offset":
    case "scan+cut":
      // Compound modes do two different jobs with one set of numbers; splitting
      // them here would invent a setting nobody measured.
      return null;
    default:
      return null;
  }
}

/**
 * Parses a .clb into presets this bench can save.
 *
 * Nothing is stored and nothing is converted beyond units: a library that lists
 * a 40 W CO2 at 300 mm/s is imported exactly as written, because the honest
 * failure is an obviously wrong number the operator can see and discard, not a
 * silently scaled one that looks plausible.
 */
export function parseLightBurnLibrary(xml: string): ClbImport {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.querySelector("parsererror")) {
    return { presets: [], skipped: ["This file is not valid XML."], libraryName: null };
  }

  const root = doc.querySelector("LightBurnLibrary");
  if (!root) {
    return {
      presets: [],
      skipped: ["No <LightBurnLibrary> in this file — it may be a project (.lbrn) rather than a material library (.clb)."],
      libraryName: null,
    };
  }

  const presets: ImportedPreset[] = [];
  const skipped: string[] = [];

  for (const material of Array.from(root.querySelectorAll("Material"))) {
    const materialName = material.getAttribute("name")?.trim() || "Unnamed material";

    for (const entry of Array.from(material.querySelectorAll("Entry"))) {
      /* Thickness and NoThickTitle share one slot in the tree - LightBurn greys
       * the title box out when a thickness is set, and the other way round - and
       * an entry with no thickness records it as a negative number rather than
       * leaving the attribute out, so -1.0000 is "not applicable" and not minus
       * a millimetre. */
      const rawThickness = Number(entry.getAttribute("Thickness"));
      const thickness =
        Number.isFinite(rawThickness) && rawThickness > 0
          ? `${Number(rawThickness.toFixed(2))} mm`
          : entry.getAttribute("NoThickTitle")?.trim() || null;
      const desc = entry.getAttribute("Desc")?.trim();
      const label = [materialName, thickness, desc].filter(Boolean).join(" · ");

      for (const cut of Array.from(entry.querySelectorAll("CutSetting"))) {
        const named = text(cut, "name")?.trim();
        const operation = operationFor(cut.getAttribute("type"));
        if (!operation) {
          skipped.push(`${label}: "${cut.getAttribute("type") ?? "unknown"}" is not a mode this bench runs.`);
          continue;
        }

        const speedMmPerSec = num(cut, "speed");
        const power = num(cut, "maxPower") ?? num(cut, "power");
        if (speedMmPerSec == null || power == null) {
          skipped.push(`${label}: no speed or power recorded.`);
          continue;
        }

        const speed = Math.round(speedMmPerSec * 60);
        const interval = num(cut, "interval");
        const passes = Math.max(1, Math.round(num(cut, "numPasses") ?? 1));

        presets.push({
          material: named ? `${label} · ${named}` : label,
          operation,
          speed,
          power: Math.max(0, Math.min(100, power)),
          passes,
          // interval is mm between scan lines; DPI is what this bench thinks in.
          dpi: operation !== "cut" && interval && interval > 0
            ? Math.round(25.4 / interval)
            : undefined,
          note: "imported from LightBurn",
          sourceLabel: label,
        });
      }
    }
  }

  if (presets.length === 0 && skipped.length === 0) {
    skipped.push("No material entries in this library.");
  }

  return {
    presets,
    skipped,
    // The root carries DisplayName; `name` is the attribute on Material.
    libraryName: root.getAttribute("DisplayName")?.trim() || null,
  };
}

/**
 * Settings that cannot be right for a 10 W diode, flagged rather than refused.
 *
 * Most published libraries are for someone else's machine. A CO2 cuts 6 mm ply
 * at a speed this laser cannot mark at, and importing that silently is how a
 * cut preset ends up gouging a line into a customer's backer at a crawl.
 */
export function implausibleForDiode(p: ImportedPreset): string | null {
  if (p.operation === "cut" && p.speed > 3000) {
    return `${p.speed} mm/min is far too fast for this machine to cut at — this looks like a CO2 setting.`;
  }
  if (p.speed > 12000) {
    return `${p.speed} mm/min is past this machine's top speed.`;
  }
  if (p.speed < 50) {
    return `${p.speed} mm/min is slow enough to char or catch at power.`;
  }
  return null;
}
