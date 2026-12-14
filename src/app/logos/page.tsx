import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { LogoStudio12 } from "@/components/LogoStudio12";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "24 Brand Logo Layouts",
  description: "Interactive explorer of 12 live Barlow Condensed vector logo lockups + 12 Nano Banana logo concepts.",
  robots: { index: false, follow: false },
};

export default async function LogosPage() {
  await requireAdmin("/logos");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <LogoStudio12 />
      </main>
      <SiteFooter />
    </>
  );
}
