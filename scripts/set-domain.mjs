#!/usr/bin/env node
/**
 * Swaps the placeholder domain for your real one, everywhere.
 *
 *   node scripts/set-domain.mjs lastingpaws.com
 *   node scripts/set-domain.mjs lastingpaws.com --dry
 *
 * Rewrites src/, public/ and content/ (skipping .bak files and node_modules), then
 * prints the .env.local lines to add. Run it once, after the domain is bought
 * and before you deploy. Commit first so you can diff what changed.
 */
import { promises as fs } from "fs";
import path from "path";

const OLD = "lastingpaws.example";
const domain = process.argv[2];
const dry = process.argv.includes("--dry");

if (!domain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(domain)) {
  console.error("Usage: node scripts/set-domain.mjs yourdomain.com [--dry]");
  process.exit(1);
}
if (domain === OLD) {
  console.error("That is the placeholder. Give it the real domain.");
  process.exit(1);
}

const ROOTS = ["src", "public", "content"];
const SKIP = /node_modules|\.next|\.bak-|\.git/;
const TEXT = /\.(tsx?|jsx?|css|html|xml|json|md|txt)$/i;

async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (SKIP.test(full)) continue;
    if (e.isDirectory()) yield* walk(full);
    else if (TEXT.test(e.name)) yield full;
  }
}

let files = 0;
let hits = 0;
for (const root of ROOTS) {
  for await (const file of walk(root)) {
    const before = await fs.readFile(file, "utf8");
    if (!before.includes(OLD)) continue;
    const count = before.split(OLD).length - 1;
    const after = before.split(OLD).join(domain);
    if (!dry) await fs.writeFile(file, after, "utf8");
    files++;
    hits += count;
    console.log(`${dry ? "would change" : "changed"}  ${file}  (${count})`);
  }
}

console.log(`\n${dry ? "Would update" : "Updated"} ${hits} occurrences across ${files} files.`);
console.log(`\nAlso add to .env.local (and to your host's environment settings):\n`);
console.log(`NEXT_PUBLIC_SITE_DOMAIN=${domain}`);
console.log(`NEXT_PUBLIC_CONTACT_EMAIL=hello@${domain}`);
console.log(`ORDER_FROM_EMAIL=orders@${domain}`);
console.log(`\nThen print the referral card again, so its address and QR code are right:\n`);
console.log("node scripts/make-referral-card.mjs");
console.log(`\nThen set up SPF, DKIM and DMARC for ${domain} with your email provider,`);
console.log("or your proof and shipping mail will land in spam.\n");
