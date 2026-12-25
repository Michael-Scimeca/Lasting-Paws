import crypto from "node:crypto";

/**
 * A link that lets someone cut a piece without giving them the admin.
 *
 * The person cutting is usually not the person who took the order — another
 * workshop, a friend with a bigger bed — and they have no account here. The
 * obvious shortcuts are both bad: opening the cut-file endpoint to anyone
 * exposes every order to anyone who can guess a reference, and emailing loose
 * files means the note, the drawing and the geometry drift apart the first
 * time one of them is re-sent.
 *
 * So the link carries its own authority. The cut-file query is signed with the
 * admin secret and the signature travels with it; the page and the download
 * verify it and serve that one piece and nothing else. Nothing is stored, so
 * there is no table of live links to go stale, and nothing to clean up.
 *
 * What a holder of the link can do is bounded by what is inside it: one
 * reference, one geometry. They cannot change the query — any edit breaks the
 * signature — and they cannot reach another order by editing the reference,
 * for the same reason.
 */

const SEP = ".";

function secret(): string {
  const key = process.env.ADMIN_SESSION_SECRET;
  if (!key) throw new Error("ADMIN_SESSION_SECRET is not set");
  return key;
}

/**
 * The purpose is part of what is signed. The admin session is signed with the
 * same secret, and when both signed a bare body a share link was a valid admin
 * cookie: whoever was sent one job could open every order.
 */
const PURPOSE = "lp-handoff:v2:";

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(PURPOSE + payload).digest("base64url");
}

export interface HandoffPayload {
  /** The cut-file query, exactly as the admin built it. */
  query: string;
  reference: string;
  /** Unix seconds. A link for a job someone is cutting this week, not forever. */
  exp: number;
}

export function createHandoffToken(
  query: string,
  reference: string,
  ttlDays = 30
): string {
  const payload: HandoffPayload = {
    query,
    reference,
    exp: Math.floor(Date.now() / 1000) + ttlDays * 86400,
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return `${body}${SEP}${sign(body)}`;
}

/**
 * Returns the payload, or null for anything that is not a token this site
 * signed and that has not expired.
 *
 * The comparison is timing-safe. A signature check that returns early on the
 * first wrong byte leaks how much of a guess was right, which is enough to
 * forge one a byte at a time.
 */
export function readHandoffToken(token: string | undefined): HandoffPayload | null {
  if (!token) return null;
  const cut = token.lastIndexOf(SEP);
  if (cut <= 0) return null;
  const body = token.slice(0, cut);
  const given = token.slice(cut + 1);
  let expected: string;
  try {
    expected = sign(body);
  } catch {
    return null;
  }
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as HandoffPayload;
    if (!payload?.query || !payload?.reference) return null;
    if (typeof payload.exp !== "number" || payload.exp * 1000 < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
