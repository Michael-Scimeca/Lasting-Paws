import type { MetadataRoute } from "next";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { SPECIES } from "@/data/species";
import { POLICY_ORDER } from "@/data/policies";
import { SITE_URL } from "@/lib/site";

/**
 * Generated from the real routes, so it can never drift from the site the way
 * a hand-written sitemap.xml does. The domain comes from
 * NEXT_PUBLIC_SITE_DOMAIN — set that and every URL here follows.
 *
 * Deliberately excluded: /admin and /api (private), /bag, /checkout, /order,
 * /signin and /account (nothing to index), /c/<code> (clinic cards, noindex),
 * and the workshop's own lab pages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const landing: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/keeping-them`, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/clinics`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.6 },
  ];

  const species: MetadataRoute.Sitemap = SPECIES.map((s) => ({
    url: `${SITE_URL}/keepsakes/${s.key}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const products: MetadataRoute.Sitemap = CATALOG_PRODUCTS.map((p) => ({
    url: `${SITE_URL}/shop/${p.slug}`,
    changeFrequency: "monthly" as const,
    priority: p.featured ? 0.9 : 0.7,
  }));

  const policies: MetadataRoute.Sitemap = POLICY_ORDER.map((slug) => ({
    url: `${SITE_URL}/${slug}`,
    changeFrequency: "yearly" as const,
    priority: 0.3,
  }));

  return [...landing, ...species, ...products, ...policies].map((entry) => ({
    lastModified: now,
    ...entry,
  }));
}
