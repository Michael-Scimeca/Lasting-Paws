import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/clinics.html", destination: "/clinics", permanent: true },
      { source: "/keeping-them.html", destination: "/#keeping-them", permanent: true },
      { source: "/keeping-them", destination: "/#keeping-them", permanent: true },
      { source: "/business/ideas.html", destination: "/ideas", permanent: true },
      { source: "/paw-transition-test.html", destination: "/paw-transition", permanent: true },
      { source: "/transition-test", destination: "/paw-transition", permanent: false },
    ];
  },
};

export default nextConfig;