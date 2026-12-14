import { NextResponse } from "next/server";
import { assertAdminApi } from "@/lib/admin/auth";
import { readAudit } from "@/lib/admin/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = await assertAdminApi();
  if (denied) return denied;

  const url = new URL(request.url);
  const filter = url.searchParams.get("q") ?? "";
  const limit = Math.min(1000, Number(url.searchParams.get("limit")) || 300);
  return NextResponse.json({ entries: await readAudit(limit, filter) });
}
