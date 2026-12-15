import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ProfileLayouts10 } from "@/components/ProfileLayouts10";
import { AccountGateActions } from "@/components/AccountGateActions";
import { getSession, listOrders } from "@/lib/account/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your profile & orders",
  description: "Your Lasting Paws profile information, active orders, proofs, and past orders.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await getSession();
  const orders = await listOrders();

  if (!session) {
    return (
      <>
        <SiteHeader />
        <main id="main">
          <section className="notfound-sec">
            <div className="wrap">
              <div className="notfound-center">
                <h1 className="notfound-title">
                  Sign in to view <span className="accent-gold">your profile</span>
                </h1>
                <p className="lede notfound-copy">
                  You&rsquo;re currently signed out. Sign in with a six-digit email code — or use
                  God Mode in the bottom-left Dev menu to preview the signed-in profile.
                </p>
                <AccountGateActions />
              </div>
            </div>
          </section>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main id="main">
        <ProfileLayouts10 session={session} orders={orders} />
      </main>
      <SiteFooter />
    </>
  );
}
