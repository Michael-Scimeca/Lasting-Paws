import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Image from "next/image";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PreviewBanner } from "@/components/PreviewBanner";
import { StageTracker } from "@/components/StageTracker";
import { ProofActions } from "@/components/ProofActions";
import { getOrder } from "@/lib/account/store";
import { STAGE_LABEL } from "@/lib/account/types";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
};

export default async function OrderPage({
  params,
}: {
  params: Promise<{ reference: string }>;
}) {
  const { reference } = await params;
  const order = await getOrder(reference);
  if (!order) notFound();

  const awaitingApproval = order.stage === "proof_ready" && order.proof && !order.proof.approvedAt;

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="hero" style={{ paddingBottom: 24 }}>
          <div className="wrap policy-wrap">
            <p style={{ marginBottom: 14 }}>
              <Link href="/account">&larr; All your orders</Link>
            </p>
            <h1>{order.pet.name}</h1>
            <p className="lede" style={{ marginBottom: 0 }}>
              {order.item} · {order.reference}
            </p>
          </div>
        </section>

        <section style={{ paddingTop: 0 }}>
          <div className="wrap policy-wrap">
            <PreviewBanner />

            <div className="acct-card">
              <h2 className="acct-h2">Where it is</h2>
              <StageTracker stage={order.stage} />
              <p className="acct-sub" style={{ marginBottom: 0 }}>
                {STAGE_LABEL[order.stage]}
                {order.trackingUrl && (
                  <>
                    {" · "}
                    <a href={order.trackingUrl}>Track your parcel</a>
                  </>
                )}
              </p>
            </div>

            {order.proof && (
              <div className="acct-card">
                <h2 className="acct-h2">
                  {awaitingApproval ? "Check this before we cut it" : "Your proof"}
                </h2>

                <div className="acct-proof">
                  <Image
                    src={order.proof.imageUrl}
                    alt={`Engraving proof for ${order.pet.name}`}
                    width={520}
                    height={520}
                    className="acct-proof-img"
                  />
                  <div>
                    <p className="acct-sub">
                      The inscription, as it will be engraved. Read every line — this is what we
                      cut.
                    </p>
                    {/* Plain text beside the image so it can be read by a screen
                        reader and proofread properly. Never only an image. */}
                    <pre className="acct-inscription">{order.proof.inscriptionText}</pre>
                    {order.proof.approvedAt ? (
                      <p className="acct-approved">
                        Approved{" "}
                        {new Date(order.proof.approvedAt).toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                        .
                      </p>
                    ) : (
                      <ProofActions reference={order.reference} />
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="acct-card">
              <h2 className="acct-h2">If something&rsquo;s wrong</h2>
              <p>
                Before you approve, changes are free and there&rsquo;s no limit on them — just ask.
                You can also cancel for a full refund right up until you approve.
              </p>
              <p style={{ marginBottom: 0 }}>
                After approval, email us straight away and we&rsquo;ll tell you honestly whether
                it&rsquo;s been cut. If a date turns out wrong, we remake it at material cost rather
                than full price. <Link href="/refunds">Refunds &amp; remakes</Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
