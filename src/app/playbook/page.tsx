import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PLAYBOOK_TITLE, PLAYBOOK_DESCRIPTION, PLAYBOOK_HTML } from "@/data/playbook";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: PLAYBOOK_TITLE,
  description: PLAYBOOK_DESCRIPTION,
  // Internal working document — keep it out of search results.
  robots: { index: false, follow: false },
};

export default async function PlaybookPage() {
  await requireAdmin("/playbook");
  return (
    <>
      <SiteHeader />

      <main id="main">
        <section className="hero" style={{ paddingBottom: 24 }}>
          <div className="wrap policy-wrap">
            <p className="eyebrow">Internal</p>
            <h1>{PLAYBOOK_TITLE}</h1>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="wrap policy-wrap">
            <div
              className="policy-body playbook-body"
              dangerouslySetInnerHTML={{ __html: PLAYBOOK_HTML }}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
