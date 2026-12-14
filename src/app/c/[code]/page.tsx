import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { ClinicWelcome } from "@/components/ClinicWelcome";
import { findClinicByCode } from "@/data/clinics";

export const metadata: Metadata = {
  title: "Your clinic sent you",
  description:
    "Hand-engraved pet memorial keepsakes, cut to fit the clay paw print your veterinary clinic sent home with you.",
  robots: { index: false, follow: false },
};

export default async function ClinicReferralPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const clinic = findClinicByCode(code);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <ClinicWelcome code={code.toUpperCase()} clinic={clinic ?? null} />
      </main>
      <SiteFooter />
    </>
  );
}
