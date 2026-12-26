import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { promises as fs } from "fs";
import crypto from "crypto";
import path from "path";
import { clientIpFrom } from "@/lib/clientIp";
import { withFileLock, writeFileAtomic } from "@/lib/fileLock";
import { dataPath } from "@/lib/dataDir";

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
/** Re-authenticate this long after signing in, however busy the session is. */
const ABSOLUTE_MS = 7 * 24 * 60 * 60 * 1000;
/** How stale the last-seen time may get before a request renews the cookie. */
const REFRESH_AFTER_MS = 5 * 60 * 1000;
/** Kept in the signed text so no other token signed with this secret can pass
 *  as a session. See handoffLink.ts. */
const SESSION_PURPOSE = "lp-admin-session:v2:";
const RATE_FILE = dataPath(".admin", "login-attempts.json");
const MAX_FAILURES = 5;
const LOCKOUT_MS = 15 * 60 * 1000;
/** Failures from every address together. Someone who can change address for
 *  each guess never reaches the per-address limit, so there is a second one. */
const MAX_FAILURES_ALL = 40;
const ALL_KEY = "*";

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
  return crypto
    .createHmac("sha256", key)
    .update(SESSION_PURPOSE + payload)
    .digest("base64url");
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

export function createSessionValue(iat = Date.now()): string {
  const body = Buffer.from(JSON.stringify({ iat, seen: Date.now() })).toString("base64url");
  return `${body}.${sign(body)}`;
}

/** The cookie the login route sets, and the one a busy session is renewed with. */
export function sessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: IDLE_MS / 1000,
  };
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
    // Both must be real numbers: a missing one makes every comparison below
    // false, which reads as "not expired".
    if (!Number.isFinite(parsed?.seen) || !Number.isFinite(parsed?.iat)) return null;
    const now = Date.now();
    if (parsed.seen > now + 60_000 || parsed.iat > now + 60_000) return null;
    if (now - parsed.seen > IDLE_MS || now - parsed.iat > ABSOLUTE_MS) return null;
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

/**
 * For API routes. Returns a 401 Response when not signed in, else null.
 *
 * Also renews the cookie while someone is working. The limit is eight idle
 * hours, but the last-seen time used to be written once at sign-in, so a long
 * day at the bench ended in a sign-out in the middle of saving something.
 */
export async function assertAdminApi(): Promise<Response | null> {
  if (adminConfigured()) {
    const jar = await cookies();
    const session = readSessionValue(jar.get(SESSION_COOKIE)?.value);
    if (session) {
      if (Date.now() - session.seen > REFRESH_AFTER_MS) {
        try {
          jar.set(SESSION_COOKIE, createSessionValue(session.iat), sessionCookieOptions());
        } catch {
          // Not a context that can set cookies. The session is still good.
        }
      }
      return null;
    }
  }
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
    await writeFileAtomic(RATE_FILE, JSON.stringify(data, null, 2));
  } catch {
    // Throttling is best-effort; never block a legitimate login on disk trouble.
  }
}

export async function callerKey(): Promise<string> {
  return clientIpFrom(await headers());
}

export async function lockoutRemainingMs(key: string): Promise<number> {
  const all = await readAttempts();
  const now = Date.now();
  return Math.max(
    0,
    (all[key]?.lockedUntil ?? 0) - now,
    (all[ALL_KEY]?.lockedUntil ?? 0) - now,
  );
}

/** Counts a wrong password. Returns how long the caller is now locked for. */
export async function recordFailure(key: string): Promise<number> {
  return withFileLock(RATE_FILE, async () => {
    const all = await readAttempts();
    const now = Date.now();

    const bump = (id: string, max: number) => {
      let rec = all[id];
      // A lockout that has been served, or failures from an hour ago, start
      // afresh. Keeping the old lockedUntil made one typo after a lockout say
      // "Locked for 15 minutes" when nothing was locked.
      if (!rec || (rec.lockedUntil && rec.lockedUntil <= now) || now - rec.firstAt > 60 * 60 * 1000) {
        rec = { failures: 0, firstAt: now };
      }
      rec.failures += 1;
      if (rec.failures >= max) rec = { failures: 0, firstAt: now, lockedUntil: now + LOCKOUT_MS };
      all[id] = rec;
      return Math.max(0, (rec.lockedUntil ?? 0) - now);
    };

    const own = bump(key, MAX_FAILURES);
    const everyone = bump(ALL_KEY, MAX_FAILURES_ALL);

    for (const [id, rec] of Object.entries(all)) {
      if (now - rec.firstAt > 24 * 60 * 60 * 1000 && (rec.lockedUntil ?? 0) <= now) delete all[id];
    }
    await writeAttempts(all);
    return Math.max(own, everyone);
  });
}

export async function clearFailures(key: string): Promise<void> {
  await withFileLock(RATE_FILE, async () => {
    const all = await readAttempts();
    delete all[key];
    delete all[ALL_KEY];
    await writeAttempts(all);
  });
}

/**
 * Refuses a request another website made this browser send.
 *
 * Sign-out changes nothing worth stealing, but a page that can sign the
 * workshop out can do it in the middle of a job.
 */
export function isCrossSite(request: Request): boolean {
  const site = request.headers.get("sec-fetch-site");
  if (site) return site !== "same-origin" && site !== "none";
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

export const LOGIN_LIMITS = { maxFailures: MAX_FAILURES, lockoutMinutes: LOCKOUT_MS / 60000 };
