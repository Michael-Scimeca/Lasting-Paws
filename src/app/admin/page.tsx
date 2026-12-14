import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { getAdminSettings, listAdminOrders } from "@/lib/admin/store";
import { requireAdmin } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Workshop Admin — Lasting Paws",
  description: "Control center for orders, customer files, deposits, catalog pricing, and store settings.",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  await requireAdmin("/admin");
  const [initialOrders, initialSettings] = await Promise.all([
    listAdminOrders(),
    getAdminSettings(),
  ]);

  return (
    <>
      <SiteHeader />
      <main id="main">
        <AdminDashboardClient
          initialOrders={initialOrders}
          initialSettings={initialSettings}
        />
      </main>
      <SiteFooter />
    </>
  );
}

