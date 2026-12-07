import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export type MyRole = {
  governanceId: string;
  name: string;
  purpose: string;
  accountabilities: string;
  privileges: string;
  circleId: string;
  circleName: string;
};

type MyRoleRow = {
  governance_id: string;
  name: string;
  parent_circle_id: string | null;
  parent_circle_name: string | null;
  purpose: string | null;
  accountabilities: string | null;
  privileges: string | null;
};

export async function loadMyRoles(supabase: SupabaseClient): Promise<MyRole[]> {
  const { data, error } = await supabase.rpc("my_roles");
  if (error) throw new Error("We couldn't load your roles.");
  return ((data ?? []) as MyRoleRow[]).map((row) => ({
    governanceId: row.governance_id,
    name: row.name.trim(),
    purpose: row.purpose ?? "",
    accountabilities: row.accountabilities ?? "",
    privileges: row.privileges ?? "",
    circleId: row.parent_circle_id ?? "",
    circleName: row.parent_circle_name ?? "",
  }));
}
