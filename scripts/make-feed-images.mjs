#!/usr/bin/env node
/**
 * Makes JPEG copies of the .webp product pictures, for product feeds.
 *
 *   node scripts/make-feed-images.mjs
 *
 * ChatGPT's feed takes JPEG and PNG only. Run it again after changing a
 * picture. Pictures that are already JPEG are used as they are, which also
 * keeps the "made with AI" label inside the ones that carry it. That label
 * has to stay.
 */
import { promises as fs } from "fs";
import path from "path";
import sharp from "sharp";

const OUT = "public/images/feed";
// The flagship and the core pieces sit at the top of /images, under the names
// their pages use, except this one.
const NAMES = { "keepsake-case": "the-keepsake-case" };

await fs.mkdir(OUT, { recursive: true });
let made = 0;
for (const dir of ["public/images", "public/images/ideas"]) {
  for (const file of await fs.readdir(dir)) {
    if (!file.endsWith(".webp") || file === "hero-plaque.webp") continue;
    const id = file.replace(/\.webp$/, "");
    await sharp(path.join(dir, file))
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 88 })
      .keepMetadata()
      .toFile(path.join(OUT, `${NAMES[id] ?? id}.jpg`));
    made += 1;
  }
}
console.log(`Saved ${made} pictures to ${OUT}.`);
