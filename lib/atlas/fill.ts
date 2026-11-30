export type FillState = "filled" | "open" | "roadmap";

/** A role in the top-down opening rule. Circles are not passed in. */
export type FillRole = {
  id: string;
  /** Atlas status. Filled roles are Active. */
  status: string;
  /** True when a current role_assignments row exists. */
  assigned: boolean;
  /** The role that must be filled before this one opens. Null for entry roles. */
  parentRoleId: string | null;
  /** Chapter leads and other roles that open before any parent role is filled. */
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

/** True when startedAt is within the past `days` days of today, inclusive. */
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
