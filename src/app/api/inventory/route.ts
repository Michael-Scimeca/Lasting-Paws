import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { MATERIALS } from "@/data/materials";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";

export const runtime = "nodejs";

const FILE = path.join(process.cwd(), ".inventory", "stock.json");

export interface StockState {
  /** materialId -> units on hand */
  onHand: Record<string, number>;
  /** materialId -> units consumed per day, for the reorder point */
  usagePerDay: Record<string, number>;
  updatedAt: string;
}

function seed(): StockState {
  const onHand: Record<string, number> = {};
  const usagePerDay: Record<string, number> = {};
  for (const m of MATERIALS) {
    onHand[m.id] = 0;
    usagePerDay[m.id] = 0;
  }
  return { onHand, usagePerDay, updatedAt: new Date().toISOString() };
}

async function read(): Promise<StockState> {
  try {
    const raw = await fs.readFile(FILE, "utf8");
    const parsed = JSON.parse(raw) as StockState;
    const base = seed();
    // Keep any material added to the catalogue since the file was written.
    return {
      onHand: { ...base.onHand, ...parsed.onHand },
      usagePerDay: { ...base.usagePerDay, ...parsed.usagePerDay },
      updatedAt: parsed.updatedAt ?? base.updatedAt,
    };
  } catch {
    return seed();
  }
}

export async function GET() {
  const denied = await assertAdminApi();
  if (denied) return denied;
  return NextResponse.json(await read());
}

export async function POST(request: Request) {
  const denied = await assertAdminApi();
  if (denied) return denied;
  let body: { onHand?: Record<string, number>; usagePerDay?: Record<string, number> };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read the update." }, { status: 400 });
  }

  const current = await read();
  const next: StockState = {
    onHand: { ...current.onHand },
    usagePerDay: { ...current.usagePerDay },
    updatedAt: new Date().toISOString(),
  };

  const valid = new Set(MATERIALS.map((m) => m.id));
  for (const [id, v] of Object.entries(body.onHand ?? {})) {
    if (valid.has(id) && Number.isFinite(v)) next.onHand[id] = Math.max(0, Number(v));
  }
  for (const [id, v] of Object.entries(body.usagePerDay ?? {})) {
    if (valid.has(id) && Number.isFinite(v)) next.usagePerDay[id] = Math.max(0, Number(v));
  }

  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(next, null, 2), "utf8");
  } catch (err) {
    console.error("[inventory] write failed", err);
    return NextResponse.json({ error: "Could not save stock levels." }, { status: 500 });
  }

  await audit({ action: "inventory.save", detail: "stock counts updated" });
  return NextResponse.json(next);
}
