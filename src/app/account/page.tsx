import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { DeviceAccount } from "@/components/DeviceAccount";
import { ProfileLayouts10 } from "@/components/ProfileLayouts10";
import { ACCOUNT_DEMO } from "@/lib/account/config";
import { getSession, listDemoOrders } from "@/lib/account/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your orders",
  description: "Your Lasting Paws orders, saved pieces and delivery details.",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const session = await getSession();
  return (
    <>
      <SiteHeader />
      <main id="main">
        {session ? (
          <ProfileLayouts10 session={session} orders={listDemoOrders()} />
        ) : (
          <DeviceAccount demoSignIn={ACCOUNT_DEMO} />
        )}
      </main>
      <SiteFooter />
    </>
  );
}
