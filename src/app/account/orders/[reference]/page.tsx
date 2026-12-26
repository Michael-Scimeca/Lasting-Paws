import type { Metadata } from "next";
import { PawLink } from "@/components/PawTransitionProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { StageTracker } from "@/components/StageTracker";
import { ProofActions } from "@/components/ProofActions";
import { getAdminSettings, readRawOrder } from "@/lib/admin/store";
import { amountDueNow, canPayByCard } from "@/lib/payments";
import { formatMoney } from "@/lib/pricing";
import { openOrder, toCustomerOrder } from "@/lib/account/customerOrder";
import { getDemoOrder } from "@/lib/account/store";
import { STAGE_LABEL, type Order, type OrderUploadedFile } from "@/lib/account/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false, follow: false },
  // The address of this page is what opens it, so it is not passed on to the
  // carrier or anyone else a link here goes to.
  referrer: "no-referrer",
};

const longDay = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Chicago",
  });

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>;
  searchParams: Promise<{ key?: string | string[]; paid?: string; pay?: string }>;
}) {
  const [{ reference }, { key, paid, pay }] = await Promise.all([params, searchParams]);
  const access = await openOrder(reference, typeof key === "string" ? key : undefined);
  const order = access ? toCustomerOrder(access) : getDemoOrder(reference);
  const { workshopEmail } = await getAdminSettings();
  const raw = access?.key ? await readRawOrder(access.folder) : null;
  const due = access && raw && canPayByCard(access.record, raw) ? amountDueNow(access.record) : null;

  return (
    <>
      <SiteHeader />
      <main id="main">
        {order ? (
          <OrderView
            order={order}
            orderKey={access?.key}
            workshopEmail={workshopEmail}
            due={due?.amount}
            paid={Array.isArray(raw?.stripePayments) && !due}
            justPaid={paid === "1" && (!due || Boolean(raw?.stripeSessionId))}
            payFailed={pay === "failed"}
          />
        ) : (
          // The same words whether the number is wrong, the key is wrong or
          // there is no such order, so the page can't be used to find any.
          <section className="notfound-sec">
            <div className="wrap">
              <div className="notfound-center">
                <h1 className="notfound-title">
                  This page needs your <span className="accent-gold">private link</span>
                </h1>
                <p className="lede notfound-copy">
                  An order opens with the link you were given when you placed it. If you can&rsquo;t
                  find it, email <a href={`mailto:${workshopEmail}`}>{workshopEmail}</a> and
                  we&rsquo;ll send it again.
                </p>
                <div className="notfound-actions">
                  <PawLink className="btn btn-primary" href="/account">
                    Orders placed on this device
                  </PawLink>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}

function FileStrip({ label, files }: { label: string; files: OrderUploadedFile[] }) {
  return (
    <div className="acct-proof-strip" style={{ marginTop: 14 }}>
      <span className="acct-proof-strip-label">{label}</span>
      <div className="acct-proof-thumbs">
        {files.map((file) => (
          <a
            key={file.name}
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="acct-proof-mini"
            title={`Open ${file.name} full size`}
          >
            {file.isImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img decoding="async" loading="lazy" src={file.url} alt={file.name} />
            ) : (
              <span>{file.name.split(".").pop()?.toUpperCase()}</span>
            )}
          </a>
        ))}
      </div>
    </div>
  );
}

function OrderView({
  order,
  orderKey,
  workshopEmail,
  due,
  paid,
  justPaid,
  payFailed,
}: {
  order: Order;
  orderKey?: string;
  workshopEmail: string;
  /** What can be paid by card now. */
  due?: number;
  /** Everything asked for so far has been paid by card. */
  paid: boolean;
  /** Back from Stripe's page. Its own message is what marks the order. */
  justPaid: boolean;
  payFailed: boolean;
}) {
  const waiting = order.stage === "proof_ready" && !order.cancelled;
  const lead = order.proof?.files.find((f) => f.isImage);
  const otherProofs = order.proof?.files.filter((f) => f !== lead) ?? [];

  return (
    <>
      <section className="hero" style={{ paddingBottom: 24 }}>
        <div className="wrap policy-wrap">
          <p style={{ marginBottom: 14 }}>
            <PawLink href="/account">&larr; All your orders</PawLink>
          </p>
          <h1>{order.pet.name}</h1>
          <p className="lede" style={{ marginBottom: 0 }}>
            {order.item} · {order.reference}
          </p>
        </div>
      </section>

      <section style={{ paddingTop: 0 }}>
        <div className="wrap policy-wrap">
          {(due !== undefined || (paid && justPaid)) && (
            <div className="acct-card" role="status">
              {due === undefined ? (
                <>
                  <h2 className="acct-h2">Thank you, your payment arrived</h2>
                  <p className="acct-sub" style={{ marginBottom: 0 }}>
                    We&rsquo;ll email your proof next. Keep this page&rsquo;s link: it&rsquo;s how
                    you get back to your order.
                  </p>
                </>
              ) : justPaid ? (
                <>
                  <h2 className="acct-h2">We&rsquo;re confirming your payment</h2>
                  <p className="acct-sub" style={{ marginBottom: 0 }}>
                    This usually takes under a minute. Reload this page to check. You don&rsquo;t need
                    to pay again.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="acct-h2">{formatMoney(due)} to pay</h2>
                  {payFailed && (
                    <p className="acct-sub">
                      We couldn&rsquo;t open the payment page. You haven&rsquo;t been charged. Please
                      try again in a minute.
                    </p>
                  )}
                  <form method="post" action={`/api/orders/${order.reference}/pay`}>
                    <input type="hidden" name="key" value={orderKey} />
                    <button type="submit" className="btn btn-primary">
                      Pay {formatMoney(due)} by card
                    </button>
                  </form>
                </>
              )}
            </div>
          )}

          <div className="acct-card">
            <h2 className="acct-h2">Where it is</h2>
            {!order.cancelled && <StageTracker stage={order.stage} />}
            <p className="acct-sub" style={{ marginBottom: 0 }}>
              {order.stageNote ?? STAGE_LABEL[order.stage]}
              {order.trackingUrl && (
                <>
                  {" · "}
                  <a href={order.trackingUrl}>Track your parcel</a>
                </>
              )}
            </p>
          </div>

          {!order.cancelled && (
            <div className="acct-card">
              <h2 className="acct-h2">
                {waiting ? "Check this before we cut it" : order.proof ? "Your proof" : "What we have from you"}
              </h2>
              <div className="acct-proof">
                <div>
                  {lead ? (
                    <a href={lead.url} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        decoding="async"
                        src={lead.url}
                        alt={`Engraving proof for ${order.pet.name}`}
                        className="acct-proof-img"
                        style={{ width: "100%", height: "auto", display: "block" }}
                      />
                    </a>
                  ) : order.proof && otherProofs.length === 0 ? (
                    <p className="acct-sub">We sent this proof to you by email.</p>
                  ) : null}
                  {otherProofs.length > 0 && <FileStrip label="Proof files" files={otherProofs} />}
                  {order.uploadedFiles && order.uploadedFiles.length > 0 && (
                    <FileStrip label="Photos you sent" files={order.uploadedFiles} />
                  )}
                  {!order.proof && (
                    <p className="acct-sub">
                      Your proof will appear here when it&rsquo;s ready. Nothing is cut until you
                      approve it.
                    </p>
                  )}
                </div>
                <div>
                  {order.inscriptions.length > 0 && (
                    <>
                      <p className="acct-sub">
                        The inscription, as it will be engraved. Please read every line.
                      </p>
                      {/* Plain text beside the image so it can be read by a screen
                          reader and proofread properly. Never only an image. */}
                      {order.inscriptions.map((i, n) => (
                        <div key={n}>
                          {order.inscriptions.length > 1 && <p className="acct-sub">{i.item}</p>}
                          <pre className="acct-inscription">{i.lines.join("\n")}</pre>
                        </div>
                      ))}
                    </>
                  )}
                  {order.changeRequests?.map((c) => (
                    <p key={c.at} className="acct-sub">
                      <strong>You asked on {longDay(c.at)}:</strong> {c.message}
                    </p>
                  ))}
                  {order.approvedAt && <p className="acct-approved">Approved {longDay(order.approvedAt)}</p>}
                  {waiting && <ProofActions reference={order.reference} orderKey={orderKey} />}
                </div>
              </div>
            </div>
          )}

          <div className="acct-card">
            <h2 className="acct-h2">Details</h2>
            <dl className="acct-dl">
              <dt>Ordered</dt>
              <dd>{longDay(order.placedAt)}</dd>
              <dt>Total</dt>
              <dd>${(order.priceCents / 100).toFixed(2)}</dd>
              {order.shippingAddress && (
                <>
                  <dt>Shipping to</dt>
                  <dd>{order.shippingAddress}</dd>
                </>
              )}
            </dl>
            <p className="acct-sub" style={{ marginBottom: 0 }}>
              Something wrong here? Email{" "}
              <a href={`mailto:${workshopEmail}?subject=${encodeURIComponent(`Order ${order.reference}`)}`}>
                {workshopEmail}
              </a>
              . Keep this page&rsquo;s link private: anyone who has it can open your order.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
