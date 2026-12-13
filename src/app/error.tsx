"use client";

import { useEffect } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Lasting Paws route error:", error);
  }, [error]);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section className="notfound-sec">
          <div className="wrap">
            <div className="notfound-center">
              <div className="notfound-code" aria-hidden="true">
                OOPS
              </div>
              <h1 className="notfound-title">
                Something didn&rsquo;t <span className="accent-gold">load cleanly</span>
              </h1>
              <p className="lede notfound-copy">
                Hit try again to reload this page, or head back to the home page. Nothing you were
                working on is lost.
              </p>
              <div className="notfound-actions">
                <button type="button" className="btn btn-primary" onClick={() => reset()}>
                  Try again
                </button>
                <PawLink className="btn notfound-btn-outline" href="/">
                  Back to home
                </PawLink>
                <PawLink className="btn btn-ghost" href="/order">
                  Start your keepsake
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
