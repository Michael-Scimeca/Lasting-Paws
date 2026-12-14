#!/usr/bin/env node
/**
 * Keeps src/data/engraving-symbol-paths.ts in step with EngravingSymbols.tsx.
 *
 *   npm run gen:symbols     regenerate the data file
 *   npm run check:symbols   verify it is current (also runs on prebuild)
 *
 * Why this exists: the browser draws symbols from the React component, but the
 * laser cut-file route needs the same shapes on the server, where rendering
 * React is not reliable. That duplication is the risk. A symbol that is in the
 * picker but missing from the data file engraves as nothing at all, and the
 * customer approves a proof for a blank piece. --check fails the build instead.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(ROOT, "src/components/EngravingSymbols.tsx");
const OUT = join(ROOT, "src/data/engraving-symbol-paths.ts");

// JSX camelCase -> SVG kebab-case
const ATTRS = {
  fillRule: "fill-rule", clipRule: "clip-rule", clipPath: "clip-path",
  strokeWidth: "stroke-width", strokeLinecap: "stroke-linecap",
  strokeLinejoin: "stroke-linejoin", strokeDasharray: "stroke-dasharray",
  strokeMiterlimit: "stroke-miterlimit", fillOpacity: "fill-opacity",
  strokeOpacity: "stroke-opacity", transformOrigin: "transform-origin",
};

const kebab = (m) => {
  for (const [a, b] of Object.entries(ATTRS)) m = m.split(a + "=").join(b + "=");
  return m.replace(/\s+/g, " ").trim();
};
const attr = (tag, name) => (tag.match(new RegExp(name + '="([^"]*)"')) || [])[1];
const tsStr = (s) => '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';

const HEADER = `/**
 * GENERATED FILE - DO NOT EDIT BY HAND.
 * Source: src/components/EngravingSymbols.tsx
 * Regenerate: npm run gen:symbols
 *
 * Symbol geometry for the server-side laser cut-file route, so the engraved
 * shape always matches what the customer saw in the preview.
 * All shapes are drawn on a 64x64 grid.
 *
 * mode "fill"   -> solid shapes, engraved as a filled (raster) area.
 * mode "stroke" -> single-line art, cut as a vector line. strokeWidth is in
 *                  grid units and is scaled with the symbol.
 */

export const SYMBOL_VIEWBOX = 64;

export interface SymbolGeometry {
  markup: string;
  mode: "fill" | "stroke";
  strokeWidth?: number;
  linecap?: string;
  linejoin?: string;
}

export const SYMBOL_GEOMETRY: Record<string, SymbolGeometry> = {
`;

function build(src) {
  const re = /case\s+"([a-z-]+)":\s*return\s*\(\s*(<svg[^>]*>)([\s\S]*?)<\/svg>\s*\);/g;
  const entries = [];
  const ids = [];
  let m;
  while ((m = re.exec(src))) {
    const [, id, tag, inner] = m;
    const isStroke = attr(tag, "fill") === "none" && attr(tag, "stroke") !== undefined;
    const parts = [
      `    markup:\n      ${tsStr(kebab(inner))},`,
      `    mode: "${isStroke ? "stroke" : "fill"}",`,
    ];
    if (isStroke) {
      const w = (attr(tag, "strokeWidth") || "3").trim();
      if (!Number.isFinite(Number.parseFloat(w))) {
        throw new Error(`${id}: strokeWidth "${w}" is not a number`);
      }
      parts.push(`    strokeWidth: ${w},`);
      const cap = attr(tag, "strokeLinecap");
      const join = attr(tag, "strokeLinejoin");
      if (cap) parts.push(`    linecap: "${cap}",`);
      if (join) parts.push(`    linejoin: "${join}",`);
    }
    entries.push(`  "${id}": {\n${parts.join("\n")}\n  },`);
    ids.push(id);
  }
  return { text: HEADER + entries.join("\n") + "\n};\n", ids };
}

/** Ids a customer can actually pick, from the options list and the type union. */
function declaredIds(src) {
  const list = (src.match(/ENGRAVING_SYMBOLS[^=]*=\s*\[([\s\S]*?)\n\];/) || [])[1] || "";
  const options = [...list.matchAll(/\{\s*id:\s*"([a-z-]+)"/g)].map((m) => m[1]);
  const union = (src.match(/EngravingSymbolId\s*=([\s\S]*?);/) || [])[1] || "";
  const unionIds = [...union.matchAll(/"([a-z-]+)"/g)].map((m) => m[1]);
  return { options, unionIds };
}

const src = readFileSync(SRC, "utf8");
const { text, ids } = build(src);
const { options, unionIds } = declaredIds(src);

// "none" renders as nothing by design and has no geometry.
const pickable = options.filter((id) => id !== "none");
const problems = [];

for (const id of pickable) {
  if (!ids.includes(id)) problems.push(`"${id}" is in the picker but has no geometry — it would engrave as nothing.`);
}
for (const id of ids) {
  if (!options.includes(id)) problems.push(`"${id}" has geometry but is not in ENGRAVING_SYMBOLS — nobody can pick it.`);
}
for (const id of unionIds) {
  if (!options.includes(id)) problems.push(`"${id}" is in EngravingSymbolId but not in ENGRAVING_SYMBOLS.`);
}
for (const id of options) {
  if (!unionIds.includes(id)) problems.push(`"${id}" is in ENGRAVING_SYMBOLS but not in EngravingSymbolId.`);
}

const check = process.argv.includes("--check");

if (problems.length) {
  console.error("\nSymbol check failed:\n" + problems.map((p) => "  - " + p).join("\n"));
  console.error("\nFix EngravingSymbols.tsx, then run: npm run gen:symbols\n");
  process.exit(1);
}

if (check) {
  let current = "";
  try { current = readFileSync(OUT, "utf8"); } catch { /* missing counts as stale */ }
  if (current !== text) {
    console.error(
      "\nSymbol check failed:\n" +
      "  - src/data/engraving-symbol-paths.ts is out of date with EngravingSymbols.tsx.\n" +
      "    The engraved shape would not match the preview.\n" +
      "\nRun: npm run gen:symbols\n"
    );
    process.exit(1);
  }
  const stroke = (text.match(/mode: "stroke"/g) || []).length;
  console.log(`Symbols OK — ${ids.length} in sync (${stroke} line-art).`);
} else {
  writeFileSync(OUT, text, "utf8");
  console.log(`${ids.length} symbols written.`);
}
