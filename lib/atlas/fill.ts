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

export function assumedWithin(
  startedAt: string,
  today: string,
  days = 14,
): boolean {
  const start = Date.parse(`${startedAt.slice(0, 10)}T00:00:00Z`);
  const now = Date.parse(`${today.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(start) || Number.isNaN(now)) return false;
  const elapsed = (now - start) / 86_400_000;
  return elapsed >= 0 && elapsed <= days;
}

export function atlasPreviewExtras(env = process.env.VERCEL_ENV) {
  return env !== "production";
}
