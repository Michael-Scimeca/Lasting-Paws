#!/usr/bin/env python3
"""
Regenerate src/data/engraving-symbol-paths.ts from EngravingSymbols.tsx.

The browser renders symbols from the React component; the laser cut-file route
needs the same shapes on the server, where rendering React is not reliable.
This script is the single source of that duplication.

Run after changing ANY symbol:   npm run gen:symbols

It captures presentation attributes from the <svg> tag itself, which matters:
stroke-based symbols (line art) carry fill="none" stroke=... there, and an
extractor that ignores the tag drops them entirely.
"""
import re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src/components/EngravingSymbols.tsx"
OUT = ROOT / "src/data/engraving-symbol-paths.ts"

# JSX camelCase -> SVG kebab-case
ATTRS = {
    "fillRule": "fill-rule", "clipRule": "clip-rule", "clipPath": "clip-path",
    "strokeWidth": "stroke-width", "strokeLinecap": "stroke-linecap",
    "strokeLinejoin": "stroke-linejoin", "strokeDasharray": "stroke-dasharray",
    "strokeMiterlimit": "stroke-miterlimit", "fillOpacity": "fill-opacity",
    "strokeOpacity": "stroke-opacity", "transformOrigin": "transform-origin",
}

CASE = re.compile(
    r'case\s+"([a-z-]+)":\s*return\s*\(\s*(<svg[^>]*>)(.*?)</svg>\s*\);', re.S
)

def kebab(markup: str) -> str:
    for a, b in ATTRS.items():
        markup = markup.replace(a + "=", b + "=")
    return re.sub(r"\s+", " ", markup).strip()

def attr(tag: str, name: str):
    m = re.search(name + r'="([^"]*)"', tag)
    return m.group(1) if m else None

def main() -> int:
    src = SRC.read_text(encoding="utf-8")
    entries, stroke_ids = [], []

    for sid, tag, inner in CASE.findall(src):
        fill, stroke = attr(tag, "fill"), attr(tag, "stroke")
        is_stroke = fill == "none" and stroke is not None
        fields = [f'markup: {kebab(inner)!r}'.replace("'", '"', 1)]
        # build as JSON-ish TS object literal
        parts = [f'    markup:\n      {ts_str(kebab(inner))},',
                 f'    mode: "{"stroke" if is_stroke else "fill"}",']
        if is_stroke:
            stroke_ids.append(sid)
            parts.append(f'    strokeWidth: {float(attr(tag, "strokeWidth") or 3)},')
            for jsx, key in (("strokeLinecap", "linecap"), ("strokeLinejoin", "linejoin")):
                v = attr(tag, jsx)
                if v:
                    parts.append(f'    {key}: "{v}",')
        entries.append(f'  "{sid}": {{\n' + "\n".join(parts) + "\n  },")

    OUT.write_text(HEADER + "\n".join(entries) + "\n};\n", encoding="utf-8")
    print(f"{len(entries)} symbols written ({len(stroke_ids)} line-art: {', '.join(stroke_ids)})")
    return 0

def ts_str(s: str) -> str:
    return '"' + s.replace("\\", "\\\\").replace('"', '\\"') + '"'

HEADER = '''/**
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
'''

if __name__ == "__main__":
    sys.exit(main())
