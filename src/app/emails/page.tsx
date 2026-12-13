import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { EmailPreviewStudio } from "@/components/EmailPreviewStudio";
import { getAllSampleEmails } from "@/lib/emails/templates";

export const metadata: Metadata = {
  title: "Transactional Emails",
  description:
    "Live preview of Lasting Paws transactional email templates: Confirm Email, Sign-Up Welcome, Order Confirmation, and Delivery Confirmation.",
  robots: { index: false, follow: false },
};

export default function EmailsPage() {
  const emails = getAllSampleEmails();

  return (
    <>
      <SiteHeader />
      <main id="main">
        <EmailPreviewStudio emails={emails} />
      </main>
      <SiteFooter />
    </>
  );
}

