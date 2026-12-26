import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { POLICIES, type Policy } from "@/data/policies";
import { fillFacts, fillFactsHtml } from "@/lib/storeFacts";
import { currentStoreFacts } from "@/lib/storeFactsServer";

export async function policyMetadata(slug: string): Promise<Metadata> {
  const policy = POLICIES[slug];
  return { title: policy.title, description: fillFacts(policy.description, await currentStoreFacts()) };
}

export async function PolicyPage({ slug }: { slug: string }) {
  const policy: Policy | undefined = POLICIES[slug];
  if (!policy) return null;
  const facts = await currentStoreFacts();

  return (
    <>
      <SiteHeader />

      <main id="main">
        <section className="hero" style={{ paddingBottom: 24 }}>
          <div className="wrap policy-wrap">
            <h1>{policy.title}</h1>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="wrap policy-wrap">
            <div
              className="policy-body"
              dangerouslySetInnerHTML={{ __html: fillFactsHtml(policy.bodyHtml, facts) }}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
