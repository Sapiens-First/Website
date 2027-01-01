import type { Metadata } from "next";
import { BrandAgents } from "@/components/pages/brand-agents";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Brand instructions for agents",
    description:
      "Exact values, rules, limits and prompts for AI agents making something for Sapiens First.",
    path: "/brand/agents",
  }),
  robots: { index: false, follow: false },
};

export default function Page() {
  return <BrandAgents />;
}
