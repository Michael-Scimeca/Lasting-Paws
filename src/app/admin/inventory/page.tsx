import type { Metadata } from "next";
import { InventoryClient } from "@/components/InventoryClient";

export const metadata: Metadata = {
  title: "Inventory — internal",
  description: "Materials, costs, suppliers and reorder points.",
  robots: { index: false, follow: false },
};

export default function InventoryPage() {
  return (
    <main>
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
  );
}
