#!/usr/bin/env node
/**
 * Prints the referral card to public/referral-card.pdf, the file clinics
 * download, with the web address, email and phone the site is set up with.
 *
 *   node scripts/make-referral-card.mjs
 *
 * For one clinic, with its own code in the QR (saved next to where you run it):
 *   node scripts/make-referral-card.mjs --clinic BARK24
 *
 * Needs Chrome, Chromium or Edge. Set CHROME_PATH if it isn't found.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { fillReferralCard } from "../src/lib/referralCard.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const envFile = path.join(ROOT, ".env.local");
if (existsSync(envFile)) process.loadEnvFile(envFile);

const domain = (process.env.NEXT_PUBLIC_SITE_DOMAIN?.trim() || "lastingpaws.example")
  .replace(/^https?:\/\//, "")
  .replace(/\/$/, "");
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || `hello@${domain}`;
const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || "";

const at = process.argv.indexOf("--clinic");
const clinic = at > 0 ? process.argv[at + 1]?.trim() : "";
if (at > 0 && !/^[a-z0-9-]{3,40}$/i.test(clinic ?? "")) {
  console.error("Usage: node scripts/make-referral-card.mjs [--clinic CODE]");
  process.exit(1);
}

const CHROMES = [
  process.env.CHROME_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
];
const chrome = CHROMES.find((file) => file && existsSync(file));
if (!chrome) {
  console.error("Chrome was not found. Set CHROME_PATH to its program file and run this again.");
  process.exit(1);
}

const out = clinic
  ? path.resolve(`referral-card-${clinic}.pdf`)
  : path.join(ROOT, "public", "referral-card.pdf");
const work = mkdtempSync(path.join(os.tmpdir(), "referral-card-"));
try {
  const sheet = path.join(work, "card.html");
  const source = readFileSync(
    path.join(ROOT, "content", "business", "referral-card-print.html"),
    "utf8",
  );
  const link = clinic ? `https://${domain}/c/${encodeURIComponent(clinic)}` : undefined;
  writeFileSync(sheet, fillReferralCard(source, { domain, email, phone, link }));
  const made = path.join(work, "card.pdf");
  const flags = ["--headless", "--disable-gpu", "--no-pdf-header-footer", `--user-data-dir=${path.join(work, "profile")}`];
  if (process.getuid?.() === 0) flags.push("--no-sandbox");
  execFileSync(chrome, [...flags, `--print-to-pdf=${made}`, pathToFileURL(sheet).href], {
    stdio: "ignore",
    timeout: 60_000,
  });
  if (statSync(made).size < 5_000) throw new Error("Chrome made an empty file.");
  writeFileSync(out, readFileSync(made));
} finally {
  rmSync(work, { recursive: true, force: true, maxRetries: 5 });
}
console.log(`Saved ${path.relative(process.cwd(), out)} for ${domain}.`);
if (domain.endsWith(".example")) {
  console.log("That is the placeholder address. Run this again once the real domain is set.");
}
