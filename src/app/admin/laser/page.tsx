import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { Ray5PhotoPanel } from "@/components/Ray5PhotoPanel";
import { Ray5TestGridPanel } from "@/components/Ray5TestGridPanel";

export const metadata = {
  title: "Laser bench — admin",
  robots: { index: false, follow: false },
};

export default function LaserBenchPage() {
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section style={{ paddingTop: 32, paddingBottom: 96 }}>
          <div className="wrap" style={{ maxWidth: 960 }}>
            <nav
              aria-label="Workshop admin navigation"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 24,
                paddingBottom: 16,
                borderBottom: "1px solid var(--line)",
              }}
            >
              <PawLink href="/admin" className="btn btn-sm btn-ghost">
                Workshop Admin
              </PawLink>
              <PawLink href="/admin/inventory" className="btn btn-sm btn-ghost">
                Inventory
              </PawLink>
              <PawLink href="/admin/laser" className="btn btn-sm btn-primary" aria-current="page">
                Laser Bench
              </PawLink>
              <PawLink href="/admin/wrapping-paper" className="btn btn-sm btn-ghost">
                Wrapping Paper (16)
              </PawLink>
            </nav>

            <p className="kicker" style={{ opacity: 0.6 }}>Admin · bench</p>
            <h1 style={{ marginTop: 8 }}>Laser bench</h1>
            <p style={{ maxWidth: 680, color: "var(--ink-soft)" }}>
              The published material tables cover 34 materials for a 10&nbsp;W diode — no slate, and
              no photo settings at all. Burn a grid on the material you actually use, pick the tile
              that looks right, and save it. Saved settings appear in the engrave and cut dropdowns
              on every order.
            </p>
            <div style={{ marginTop: 24 }}>
              <Ray5TestGridPanel />
            </div>

            <h2 style={{ marginTop: 44 }}>Photo engraving</h2>
            <p style={{ maxWidth: 680, color: "var(--ink-soft)" }}>
              The proof below is the real burn map, not an impression of one — same dither and
              tone pipeline the toolpath uses. If it looks muddy here it will look muddy on the
              wood, and fixing it now costs nothing.
            </p>
            <div style={{ marginTop: 16 }}>
              <Ray5PhotoPanel />
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
