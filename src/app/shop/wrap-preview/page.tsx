import type { Metadata } from "next";
import { WrapPreviewClient } from "@/components/WrapPreviewClient";

export const metadata: Metadata = {
  title: "Wrapping Paper & Live Wrap Canvas Preview",
  description:
    "Compare 6 custom workshop wrapping paper textures and test the interactive HTML5 canvas wrapping animation.",
  robots: { index: false, follow: false },
};

export default function WrapPreviewPage() {
  return <WrapPreviewClient />;
}

