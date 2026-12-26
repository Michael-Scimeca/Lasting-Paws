import { promises as fs } from "fs";
import { headers } from "next/headers";
import path from "path";
import { clientIpFrom } from "@/lib/clientIp";
import { dataPath } from "@/lib/dataDir";

/**
 * Append-only admin audit log.
 *
 * Written by the server, never editable from the UI. This is the evidence for
 * three things that are likely in this business: proving FTC Mail Order Rule
 * compliance (the burden of proof is on the seller), answering a chargeback
 * months later, and working out what was touched after a suspected breach.
 */

const LOG_FILE = dataPath(".admin", "audit.log");

export type AuditAction =
  | "login.success"
  | "login.failed"
  | "login.lockout"
  | "logout"
  | "order.create"
  | "order.status"
  | "order.payment"
  /* Stripe said the money arrived, or arrived and matched nothing owed. */
  | "order.payment.received"
  | "order.payment.check"
  | "order.tracking"
  | "order.notes"
  | "order.delay_notice"
  | "order.cancel"
  | "order.refund"
  | "order.delete"
  /* Done by the customer, on their private order page. */
  | "order.proof.approved"
  | "order.proof.change_request"
  /* A customer's job was handed to somebody outside the admin. The link
   * carries its own authority and cannot be revoked before it expires, so
   * the moment it was minted is worth keeping. */
  | "handoff.link"
  /* The workshop copied a customer's private link, to send with a proof. */
  | "order.customer_link"
  /* The workshop changed the piece away from what the customer approved,
   * or put it back. On a memorial that is worth a line in the log. */
  | "order.item.build"
  | "order.item.build.revert"
  | "file.download"
  | "file.upload"
  | "file.delete"
  | "file.purge"
  | "settings.save"
  | "catalog.save"
  | "inventory.save"
  | "export.run";

export interface AuditEntry {
  at: string;
  action: AuditAction;
  /** Order folder, file name, material id — whatever the action touched. */
  target?: string;
  /** Short human-readable description of the change. */
  detail?: string;
  from?: string;
  to?: string;
  ip?: string;
}

/** Append one entry. Never throws — logging must not break the action. */
export async function audit(entry: Omit<AuditEntry, "at" | "ip">): Promise<void> {
  try {
    let ip = "";
    try {
      const h = await headers();
      ip = clientIpFrom(h);
    } catch {
      // Outside a request context (a script, a background job) — no IP to record.
    }
    const line = JSON.stringify({ at: new Date().toISOString(), ...entry, ip } satisfies AuditEntry);
    await fs.mkdir(path.dirname(LOG_FILE), { recursive: true });
    await fs.appendFile(LOG_FILE, line + "\n", "utf8");
  } catch (err) {
    console.error("[audit] could not write entry", err);
  }
}

/** Most recent entries first. `filter` matches target or detail. */
export async function readAudit(limit = 300, filter = ""): Promise<AuditEntry[]> {
  let raw: string;
  try {
    raw = await fs.readFile(LOG_FILE, "utf8");
  } catch {
    return [];
  }
  const needle = filter.trim().toLowerCase();
  const out: AuditEntry[] = [];
  const lines = raw.split("\n");
  for (let i = lines.length - 1; i >= 0 && out.length < limit; i--) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const entry = JSON.parse(line) as AuditEntry;
      if (needle) {
        const hay = `${entry.action} ${entry.target ?? ""} ${entry.detail ?? ""}`.toLowerCase();
        if (!hay.includes(needle)) continue;
      }
      out.push(entry);
    } catch {
      // A malformed line should not hide the rest of the log.
    }
  }
  return out;
}
