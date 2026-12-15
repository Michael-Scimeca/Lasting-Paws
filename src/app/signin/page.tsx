import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PreviewBanner } from "@/components/PreviewBanner";
import { SignInForm } from "@/components/SignInForm";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
  description:
    "See your Lasting Paws orders, check a proof and track production. No password — we email you a six-digit code.",
};

export default function SignInPage() {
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
              <PreviewBanner />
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
