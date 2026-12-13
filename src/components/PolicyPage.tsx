import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { POLICIES, type Policy } from "@/data/policies";

export function PolicyPage({ slug }: { slug: string }) {
  const policy: Policy | undefined = POLICIES[slug];
  if (!policy) return null;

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
              dangerouslySetInnerHTML={{ __html: policy.bodyHtml }}
            />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
