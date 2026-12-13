// Sample content so the account pages can be looked at before the database
// exists. Delete this file once store.ts talks to Supabase.

import type { Order, Session } from "./types";

export const SAMPLE_SESSION: Session = {
  customer: { id: "cus_sample", email: "you@example.com", name: "Sample Customer" },
};

export const SAMPLE_ORDERS: Order[] = [
  {
    id: "1",
    reference: "LP-2614",
    placedAt: "2026-12-09T15:02:00Z",
    item: "The Keepsake Case — 8×10″",
    priceCents: 8500,
    stage: "proof_ready",
    pet: { id: "p1", name: "Biscuit", dates: "2011 — 2026" },
    proof: {
      imageUrl: "/images/keepsake-case.webp",
      inscriptionText: "BISCUIT\n2011 — 2026\nGood boy. Always.",
      sentAt: "2026-12-10T22:40:00Z",
    },
    clinicCode: "ARLINGTON-VET",
  },
  {
    id: "2",
    reference: "LP-2588",
    placedAt: "2026-11-21T18:30:00Z",
    item: "Collar tag keychain",
    priceCents: 2200,
    stage: "delivered",
    pet: { id: "p1", name: "Biscuit", dates: "2011 — 2026" },
    proof: {
      imageUrl: "/images/collar-tag-keychain.webp",
      inscriptionText: "BISCUIT\nGood boy. Always.",
      sentAt: "2026-11-22T01:10:00Z",
      approvedAt: "2026-11-22T14:05:00Z",
    },
    shippingAddress: "Schaumburg, IL 60173",
    trackingUrl: "#",
  },
];
