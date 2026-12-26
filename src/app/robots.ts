import type { MetadataRoute } from "next";
import { IS_PLACEHOLDER_DOMAIN, SITE_URL } from "@/lib/site";

/**
 * While NEXT_PUBLIC_SITE_DOMAIN is still the placeholder, nothing is allowed to
 * be indexed: an unfinished site crawled under the wrong domain is far harder
 * to undo than it is to prevent. Setting a real domain switches this on by
 * itself — there is nothing else to remember on launch day.
 */
export default function robots(): MetadataRoute.Robots {
  if (IS_PLACEHOLDER_DOMAIN) {
    return { rules: [{ userAgent: "*", disallow: "/" }] };
  }

  // /bag and /checkout are left open on purpose. Assistants that shop for
  // someone obey this file, and those pages already ask not to be indexed.
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/admin",
          "/api/",
          "/account",
          "/signin",
          "/c/",
          "/playbook",
          "/ideas",
          "/style-guide",
          "/depth-lab",
          "/paw-transition",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
