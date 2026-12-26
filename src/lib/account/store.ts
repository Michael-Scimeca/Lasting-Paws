import { cookies } from "next/headers";
import type { Order, Session } from "./types";
import { SAMPLE_ORDERS, SAMPLE_SESSION } from "./sampleData";
import { ACCOUNT_DEMO, SESSION_COOKIE_NAME } from "./config";

/**
 * Who is signed in, for the demo account.
 *
 * To make accounts real, this is the file that changes: check a session your
 * sign-in service issued, and return only the orders that belong to it. Until
 * then no live order may come through here. The cookie below is written by the
 * browser and proves nothing.
 */
export async function getSession(): Promise<Session | null> {
  const value = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!ACCOUNT_DEMO || !value) return null;
  if (value === "1") return SAMPLE_SESSION;
  try {
    const typed = JSON.parse(decodeURIComponent(value)) as { email?: unknown; name?: unknown };
    if (typeof typed.email !== "string" || !typed.email.includes("@")) return null;
    return {
      customer: {
        id: "cus_demo",
        email: typed.email,
        name: typeof typed.name === "string" && typed.name ? typed.name : undefined,
      },
    };
  } catch {
    return null;
  }
}

/** Orders on the demo account. */
export function listDemoOrders(): Order[] {
  return ACCOUNT_DEMO ? SAMPLE_ORDERS : [];
}

export function getDemoOrder(reference: string): Order | null {
  return listDemoOrders().find((o) => o.reference === reference) ?? null;
}
