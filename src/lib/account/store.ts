/**
 * Data layer for the customer account area.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  THIS IS THE ONLY FILE YOU NEED TO CHANGE TO GO LIVE.
 *
 *  Right now every function returns sample data so the pages can be designed
 *  and reviewed. Nothing is stored and nobody is really signed in.
 *
 *  To connect it for real:
 *    1. Create a Supabase project (free)  →  https://supabase.com/dashboard
 *    2. npm install @supabase/supabase-js @supabase/ssr
 *    3. Put these in .env.local (NEVER commit it — .gitignore already covers it):
 *         NEXT_PUBLIC_SUPABASE_URL=...
 *         NEXT_PUBLIC_SUPABASE_ANON_KEY=...
 *    4. Replace the bodies below with Supabase calls and set
 *       ACCOUNT_BACKEND_READY to true.
 *
 *  Security notes for when you do (from the research):
 *    · Use Supabase's email OTP (6-digit code), not passwords. Nothing to leak.
 *    · Turn on Row Level Security so one customer can never read another's
 *      order by guessing an id. This is the #1 item on the OWASP Top 10.
 *    · Keep photos in a PRIVATE storage bucket, served by short-lived signed
 *      URLs. Strip EXIF/GPS on upload.
 *    · Never store card numbers. Saved cards live in Stripe's vault.
 * ─────────────────────────────────────────────────────────────────────────
 */

import { cookies } from "next/headers";
import type { Order, Session } from "./types";
import { SAMPLE_ORDERS, SAMPLE_SESSION } from "./sampleData";
import { ACCOUNT_BACKEND_READY, SESSION_COOKIE_NAME } from "./config";

export { ACCOUNT_BACKEND_READY, SESSION_COOKIE_NAME };

export async function getSession(): Promise<Session | null> {
  // return supabase.auth.getUser() mapped to a Session, or null
  try {
    const cookieStore = await cookies();
    const val = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (val === "1") return SAMPLE_SESSION;
    if (val) {
      const decoded = decodeURIComponent(val);
      if (decoded.startsWith("{")) {
        const parsed = JSON.parse(decoded) as { email?: string; name?: string };
        return {
          customer: {
            ...SAMPLE_SESSION.customer,
            email: parsed.email || SAMPLE_SESSION.customer.email,
            name: parsed.name || SAMPLE_SESSION.customer.name,
          },
        };
      }
      if (decoded.includes("@")) {
        return {
          customer: {
            ...SAMPLE_SESSION.customer,
            email: decoded,
          },
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function listOrders(): Promise<Order[]> {
  // select * from orders where customer_id = auth.uid() order by placed_at desc
  return [...SAMPLE_ORDERS].sort(
    (a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt),
  );
}

export async function getOrder(reference: string): Promise<Order | null> {
  // RLS must scope this to the signed-in customer — do not trust the reference alone
  return SAMPLE_ORDERS.find((o) => o.reference === reference) ?? null;
}

export async function signOut(): Promise<void> {
  // await supabase.auth.signOut()
  // Until then SessionProvider clears the session for the current tab only.
}

export async function approveProof(reference: string): Promise<void> {
  // update orders set stage = 'approved', proof_approved_at = now(),
  //   proof_approved_ip = <request ip> where reference = $1
  void reference;
}
