import { NextResponse } from "next/server";
import { getAdminSettings, saveAdminSettings, type AdminSettings } from "@/lib/admin/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getAdminSettings();
  return NextResponse.json({ settings });
}

export async function PATCH(request: Request) {
  let body: Partial<AdminSettings>;
  try {
    body = (await request.json()) as Partial<AdminSettings>;
  } catch {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  const settings = await saveAdminSettings(body);
  return NextResponse.json({ settings });
}

