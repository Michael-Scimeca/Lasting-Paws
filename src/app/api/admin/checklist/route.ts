import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { assertAdminApi } from "@/lib/admin/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE = path.join(process.cwd(), ".admin", "checklist.json");

/** itemId -> { done, note, updatedAt } */
type State = Record<string, { done: boolean; note?: string; updatedAt: string }>;

async function read(): Promise<State> {
  try {
    return JSON.parse(await fs.readFile(FILE, "utf8")) as State;
  } catch {
    return {};
  }
}

export async function GET() {
  const denied = await assertAdminApi();
  if (denied) return denied;
  return NextResponse.json({ state: await read() });
}

export async function POST(request: Request) {
  const denied = await assertAdminApi();
  if (denied) return denied;

  let body: { id?: string; done?: boolean; note?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Could not read the update." }, { status: 400 });
  }
  if (!body.id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  const state = await read();
  const existing = state[body.id];
  state[body.id] = {
    done: body.done ?? existing?.done ?? false,
    note: body.note !== undefined ? body.note : existing?.note,
    updatedAt: new Date().toISOString(),
  };

  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(state, null, 2), "utf8");
  } catch {
    return NextResponse.json({ error: "Could not save." }, { status: 500 });
  }
  return NextResponse.json({ state });
}
