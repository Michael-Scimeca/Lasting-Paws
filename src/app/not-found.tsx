import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="notfound-sec">
          <div className="wrap">
            <div className="notfound-center">
              <div className="notfound-code" aria-hidden="true">
                404
              </div>
              <h1 className="notfound-title">
                This page <span className="accent-gold">wandered off</span>
              </h1>
              <p className="lede notfound-copy">
                We couldn&rsquo;t find the page you were looking for — the link may have moved or
                been mistyped. Everything we engrave is right back on the home page.
              </p>
              <div className="notfound-actions">
                <PawLink className="btn btn-primary" href="/">
                  Back to home
                </PawLink>
                <PawLink className="btn notfound-btn-outline" href="/order">
                  Start your keepsake
                </PawLink>
                <PawLink className="btn btn-ghost" href="/faq">
                  Read the FAQ
                </PawLink>
                <PawLink className="btn btn-ghost" href="/clinics">
                  For clinics
                </PawLink>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
