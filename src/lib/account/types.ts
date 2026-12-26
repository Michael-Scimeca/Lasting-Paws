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
  /** Pictures and PDFs from the workshop, newest first. Empty when the proof
   *  went out by email instead. */
  files: OrderUploadedFile[];
  sentAt: string;
}

export interface OrderUploadedFile {
  name: string;
  url: string;
  isImage: boolean;
}

export interface Order {
  id: string;
  reference: string;
  placedAt: string;
  item: string;
  priceCents: number;
  stage: OrderStage;
  /** Said in place of the stage name, for a pickup or a cancelled order. */
  stageNote?: string;
  cancelled?: boolean;
  pet: Pet;
  /** Catalogue picture of what was ordered. Never shown as the proof. */
  productImage?: string;
  /**
   * What will be engraved, as plain text, line by line per piece. Shown next
   * to the proof so it can be read aloud and proofread.
   */
  inscriptions: { item: string; lines: string[] }[];
  /** Present only once the workshop has sent one. */
  proof?: Proof;
  approvedAt?: string;
  changeRequests?: { at: string; message: string }[];
  shippingAddress?: string;
  trackingUrl?: string;
  clinicCode?: string;
  /** Photos the customer sent with the order. */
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
