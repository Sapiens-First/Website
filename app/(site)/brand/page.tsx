import type { Metadata } from "next";
import { BrandGuide } from "@/components/pages/brand";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Brand guidelines",
    description:
      "How Sapiens First looks and sounds, shown in real examples: logo, color, type, diagrams, voice and every format we make.",
    path: "/brand",
  }),
  robots: { index: false, follow: false },
};

export default function Page() {
  return <BrandGuide />;
}
