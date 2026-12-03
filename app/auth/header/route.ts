import { createAuthSupabaseClient } from "@/lib/supabase/auth-server";

export async function GET() {
  const supabase = await createAuthSupabaseClient(true);
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const headers = { "Cache-Control": "private, no-store" };
  if (!claims || claims.is_anonymous) return Response.json(null, { headers });

  const { full_name, name, avatar_url, picture } = claims.user_metadata ?? {};
  const avatar = [avatar_url, picture].find(
    (url) => typeof url === "string" && url.startsWith("https://"),
  );
  const displayName = [full_name, name].find((n) => typeof n === "string");
  return Response.json(
    {
      avatar: avatar ?? null,
      initial: displayName?.trim().charAt(0).toUpperCase() || "S",
    },
    { headers },
  );
}
