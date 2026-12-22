import type { Metadata } from "next";
import { BrandReference } from "@/components/pages/brand-reference";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Brand reference",
    description:
      "Retired colors, rule codes, and agent notes for the Sapiens First brand guide.",
    path: "/brand/reference",
  }),
  robots: { index: false, follow: false },
};

export default function Page() {
  return <BrandReference />;
}
