import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { assertAdminApi } from "@/lib/admin/auth";
import { listAdminOrders } from "@/lib/admin/store";
import { purgeDue, FILE_RETENTION_DAYS, FINANCIAL_RETENTION_YEARS } from "@/lib/admin/retention";
import { currentTermsStamp } from "@/lib/terms";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function dirStats(dir: string) {
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    let files = 0;
    let bytes = 0;
    let newest = 0;
    for (const e of entries) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) {
        const sub = await dirStats(full);
        files += sub.files;
        bytes += sub.bytes;
        newest = Math.max(newest, sub.newest);
      } else {
        const st = await fs.stat(full);
        files += 1;
        bytes += st.size;
        newest = Math.max(newest, st.mtimeMs);
      }
    }
    return { files, bytes, newest };
  } catch {
    return { files: 0, bytes: 0, newest: 0 };
  }
}

export async function GET() {
  const denied = await assertAdminApi();
  if (denied) return denied;

  let versions = { next: "unknown", react: "unknown" };
  try {
    const [n, r] = await Promise.all([
      fs.readFile(path.join(process.cwd(), "node_modules/next/package.json"), "utf8"),
      fs.readFile(path.join(process.cwd(), "node_modules/react/package.json"), "utf8"),
    ]);
    versions = { next: JSON.parse(n).version, react: JSON.parse(r).version };
  } catch {
    // Versions are informational; a missing node_modules should not 500.
  }

  const orders = await listAdminOrders();
  const due = purgeDue(orders);
  const [ordersDir, lockfile] = await Promise.all([
    dirStats(path.join(process.cwd(), ".orders")),
    fs
      .stat(path.join(process.cwd(), "package-lock.json"))
      .then((s) => s.mtimeMs)
      .catch(() => 0),
  ]);

  return NextResponse.json({
    versions,
    dependenciesUpdatedAt: lockfile ? new Date(lockfile).toISOString() : null,
    storage: {
      orderFiles: ordersDir.files,
      orderBytes: ordersDir.bytes,
      newestFileAt: ordersDir.newest ? new Date(ordersDir.newest).toISOString() : null,
    },
    retention: {
      fileRetentionDays: FILE_RETENTION_DAYS,
      financialRetentionYears: FINANCIAL_RETENTION_YEARS,
      purgeDue: due.map((d) => ({
        reference: d.order.reference,
        folder: d.order.folder,
        files: d.state.fileCount,
        overdueBy: Math.abs(d.state.daysUntilPurge ?? 0),
      })),
    },
    termsVersion: currentTermsStamp(),
    secretsConfigured: {
      adminPassword: Boolean(process.env.ADMIN_PASSWORD_HASH),
      sessionSecret: Boolean(process.env.ADMIN_SESSION_SECRET),
      email: Boolean(process.env.RESEND_API_KEY && process.env.ORDER_NOTIFY_EMAIL),
    },
  });
}
