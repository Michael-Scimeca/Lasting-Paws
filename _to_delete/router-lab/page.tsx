"use client";

import { useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { KeepsakeRouter } from "@/components/KeepsakeRouter";
import type { NeedTag } from "@/data/catalog";

/**
 * Workshop-only. The 8-way photo-layout comparison for the keepsake router
 * lives here rather than on the homepage, so customers never see the
 * comparison bar. Pick a winner here, then set it on the homepage:
 *
 *   <KeepsakeRouter layout="02" ... />
 */
export default function RouterLabPage() {
  const [selected, setSelected] = useState<NeedTag[]>([]);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <section style={{ padding: "40px 0 96px" }}>
          <div className="wrap">
            <p
              style={{
                fontSize: "0.76rem",
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                opacity: 0.6,
                marginBottom: 10,
              }}
            >
              Workshop only · not linked, not indexed
            </p>
            <h1 style={{ fontSize: "clamp(2rem, 4vw, 3rem)", marginBottom: 10 }}>
              Keepsake router layouts
            </h1>
            <p className="lede narrow" style={{ marginBottom: 32 }}>
              Compare the eight photo layouts. When you pick one, set it on the homepage with the{" "}
              <code>layout</code> prop on <code>&lt;KeepsakeRouter /&gt;</code> — the homepage never
              renders this comparison bar.
            </p>

            <KeepsakeRouter selected={selected} onChange={setSelected} showLayoutPicker />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
