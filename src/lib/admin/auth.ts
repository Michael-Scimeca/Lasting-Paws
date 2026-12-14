import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { promises as fs } from "fs";
import crypto from "crypto";
import path from "path";

/**
 * Admin authentication.
 *
 * Deliberately server-side only. Every admin page and API route calls
 * requireAdmin() or assertAdminApi() itself rather than relying on middleware,
 * because CVE-2025-29927 let attackers skip Next.js middleware with a single
 * header. A gate that lives in middleware alone is one header away from open.
 */

const SESSION_COOKIE = "lp_admin";
/** Re-authenticate after this much idle time. */
const IDLE_MS = 8 * 60 * 60 * 1000;
const RATE_FILE = path.join(process.cwd(), ".admin", "login-attempts.json");
const MAX_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

function secret(): string | null {
  return process.env.ADMIN_SESSION_SECRET || null;
}

/** True once a password has been configured. Until then the admin is closed. */
export function adminConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD_HASH && secret());
}

function sign(payload: string): string {
  const key = secret();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set");
  return crypto.createHmac("sha256", key).update(payload).digest("base64url");
}

/** scrypt, stored as `scrypt:<salt-hex>:<hash-hex>`. */
export function hashPassword(password: string, saltHex?: string): string {
  const salt = saltHex ? Buffer.from(saltHex, "hex") : crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, saltHex, hashHex] = stored.split(":");
  if (scheme !== "scrypt" || !saltHex || !hashHex) return false;
  const candidate = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(hashHex, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

interface SessionPayload {
  iat: number;
  seen: number;
}

export function createSessionValue(): string {
  const now = Date.now();
  const body = Buffer.from(JSON.stringify({ iat: now, seen: now })).toString("base64url");
  return `${body}.${sign(body)}`;
}

function readSessionValue(value: string | undefined): SessionPayload | null {
  if (!value) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig) return null;
  let expected: string;
  try {
    expected = sign(body);
  } catch {
    return null;
  }
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (Date.now() - parsed.seen > IDLE_MS) return null;
    return parsed;
  } catch {
    return null;
  }
}

/** Is the caller signed in as the admin? */
export async function isAdmin(): Promise<boolean> {
  if (!adminConfigured()) return false;
  const jar = await cookies();
  return readSessionValue(jar.get(SESSION_COOKIE)?.value) !== null;
}

export const SESSION_COOKIE_NAME = SESSION_COOKIE;
export const SESSION_MAX_AGE = IDLE_MS / 1000;

/** For pages. Sends anyone unauthenticated to the login screen. */
export async function requireAdmin(returnTo = "/admin"): Promise<void> {
  if (await isAdmin()) return;
  redirect(`/admin/login?next=${encodeURIComponent(returnTo)}`);
}

/** For API routes. Returns a 401 Response when not signed in, else null. */
export async function assertAdminApi(): Promise<Response | null> {
  if (await isAdmin()) return null;
  return new Response(JSON.stringify({ error: "Not signed in." }), {
    status: 401,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

// ---------------------------------------------------------------------------
// Login throttling. NIST SP 800-63B-4 caps consecutive failures at 100; five
// is plenty for a single-operator admin and makes guessing impractical.
// ---------------------------------------------------------------------------

interface AttemptRecord {
  failures: number;
  firstAt: number;
  lockedUntil?: number;
}

async function readAttempts(): Promise<Record<string, AttemptRecord>> {
  try {
    return JSON.parse(await fs.readFile(RATE_FILE, "utf8"));
  } catch {
    return {};
  }
}

async function writeAttempts(data: Record<string, AttemptRecord>): Promise<void> {
  try {
    await fs.mkdir(path.dirname(RATE_FILE), { recursive: true });
    await fs.writeFile(RATE_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch {
    // Throttling is best-effort; never block a legitimate login on disk trouble.
  }
}

export async function callerKey(): Promise<string> {
  const h = await headers();
  const fwd = h.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : h.get("x-real-ip")) || "local";
}

export async function lockoutRemainingMs(key: string): Promise<number> {
  const all = await readAttempts();
  const rec = all[key];
  if (!rec?.lockedUntil) return 0;
  return Math.max(0, rec.lockedUntil - Date.now());
}

export async function recordFailure(key: string): Promise<number> {
  const all = await readAttempts();
  const now = Date.now();
  const rec = all[key] ?? { failures: 0, firstAt: now };
  rec.failures += 1;
  if (rec.failures >= MAX_FAILURES) {
    rec.lockedUntil = now + LOCKOUT_MS;
    rec.failures = 0;
  }
  all[key] = rec;
  await writeAttempts(all);
  return rec.lockedUntil ? LOCKOUT_MS : 0;
}

export async function clearFailures(key: string): Promise<void> {
  const all = await readAttempts();
  delete all[key];
  await writeAttempts(all);
}

export const LOGIN_LIMITS = { maxFailures: MAX_FAILURES, lockoutMinutes: LOCKOUT_MS / 60000 };
