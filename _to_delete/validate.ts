import { MATERIALS, PRODUCT_BOMS, bomCost, unitCost } from "../src/data/materials";
import { CATALOG_PRODUCTS } from "../src/data/catalog";

const ids = new Set(MATERIALS.map((m) => m.id));
const slugs = new Set(CATALOG_PRODUCTS.map((p) => p.slug));
let bad = 0;
for (const b of PRODUCT_BOMS) {
  if (!slugs.has(b.productSlug)) { console.log("BAD SLUG:", b.productSlug); bad++; }
  for (const l of b.lines) if (!ids.has(l.materialId)) { console.log("BAD MATERIAL:", b.productSlug, l.materialId); bad++; }
}
const covered = new Set(PRODUCT_BOMS.map((b) => b.productSlug));
const missing = CATALOG_PRODUCTS.filter((p) => !covered.has(p.slug));
console.log(`materials=${MATERIALS.length} boms=${PRODUCT_BOMS.length} catalog=${CATALOG_PRODUCTS.length} errors=${bad} stillMissing=${missing.length}`);
const est = MATERIALS.filter((m) => m.estimated).length;
console.log(`estimated prices: ${est} of ${MATERIALS.length}`);
console.log("\nslug                          price   matl   margin   $/hr");
const rows = PRODUCT_BOMS.map((b) => {
  const c = bomCost(b);
  return { slug: b.productSlug, price: b.price, c, m: b.price - c, hr: (b.price - c) / (b.buildMinutes / 60) };
}).sort((a, b2) => a.hr - b2.hr);
for (const r of rows) {
  console.log(
    r.slug.padEnd(28),
    ("$" + r.price).padStart(6),
    ("$" + r.c.toFixed(2)).padStart(7),
    ("$" + r.m.toFixed(2)).padStart(8),
    ("$" + r.hr.toFixed(2)).padStart(7),
    r.hr < 25 ? "  <-- under $25/hr" : "");
}
