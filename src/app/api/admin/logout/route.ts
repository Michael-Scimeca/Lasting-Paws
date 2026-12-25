import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, isCrossSite } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (isCrossSite(request)) {
    return NextResponse.json({ error: "Request refused." }, { status: 403 });
  }
  await audit({ action: "logout" });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}
