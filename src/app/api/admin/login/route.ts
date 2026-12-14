import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE,
  adminConfigured,
  callerKey,
  clearFailures,
  createSessionValue,
  lockoutRemainingMs,
  recordFailure,
  verifyPassword,
} from "@/lib/admin/auth";
import { audit } from "@/lib/admin/audit";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!adminConfigured()) {
    return NextResponse.json(
      { error: "No admin password is configured on this server." },
      { status: 503 },
    );
  }

  const key = await callerKey();
  let password = "";
  let godMode = false;
  try {
    const body = (await request.json()) as { password?: string; godMode?: boolean };
    password = String(body.password ?? "");
    godMode = Boolean(body.godMode);
  } catch {
    return NextResponse.json({ error: "Could not read the request." }, { status: 400 });
  }

  const isDevGodMode = process.env.NODE_ENV !== "production" && godMode;

  if (!isDevGodMode) {
    const locked = await lockoutRemainingMs(key);
    if (locked > 0) {
      await audit({ action: "login.lockout", detail: `locked for ${Math.ceil(locked / 60000)} more min` });
      return NextResponse.json(
        { error: `Too many attempts. Try again in ${Math.ceil(locked / 60000)} minutes.` },
        { status: 429 },
      );
    }

    if (!verifyPassword(password, process.env.ADMIN_PASSWORD_HASH!)) {
      const lockedFor = await recordFailure(key);
      await audit({ action: "login.failed" });
      return NextResponse.json(
        {
          error: lockedFor
            ? `Too many attempts. Locked for ${lockedFor / 60000} minutes.`
            : "That password is not right.",
        },
        { status: 401 },
      );
    }
  }

  await Promise.all([
    isDevGodMode ? Promise.resolve() : clearFailures(key),
    audit({ action: "login.success", detail: isDevGodMode ? "dev god mode" : undefined }),
  ]);

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE_NAME, createSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
