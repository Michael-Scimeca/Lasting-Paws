import { NextResponse } from "next/server";
import { promises as fs } from "fs";
import { assertAdminApi } from "@/lib/admin/auth";
import { updateJsonFile } from "@/lib/fileLock";
import { dataPath } from "@/lib/dataDir";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE = dataPath(".admin", "checklist.json");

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
  const { id, done, note } = body;
  if (typeof id !== "string" || !id) return NextResponse.json({ error: "Missing id." }, { status: 400 });

  try {
    const state = await updateJsonFile<State>(FILE, {}, (current) => ({
      ...current,
      [id]: {
        done: done ?? current[id]?.done ?? false,
        note: note ?? current[id]?.note,
        updatedAt: new Date().toISOString(),
      },
    }));
    return NextResponse.json({ state });
  } catch (err) {
    console.error("[checklist] write failed", err);
    return NextResponse.json({ error: "Could not save." }, { status: 500 });
  }
}
