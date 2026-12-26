import { promises as fs } from "fs";
import path from "path";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { getAdminSettings } from "@/lib/admin/store";
import { fillReferralCard } from "@/lib/referralCard.mjs";
import { CONTACT_PHONE, SITE_DOMAIN } from "@/lib/site";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * The workshop's own papers: the business plan, the supplier sheet, the counter
 * sign and the referral card's print sheet. They used to sit in public/, where
 * anyone who guessed the address could read the margins.
 */
const PAGES = new Set(["plan.html", "supply.html", "sign.html", "referral-card-print.html"]);

export async function GET(_request: Request, context: { params: Promise<{ page: string }> }) {
  const { page } = await context.params;
  const name = page.endsWith(".html") ? page : `${page}.html`;
  if (name === "ideas.html") redirect("/ideas");
  if (!PAGES.has(name)) return new Response("Not found", { status: 404 });
  await requireAdmin(`/admin/business/${name}`);
  let html = await fs.readFile(path.join(process.cwd(), "content", "business", name), "utf8");
  if (name === "referral-card-print.html") {
    const { workshopEmail } = await getAdminSettings();
    html = fillReferralCard(html, { domain: SITE_DOMAIN, email: workshopEmail, phone: CONTACT_PHONE });
  }
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
}
