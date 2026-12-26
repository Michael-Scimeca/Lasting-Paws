import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { adminConfigured, isAdmin, LOGIN_LIMITS } from "@/lib/admin/auth";
import { AdminLoginForm } from "@/components/AdminLoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Login as Admin",
  robots: { index: false, follow: false, nocache: true },
};

/**
 * Where to go after signing in: a path on this site, or the admin.
 *
 * Decided by the same parser the browser will use. Checking for "//" by hand
 * missed "/\\evil.example", which browsers read as another site.
 */
function safeRedirectTarget(next: string | string[] | undefined): string {
  if (typeof next !== "string" || !next.startsWith("/")) return "/admin";
  const here = "http://here.invalid";
  try {
    const url = new URL(next, here);
    return url.origin === here ? url.pathname + url.search + url.hash : "/admin";
  } catch {
    return "/admin";
  }
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const target = safeRedirectTarget(next);
  if (await isAdmin()) redirect(target);

  if (!adminConfigured()) {
    return (
      <>
        <SiteHeader />
        <main id="main" className="wrap lp-login-wrap">
          <div className="lp-login-card">
            <p className="eyebrow">Workshop</p>
            <h1>Set a password first</h1>
            <p>
              The admin is closed until a password is configured, so it can&rsquo;t be reached by
              anyone who guesses the address. Run this once in the project folder:
            </p>
            <pre className="lp-login-pre">
              node scripts/set-admin-password.mjs &quot;your passphrase&quot;
            </pre>
            <p>
              Put the two lines it prints into <code>.env.local</code> and restart the dev server.
              Use a passphrase of four or five random words &mdash; NIST asks for at least 15
              characters when a password is the only factor.
            </p>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="main" className="wrap lp-login-wrap">
        <div className="lp-login-card">
          <p className="eyebrow">Schaumburg workshop</p>
          <h1>
            Login as <span className="accent-gold">Admin</span>
          </h1>
          <p>This is the order and customer file control center.</p>
          <AdminLoginForm
            next={target}
            lockoutAfter={LOGIN_LIMITS.maxFailures}
            allowGodMode={process.env.NODE_ENV !== "production"}
          />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
