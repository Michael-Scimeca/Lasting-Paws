import { NextResponse } from "next/server";
import { getAdminSettings, saveAdminSettings, type AdminSettings } from "@/lib/admin/store";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const denied = await assertAdminApi();
  if (denied) return denied;
  const settings = await getAdminSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  let body: Partial<AdminSettings>;
  try {
    body = (await request.json()) as Partial<AdminSettings>;
  } catch {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  const settings = await saveAdminSettings(body);
  await audit({ action: "settings.save", detail: "store settings saved" });
  return NextResponse.json({ settings });
}

