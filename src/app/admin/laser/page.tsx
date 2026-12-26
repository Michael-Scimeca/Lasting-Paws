import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { Ray5PhotoPanel } from "@/components/Ray5PhotoPanel";
import { Ray5TestGridPanel } from "@/components/Ray5TestGridPanel";
import { Ray5KerfCombPanel } from "@/components/Ray5KerfCombPanel";
import { Ray5LibraryImport } from "@/components/Ray5LibraryImport";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata = {
  title: "Laser bench — admin",
  robots: { index: false, follow: false },
};

export default async function LaserBenchPage() {
  await requireAdmin("/admin/laser");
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

            <h2 style={{ marginTop: 44 }}>Import settings from LightBurn</h2>
            <p style={{ maxWidth: 680, color: "var(--ink-soft)" }}>
              Most settings that suit this machine were worked out by somebody else and
              published as a <code>.clb</code> material library. Drop one here rather than
              retyping it off a forum post. Nothing is saved until you have looked at it —
              a library written for a CO2 reads perfectly and would be ruinous to run.
            </p>
            <div style={{ marginTop: 16 }}>
              <Ray5LibraryImport />
            </div>

            <h2 style={{ marginTop: 44 }}>Kerf</h2>
            <p style={{ maxWidth: 680, color: "var(--ink-soft)" }}>
              The beam removes a channel about its own width, so a clay recess cut on its own
              line comes out a kerf too big and the disc sits loose in it. Published figures for
              a 10&nbsp;W diode run anywhere from 0.08 to 0.35&nbsp;mm — a range wide enough to be
              no use. Cut the comb on your own stock and measure it instead.
            </p>
            <div style={{ marginTop: 16 }}>
              <Ray5KerfCombPanel />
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
