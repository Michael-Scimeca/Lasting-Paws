#!/usr/bin/env node
/**
 * Generates the two secrets the admin login needs and prints the lines to put
 * in .env.local. Run:  node scripts/set-admin-password.mjs "your password"
 *
 * The password itself is never written to disk by this script — only its
 * scrypt hash, which cannot be reversed back into the password.
 */
import crypto from "crypto";

const password = process.argv[2];
if (!password) {
  console.error('Usage: node scripts/set-admin-password.mjs "your password"');
  process.exit(1);
}
if (password.length < 15) {
  console.error(
    `That password is ${password.length} characters. NIST SP 800-63B-4 asks for at least 15\n` +
      "when a password is the only factor. Use a passphrase — four or five random words.",
  );
  process.exit(1);
}

const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(password, salt, 64);

console.log("\nAdd these two lines to .env.local, then restart the dev server:\n");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt.toString("hex")}:${hash.toString("hex")}`);
console.log(`ADMIN_SESSION_SECRET=${crypto.randomBytes(32).toString("base64url")}`);
console.log("\n.env.local is gitignored, so these stay off GitHub.\n");
