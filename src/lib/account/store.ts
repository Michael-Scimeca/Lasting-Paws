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
import type { Order, OrderStage, Session } from "./types";
import { SAMPLE_ORDERS, SAMPLE_SESSION } from "./sampleData";
import { ACCOUNT_BACKEND_READY, SESSION_COOKIE_NAME } from "./config";
import { listAdminOrders, type AdminOrderRecord, type OrderWorkflowStatus } from "@/lib/admin/store";

export { ACCOUNT_BACKEND_READY, SESSION_COOKIE_NAME };

function mapWorkflowToStage(status: OrderWorkflowStatus, hasUploadedImage: boolean): OrderStage {
  switch (status) {
    case "new":
      return hasUploadedImage ? "proof_ready" : "received";
    case "deposit_paid":
      return hasUploadedImage ? "proof_ready" : "proof_in_progress";
    case "proof_sent":
      return "proof_ready";
    case "approved":
      return "approved";
    case "engraving":
      return "engraving";
    case "shipped":
    case "ready_pickup":
      return "shipped";
    case "completed":
      return "delivered";
    case "cancelled":
    default:
      return "received";
  }
}

function mapAdminOrderToCustomerOrder(rec: AdminOrderRecord): Order {
  const firstItem = rec.items[0];
  const petName =
    firstItem?.personalization?.petName?.trim() || rec.customerName || rec.reference;
  const dates = firstItem?.personalization?.dates?.trim() || "";
  const note = firstItem?.personalization?.engravingNote?.trim() || "";
  const itemSummary =
    rec.items.length > 1
      ? `${firstItem?.productName ?? "Custom Keepsake"} + ${rec.items.length - 1} more`
      : firstItem
      ? `${firstItem.productName}${firstItem.variantLabel ? ` — ${firstItem.variantLabel}` : ""}`
      : "Custom Keepsake";

  const imageFiles = rec.files.filter((f) => f.isImage);
  // Most recently uploaded image first so newly uploaded admin proofs appear front and center
  const sortedImages = [...imageFiles].sort(
    (a, b) => Date.parse(b.modifiedAt) - Date.parse(a.modifiedAt),
  );
  const latestUploadedImg = sortedImages[0];
  const fallbackImg = firstItem?.image || "/images/keepsake-case.webp";

  const inscriptionLines = [petName, dates, note].filter(Boolean).join("\n");
  const stage = mapWorkflowToStage(rec.status, Boolean(latestUploadedImg));

  const isApprovedStage =
    rec.status === "approved" ||
    rec.status === "engraving" ||
    rec.status === "shipped" ||
    rec.status === "ready_pickup" ||
    rec.status === "completed";

  return {
    id: `live_${rec.folder}`,
    reference: rec.reference,
    placedAt: rec.receivedAt,
    item: itemSummary,
    priceCents: Math.round(rec.total * 100),
    stage,
    adminFolder: rec.folder,
    pet: {
      id: `pet_${rec.reference}`,
      name: petName,
      dates,
      photoUrl: latestUploadedImg?.url ?? fallbackImg,
    },
    proof: {
      imageUrl: latestUploadedImg?.url ?? fallbackImg,
      inscriptionText: inscriptionLines || `${itemSummary}\nOrder ${rec.reference}`,
      sentAt: latestUploadedImg?.modifiedAt ?? rec.receivedAt,
      approvedAt: isApprovedStage ? rec.updatedAt ?? rec.receivedAt : undefined,
    },
    shippingAddress:
      rec.fulfillment === "pickup"
        ? "Local pickup — Schaumburg, IL"
        : [rec.address, rec.city, rec.state, rec.zip].filter(Boolean).join(", "),
    trackingUrl: rec.trackingNumber
      ? `https://tools.usps.com/go/TrackConfirmAction?tLabels=${encodeURIComponent(rec.trackingNumber)}`
      : undefined,
    clinicCode: rec.clinic || undefined,
    uploadedFiles: rec.files.map((f) => ({
      name: f.name,
      url: f.url,
      downloadUrl: f.downloadUrl,
      isImage: f.isImage,
    })),
  };
}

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
  const adminOrders = await listAdminOrders();
  const liveOrders = adminOrders
    .filter((o) => o.status !== "cancelled")
    .map(mapAdminOrderToCustomerOrder);

  const liveRefs = new Set(liveOrders.map((o) => o.reference));
  const samples = SAMPLE_ORDERS.filter((o) => !liveRefs.has(o.reference));

  return [...liveOrders, ...samples].sort(
    (a, b) => Date.parse(b.placedAt) - Date.parse(a.placedAt),
  );
}

export async function getOrder(reference: string): Promise<Order | null> {
  const adminOrders = await listAdminOrders();
  const matched = adminOrders.find(
    (o) => o.reference.toLowerCase() === reference.toLowerCase(),
  );
  if (matched) return mapAdminOrderToCustomerOrder(matched);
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
