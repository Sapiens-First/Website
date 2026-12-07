import { NextResponse, type NextRequest } from "next/server";
import {
  createAuthSupabaseClient,
  getAppUrl,
  privateResponse,
} from "@/lib/supabase";

export async function POST(request: NextRequest) {
  const origin = getAppUrl();
  if (request.headers.get("origin") !== origin)
    return new Response(null, { status: 403 });
  const supabase = await createAuthSupabaseClient();
  const { error } = await supabase.auth.signOut({ scope: "local" });
  return privateResponse(
    NextResponse.redirect(
      new URL(error ? "/dashboard?error=signout" : "/join", origin),
      303,
    ),
  );
}
