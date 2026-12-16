#!/usr/bin/env node
/**
 * Guards the contract between the cut file and everything that reads it.
 *
 * buildCutFileSvg emits a symbol as a <g> that carries BOTH the layer colour
 * and the transform scaling it from its 64-unit grid down to millimetres:
 *
 *     <g fill="#000000" transform="translate(96.5 131.2) scale(0.2188)">
 *       <path d="M32 28.5c-6.8 0 …" />   <- no fill of its own
 *     </g>
 *
 * A reader that asks each shape for its own fill therefore gets "" for every
 * path in a symbol, matches it to no layer, and drops it. That is not a
 * cosmetic failure: it shipped, and the drawing it broke was the engraving
 * proof — the gate the operator approves before the burn. The laser cut the
 * symbol correctly the whole time, so nothing downstream could catch it.
 *
 * Run as part of prebuild, like check:symbols. No test runner and no DOM, so
 * it works in CI exactly as it works on the bench.
 */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, resolve } from "node:path";

/* An explicit root lets the guard be pointed at a checkout other than this
 * one, which is how its own failure case is exercised. */
const root = process.argv[2]
  ? resolve(process.argv[2])
  : join(dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => readFileSync(join(root, p), "utf8");
const failures = [];
const check = (ok, msg) => { if (!ok) failures.push(msg); };

/* 1. The precondition. If the emitter ever stops putting paint on the wrapper,
 *    the readers below no longer need to resolve inheritance and this guard
 *    should be revisited rather than silently kept. */
const cutfile = read("src/lib/cutfile.ts");
const emitsPaintedGroup = /<g \$\{attrs\} `? ?\+?[\s\S]{0,120}transform="translate/.test(cutfile)
  || /<g fill="\$\{[\s\S]{0,80}transform="translate/.test(cutfile);
check(
  emitsPaintedGroup,
  "src/lib/cutfile.ts no longer emits symbols as a painted <g> with a transform.\n" +
  "    If that is deliberate, revisit scripts/check-cutfile-readers.mjs — the\n" +
  "    readers' inheritance handling exists for this shape."
);

/* 2. The reason inheritance is load-bearing: symbol markup paints nothing of
 *    its own, so the wrapper's fill is the only colour those paths ever have. */
const symbols = read("src/data/engraving-symbol-paths.ts");
const ownFills = (symbols.match(/fill=\\?"(?!none)/g) ?? []).length;
check(
  ownFills === 0,
  `src/data/engraving-symbol-paths.ts has ${ownFills} shape(s) with their own fill.\n` +
  "    Symbol markup is expected to inherit colour from its wrapper."
);

/* 3. Every module that draws from a cut file resolves shapes through the
 *    shared reader instead of reading leaf attributes directly. */
const READERS = ["src/components/CutLayerView.tsx", "src/components/CutProofComposite.tsx"];
for (const file of READERS) {
  const src = read(file);
  check(
    src.includes("collectCutShapes"),
    `${file} does not use collectCutShapes().\n` +
    "    Reading shapes any other way drops symbols, which paint by inheritance."
  );
  /* The exact shape of the old bug: a local helper that consults only the
   * element's own attributes and returns a colour to match against. */
  const leafOnly =
    /getAttribute\(\s*["']fill["']\s*\)/.test(src) &&
    !/parentElement|collectCutShapes\(/.test(src.split("getAttribute")[0] + src);
  check(
    !/function colourOf\s*\(/.test(src),
    `${file} declares a local colourOf() helper.\n` +
    "    Leaf-only colour matching is what dropped the symbol from the proof;\n" +
    "    use collectCutShapes(), which resolves inherited paint and transforms."
  );
  void leafOnly;
}

if (failures.length) {
  console.error("\ncheck:cutfile — cut-file reader contract broken\n");
  for (const f of failures) console.error("  \u2717 " + f + "\n");
  process.exit(1);
}
console.log(`check:cutfile — ok (${READERS.length} readers, symbol paint contract intact)`);
