import { CATALOG_PRODUCTS } from "../src/data/catalog";
import { PRODUCT_BOMS } from "../src/data/materials";
import { IDEAS } from "../src/data/ideas";

const have = new Set(PRODUCT_BOMS.map((b) => b.productSlug));
const laser = new Map(IDEAS.map((i) => [i.id, i.laserNotes]));
const missing = CATALOG_PRODUCTS.filter((p) => !have.has(p.slug));
console.log("TOTAL", CATALOG_PRODUCTS.length, "MISSING", missing.length);
for (const p of missing) {
  console.log("---");
  console.log("slug:", p.slug);
  console.log("name:", p.name);
  console.log("price:", p.basePrice, "| cat:", p.category);
  console.log("materials:", p.materials);
  const ln = laser.get(p.slug) ?? laser.get(p.slug.replace(/^idea-/, ""));
  if (ln) console.log("laser:", ln);
}
