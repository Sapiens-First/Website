"use server";

import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";
import { getPublicAccount } from "@/lib/members/access";

export async function loadHolderNames(): Promise<{
  signedIn: boolean;
  names: Record<string, string[]> | null;
}> {
  const { account, unavailable } = await getPublicAccount();
  if (unavailable || !account) return { signedIn: false, names: null };
  try {
    const rows = await fetchQuery(api.atlas.roleHolders, {}, await signedIn());
    const names: Record<string, string[]> = {};
    for (const { governanceId, holderName } of rows)
      names[governanceId] = [...(names[governanceId] ?? []), holderName];
    return {
      signedIn: true,
      names: Object.keys(names).length ? names : null,
    };
  } catch {
    return { signedIn: true, names: null };
  }
}
