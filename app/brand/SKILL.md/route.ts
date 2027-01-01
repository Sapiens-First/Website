import { brandSkill } from "@/lib/brand";

export const dynamic = "force-static";

export function GET() {
  return new Response(brandSkill(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": 'attachment; filename="SKILL.md"',
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
