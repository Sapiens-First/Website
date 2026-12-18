import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";

export async function GET() {
  const badge = await fetchQuery(
    api.profiles.badge,
    {},
    await signedIn(),
  ).catch(() => null);
  return Response.json(
    badge ? { avatar: badge.image, initial: badge.initial } : null,
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
