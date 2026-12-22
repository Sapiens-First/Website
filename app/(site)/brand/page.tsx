import type { Metadata } from "next";
import { BrandGuide } from "@/components/pages/brand";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Brand guidelines",
    description:
      "Internal review preview of the Sapiens First visual and editorial house style.",
    path: "/brand",
  }),
  robots: { index: false, follow: false },
};

export default function Page() {
  return <BrandGuide />;
}
