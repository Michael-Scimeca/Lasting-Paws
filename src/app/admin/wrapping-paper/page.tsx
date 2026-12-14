import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { AdminWrappingPaperClient } from "@/components/AdminWrappingPaperClient";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Wrapping paper print sheets — admin",
  description:
    "15 print-ready Nano Banana pet memorial wrapping paper designs (dogs, cats, horses, birds, small pets & universal).",
  robots: { index: false, follow: false },
};

export default async function AdminWrappingPaperPage() {
  await requireAdmin("/admin/wrapping-paper");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <section style={{ paddingTop: 32, paddingBottom: 96 }}>
          <div className="wrap" style={{ maxWidth: 1220 }}>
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
              <PawLink href="/admin/laser" className="btn btn-sm btn-ghost">
                Laser Bench
              </PawLink>
              <PawLink
                href="/admin/wrapping-paper"
                className="btn btn-sm btn-primary"
                aria-current="page"
              >
                Wrapping Paper (16)
              </PawLink>
            </nav>

            <p className="kicker" style={{ opacity: 0.6 }}>
              Admin · Packaging Print Studio
            </p>
            <h1 style={{ marginTop: 8 }}>Print-Ready Wrapping Paper Library</h1>
            <p style={{ maxWidth: 740, color: "var(--ink-soft)", marginBottom: 24 }}>
              16 memorial wrapping paper designs matched to Lasting Paws&rsquo; Evening Charcoal,
              Deep Forest, Archival Cream, Muted Sage, and Antique Gold packaging system — grouped
              by animal (dogs, cats, horses, birds, small pets) plus universal patterns for any
              companion. Export full-bleed tiled sheets with press crop marks or download the raw
              300&nbsp;DPI master tile for roll printers.
            </p>

            <AdminWrappingPaperClient />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
