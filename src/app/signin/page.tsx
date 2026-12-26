import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SignInForm } from "@/components/SignInForm";
import { ACCOUNT_DEMO } from "@/lib/account/config";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default function SignInPage() {
  // No accounts yet (see lib/account/config.ts). Orders open with their link.
  if (!ACCOUNT_DEMO) redirect("/account");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section style={{ paddingTop: 24, paddingBottom: 80 }}>
          <div className="wrap">
            <div className="acct-signin-center">
              <h1 style={{ textAlign: "center", marginBottom: 24 }}>
                Sign <span className="accent-gold">in</span>
              </h1>
              <div className="acct-signin">
                <SignInForm />
                <aside className="acct-signin-aside">
                  <div className="acct-signin-note">
                    <h2>You don&rsquo;t need an account</h2>
                    <p>
                      You can order, check your proof and approve it entirely by email. Signing in
                      is only a convenience if you&rsquo;d rather see everything in one place.
                    </p>
                  </div>
                  <div className="acct-signin-note">
                    <h2>No password</h2>
                    <p>
                      We email you a six-digit code instead. There&rsquo;s nothing for you to
                      remember and nothing for us to lose.
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
