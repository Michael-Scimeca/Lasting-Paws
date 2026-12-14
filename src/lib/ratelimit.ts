import { promises as fs } from "fs";
import path from "path";

/**
 * A small file-backed rate limiter for public endpoints.
 *
 * The order endpoint accepts up to six 12 MB uploads per request. Without a
 * limit, anyone can fill the disk — no exploit required, just a loop. This is
 * not protection against a determined attacker (that belongs at the CDN or
 * proxy), but it stops casual abuse and runaway scripts.
 */

const FILE = path.join(process.cwd(), ".admin", "ratelimit.json");

interface Bucket {
  count: number;
  windowStart: number;
}

async function read(): Promise<Record<string, Bucket>> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    return {};
  }
}

async function write(data: Record<string, Bucket>): Promise<void> {
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(data), "utf8");
  } catch {
    // Best-effort: a disk problem must not block a real customer's order.
  }
}

export interface RateResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * @param key     Caller identity, usually the client IP.
 * @param limit   Requests allowed per window.
 * @param windowMs Window length.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateResult> {
  const all = await read();
  const now = Date.now();
  const bucket = all[key];

  if (!bucket || now - bucket.windowStart > windowMs) {
    all[key] = { count: 1, windowStart: now };
    // Drop buckets that have aged out, so the file cannot grow without bound.
    for (const [k, v] of Object.entries(all)) {
      if (now - v.windowStart > windowMs * 4) delete all[k];
    }
    await write(all);
    return { allowed: true, remaining: limit - 1, retryAfterSeconds: 0 };
  }

  if (bucket.count >= limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((bucket.windowStart + windowMs - now) / 1000),
    };
  }

  bucket.count += 1;
  await write(all);
  return { allowed: true, remaining: limit - bucket.count, retryAfterSeconds: 0 };
}

/** Best-effort client identity from proxy headers. */
export function clientKey(request: Request): string {
  const h = request.headers;
  const fwd = h.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0].trim() : h.get("x-real-ip")) || "local";
}
