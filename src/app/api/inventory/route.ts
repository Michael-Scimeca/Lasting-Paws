import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import { MATERIALS } from "@/data/materials";
import { assertAdminApi } from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";
import { updateJsonFile } from "@/lib/fileLock";
import { dataPath } from "@/lib/dataDir";

export const runtime = "nodejs";

const FILE = dataPath(".inventory", "stock.json");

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

/** Every material in the catalogue, including any added since the last save. */
function complete(saved: Partial<StockState>): StockState {
  const base = seed();
  return {
    onHand: { ...base.onHand, ...saved.onHand },
    usagePerDay: { ...base.usagePerDay, ...saved.usagePerDay },
    updatedAt: saved.updatedAt ?? base.updatedAt,
  };
}

async function read(): Promise<StockState> {
  try {
    return complete(JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<StockState>);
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

  const valid = new Set(MATERIALS.map((m) => m.id));
  const counts = (sent: Record<string, number> | undefined) =>
    Object.fromEntries(
      Object.entries(sent ?? {})
        .filter(([id, v]) => valid.has(id) && Number.isFinite(v))
        .map(([id, v]) => [id, Math.max(0, v)]),
    );

  let next: StockState;
  try {
    next = await updateJsonFile<Partial<StockState>>(FILE, {}, (saved) => {
      const current = complete(saved);
      return {
        onHand: { ...current.onHand, ...counts(body.onHand) },
        usagePerDay: { ...current.usagePerDay, ...counts(body.usagePerDay) },
        updatedAt: new Date().toISOString(),
      };
    }).then(complete);
  } catch (err) {
    console.error("[inventory] write failed", err);
    return NextResponse.json({ error: "Could not save stock levels." }, { status: 500 });
  }

  await audit({ action: "inventory.save", detail: "stock counts updated" });
  return NextResponse.json(next);
}
