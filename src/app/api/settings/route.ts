import { NextResponse } from "next/server";
import { getAdminSettings } from "@/lib/admin/store";
import { toPublicSettings } from "@/lib/publicSettings";

export const dynamic = "force-dynamic";

/** The settings customers' pages run on. Only the public ones, by name. */
export async function GET() {
  return NextResponse.json(
    { settings: toPublicSettings(await getAdminSettings()) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
