import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { OrderForm } from "@/components/OrderForm";

export const metadata: Metadata = {
  title: "Start your keepsake",
  description:
    "Pick a piece, share your pet's name and dates, and lock in your spot with a 50% refundable deposit before we email your scaled proof.",
};

export default async function OrderPage({
  searchParams,
}: {
  searchParams: Promise<{ item?: string; addons?: string }>;
}) {
  const { item, addons } = await searchParams;
  const initialAddons = addons ? addons.split(",").filter(Boolean) : [];

  return (
    <>
      <SiteHeader />

      <main id="main">
        <section style={{ paddingTop: 16, paddingBottom: 72 }}>
          <div className="wrap">
            <div className="order-page-grid">
              <div className="order-page-intro">
                <h1 style={{ fontSize: "clamp(2.5rem, 4.8vw, 4rem)", marginBottom: 12 }}>
                  Start your <span className="accent-gold">keepsake</span>
                </h1>
                <p className="lede" style={{ marginBottom: 22 }}>
                  Pick a piece from the visual menu, tell us their name and what you have, and a
                  50% refundable deposit locks in your workshop spot and scaled proof before we cut
                  a thing.
                </p>

                <div className="order-promises">
                  <div className="order-promise">
                    <span>01</span>
                    <div>
                      <strong>Scaled proof within a day</strong>
                      <p>
                        Check the exact layout, spelling, and dates. Change the wording as many
                        times as you need at no charge.
                      </p>
                    </div>
                  </div>
                  <div className="order-promise">
                    <span>02</span>
                    <div>
                      <strong>Sized to what you have</strong>
                      <p>
                        Send a photo of your clinic&rsquo;s clay print next to a ruler — you never
                        have to mail anything irreplaceable unless you want us to set it in.
                      </p>
                    </div>
                  </div>
                  <div className="order-promise">
                    <span>03</span>
                    <div>
                      <strong>Any language engraved into wood, slate, leather or metal</strong>
                      <p>
                        Type their name or tribute in any alphabet — Spanish, Polish, Chinese,
                        Japanese, Korean, Arabic, Hebrew, Hindi, Cyrillic, Greek, or accents — at no
                        extra charge.
                      </p>
                    </div>
                  </div>
                  <div className="order-promise">
                    <span>04</span>
                    <div>
                      <strong>Hand-engraved in Schaumburg, IL</strong>
                      <p>
                        Cut and shipped in 5–7 days after you approve, or ready for local pickup in
                        the northwest suburbs.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="order-page-form">
                <OrderForm initialItemId={item} initialAddons={initialAddons} />
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

