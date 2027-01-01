import { brandMarkdown } from "@/lib/brand";

export const dynamic = "force-static";

export function GET() {
  return new Response(brandMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
