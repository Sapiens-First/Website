export type FillState = "filled" | "open" | "roadmap";

export type FillRole = {
  id: string;
  status: string;
  assigned: boolean;
  parentRoleId: string | null;
  entry: boolean;
};

export function deriveFillState(
  role: FillRole,
  roles: ReadonlyMap<string, FillRole>,
): FillState {
  if (role.assigned && role.status === "Active") return "filled";
  if (role.entry || parentIsFilled(role, roles)) return "open";
  return "roadmap";
}

function parentIsFilled(
  role: FillRole,
  roles: ReadonlyMap<string, FillRole>,
): boolean {
  if (!role.parentRoleId) return false;
  const parent = roles.get(role.parentRoleId);
  if (!parent) return false;
  return parent.assigned && parent.status === "Active";
}

export function atlasPreviewExtras(env = process.env.VERCEL_ENV) {
  return env !== "production";
}
