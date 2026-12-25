import { NextRequest, NextResponse } from "next/server";
import { assertAdminApi } from "@/lib/admin/auth";
import { createHandoffToken } from "@/lib/handoffLink";
import { audit } from "@/lib/admin/audit";
import { publicOrigin } from "@/lib/publicOrigin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Mints a share link for one job.
 *
 * Signed here rather than in the browser: the secret that makes the link
 * trustworthy is the same one that guards the admin session, and it does not
 * leave the server. The link is written to the audit log because it is the one
 * action in the admin that hands a customer's order to somebody outside it.
 */
export async function POST(request: NextRequest) {
  const denied = await assertAdminApi();
  if (denied) return denied;

  let body: { query?: string; reference?: string; ttlDays?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (!body.query || !body.reference) {
    return NextResponse.json({ error: "A job is required." }, { status: 400 });
  }

  let token: string;
  try {
    token = createHandoffToken(body.query, body.reference, body.ttlDays ?? 30);
  } catch {
    return NextResponse.json(
      { error: "Share links need ADMIN_SESSION_SECRET to be set." },
      { status: 500 }
    );
  }

  await audit({
    action: "handoff.link",
    detail: `share link minted for ${body.reference}`,
  });
  return NextResponse.json({ url: `${publicOrigin(request)}/handoff/${token}` });
}
