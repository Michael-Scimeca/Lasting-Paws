import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { PawLink } from "@/components/PawTransitionProvider";
import { InventoryClient } from "@/components/InventoryClient";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = {
  title: "Inventory — internal",
  description: "Materials, costs, suppliers and reorder points.",
  robots: { index: false, follow: false },
};

export default async function InventoryPage() {
  await requireAdmin("/admin/inventory");
  return (
    <>
      <SiteHeader />
      <main id="main">
        <div className="wrap" style={{ paddingTop: 24 }}>
          <nav
            aria-label="Workshop admin navigation"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              paddingBottom: 16,
              borderBottom: "1px solid var(--line)",
            }}
          >
            <PawLink href="/admin" className="btn btn-sm btn-ghost">
              Workshop Admin
            </PawLink>
            <PawLink href="/admin/inventory" className="btn btn-sm btn-primary" aria-current="page">
              Inventory
            </PawLink>
            <PawLink href="/admin/laser" className="btn btn-sm btn-ghost">
              Laser Bench
            </PawLink>
            <PawLink href="/admin/wrapping-paper" className="btn btn-sm btn-ghost">
              Wrapping Paper (16)
            </PawLink>
          </nav>
        </div>
        <header className="wrap inv-head">
          <p className="eyebrow">Internal</p>
          <h1>Inventory</h1>
          <p className="inv-head-lede">
            What you have, what it cost, what you can still build, and what to order before
            you run out.
          </p>
        </header>
        <InventoryClient />
      </main>
      <SiteFooter />
    </>
  );
}
