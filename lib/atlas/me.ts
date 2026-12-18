import "server-only";

import { fetchQuery } from "convex/nextjs";
import type { FunctionReturnType } from "convex/server";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";

export type MyRole = FunctionReturnType<typeof api.atlas.myRoles>[number];

export async function loadMyRoles(): Promise<MyRole[]> {
  return fetchQuery(api.atlas.myRoles, {}, await signedIn());
}
