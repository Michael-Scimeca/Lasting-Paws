import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  images: {
    unoptimized: true,
  },
  /**
   * Security headers.
   *
   * CSP is reported-only to begin with: a blocking policy on a site with
   * inline styles and third-party embeds breaks pages silently, and a broken
   * checkout costs more than the policy saves. Watch the violation reports for
   * a week, then switch Content-Security-Policy-Report-Only to
   * Content-Security-Policy.
   */
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      {
        key: "Permissions-Policy",
        value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
      },
      {
        // Only takes effect over HTTPS, so it is harmless in local dev.
        key: "Strict-Transport-Security",
        value: "max-age=31536000; includeSubDomains",
      },
      {
        key: "Content-Security-Policy-Report-Only",
        value: [
          "default-src 'self'",
          "img-src 'self' data: blob:",
          "style-src 'self' 'unsafe-inline'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
          "font-src 'self' data:",
          "connect-src 'self'",
          "frame-ancestors 'self'",
          "base-uri 'self'",
          // The pay button posts here and is sent on to Stripe's page.
          "form-action 'self' https://checkout.stripe.com",
          "object-src 'none'",
        ].join("; "),
      },
    ];

    return [
      { source: "/:path*", headers: base },
      {
        // Admin and internal pages must never be indexed, and must never be
        // served from a shared cache.
        source: "/admin/:path*",
        headers: [
          ...base,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          ...base,
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "no-store, max-age=0" },
        ],
      },
      {
        // One customer's order. Never kept by anything between them and us.
        source: "/account/:path*",
        headers: [
          ...base,
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
        ],
      },
      {
        source: "/playbook",
        headers: [...base, { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" }],
      },
    ];
  },

  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/clinics.html", destination: "/clinics", permanent: true },
      { source: "/keeping-them.html", destination: "/keeping-them", permanent: true },
      { source: "/business/:page(plan|supply|sign|ideas).html", destination: "/admin/business/:page.html", permanent: false },
      { source: "/privacy.html", destination: "/privacy", permanent: true },
      { source: "/terms.html", destination: "/terms", permanent: true },
      { source: "/refunds.html", destination: "/refunds", permanent: true },
      { source: "/shipping.html", destination: "/shipping", permanent: true },
      { source: "/accessibility.html", destination: "/accessibility", permanent: true },
      { source: "/paw-transition-test.html", destination: "/paw-transition", permanent: true },
      { source: "/transition-test", destination: "/paw-transition", permanent: false },
    ];
  },
};

export default nextConfig;