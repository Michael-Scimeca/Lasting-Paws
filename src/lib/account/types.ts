// Domain types for the customer account area.
// Deliberately small: only what a plaque order actually needs.

export type OrderStage =
  | "received"
  | "proof_in_progress"
  | "proof_ready"
  | "approved"
  | "engraving"
  | "shipped"
  | "delivered";

export const STAGE_ORDER: OrderStage[] = [
  "received",
  "proof_in_progress",
  "proof_ready",
  "approved",
  "engraving",
  "shipped",
  "delivered",
];

export const STAGE_LABEL: Record<OrderStage, string> = {
  received: "Received",
  proof_in_progress: "Proof in progress",
  proof_ready: "Proof ready — your turn",
  approved: "Approved",
  engraving: "Engraving",
  shipped: "Shipped",
  delivered: "Delivered",
};

export interface Pet {
  id: string;
  name: string;
  dates: string;
  /** Path under /public, or a signed URL once storage is wired up. */
  photoUrl?: string;
}

export interface Proof {
  /** Image of the layout. */
  imageUrl: string;
  /**
   * The inscription as plain text. Always rendered next to the image so a
   * screen reader user can check spelling — WCAG 2.2, and it catches typos.
   */
  inscriptionText: string;
  sentAt: string;
  approvedAt?: string;
  /** Kept as the record of what was agreed before anything was cut. */
  approvedFromIp?: string;
}

export interface OrderUploadedFile {
  name: string;
  url: string;
  downloadUrl: string;
  isImage: boolean;
}

export interface Order {
  id: string;
  reference: string;
  placedAt: string;
  item: string;
  priceCents: number;
  stage: OrderStage;
  pet: Pet;
  proof?: Proof;
  shippingAddress?: string;
  trackingUrl?: string;
  clinicCode?: string;
  /** Real folder inside .orders/ when backed by a live workshop order. */
  adminFolder?: string;
  /** All customer & workshop files uploaded to this order in .orders/. */
  uploadedFiles?: OrderUploadedFile[];
}

export interface Customer {
  id: string;
  email: string;
  name?: string;
}

export interface Session {
  customer: Customer;
}
