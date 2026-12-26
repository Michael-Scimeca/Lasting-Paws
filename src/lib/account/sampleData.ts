// Sample content for the demo account (see config.ts). Never real orders.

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
    productImage: "/images/keepsake-case.webp",
    inscriptions: [
      { item: "The Keepsake Case", lines: ["Biscuit", "2011 — 2026", "Good boy. Always."] },
    ],
    proof: {
      files: [{ name: "keepsake-case.webp", url: "/images/keepsake-case.webp", isImage: true }],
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
    productImage: "/images/collar-tag-keychain.webp",
    inscriptions: [{ item: "Collar tag keychain", lines: ["Biscuit", "Good boy. Always."] }],
    proof: {
      files: [
        { name: "collar-tag-keychain.webp", url: "/images/collar-tag-keychain.webp", isImage: true },
      ],
      sentAt: "2026-11-22T01:10:00Z",
    },
    approvedAt: "2026-11-22T14:05:00Z",
    shippingAddress: "Schaumburg, IL 60173",
  },
];
