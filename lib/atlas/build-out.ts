import type { AtlasRow } from "./model";
import { deriveFillState, type FillRole, type FillState } from "./fill";
import { q1Draft, type Q1Circle, type Q1Role } from "./q1-draft";

/**
 * Rows shaped like Member Systems' future public view `atlas_build_out`
 * (fed by `atlas_role_status()`). Not created here, and not in
 * supabase/migrations. `region` is the region name.
 * `recently_assumed` is the 14-day window. `fill_state` is null on circles.
 * `outgoing` is boolean: true means the holder is stepping down and a
 * replacement is wanted. It carries no name. Circles use false.
 * `city` is adapter data for the display title, not a view column. It is
 * null when a role is not tied to one city. The stored `title` stays the
 * base title; screens use `roleDisplayTitle`.
 * `priority` is an optional number. 1 is highest. Absent means the role is
 * not on the short priority list.
 *
 * To use the view later, change `readBuildOut` to select these columns and
 * return them. Leave the tabs alone. The view columns are `id`, `title`,
 * `type`, `parent_circle_id`, `region`, `fill_state`, `purpose`,
 * `accountabilities`, `recently_assumed`, `outgoing`, and optional `priority`.
 */
export type BuildOutRow = {
  id: string;
  title: string;
  type: "Circle" | "Role";
  parent_circle_id: string | null;
  region: string | null;
  fill_state: FillState | null;
  purpose: string;
  accountabilities: string;
  recently_assumed: boolean;
  outgoing: boolean;
  city: string | null;
  priority?: number;
};

/** City-first label for a location role. Roles with no city keep their title. */
export function roleDisplayTitle(title: string, city: string | null | undefined) {
  if (!city) return title;
  const prefix = `${city} `;
  if (title.toLowerCase().startsWith(prefix.toLowerCase())) return title;
  return `${city} ${title}`;
}

export function readBuildOut(
  live: readonly AtlasRow[] = [],
  options?: { berkeley?: boolean },
): BuildOutRow[] {
  const draft = q1Draft(options);
  const liveCircles = live.filter(
    (row) => row.Type === "Circle" && row.Status === "Active",
  );
  const liveRoles = live.filter(
    (row) => row.Type === "Role" && row.Status === "Active",
  );
  const circleById = new Map(liveCircles.map((row) => [row.ID, row]));
  const circleByName = new Map(
    liveCircles.map((row) => [row.Name.trim().toLowerCase(), row]),
  );
  const idMap = new Map<string, string>();

  function matchCircle(circle: Q1Circle) {
    const byId = circleById.get(circle.liveId ?? circle.id);
    if (byId) return byId;
    for (const name of [circle.title, ...(circle.aliases ?? [])]) {
      const found = circleByName.get(name.trim().toLowerCase());
      if (found) return found;
    }
    return undefined;
  }

  for (const circle of draft.circles) {
    const found = matchCircle(circle);
    if (found) idMap.set(circle.id, found.ID);
  }

  function resolved(id: string | null) {
    if (!id) return null;
    return idMap.get(id) ?? id;
  }

  const matchedRoles = new Map<string, AtlasRow>();
  for (const role of draft.roles) {
    const parent = resolved(role.parent_circle_id);
    const found = liveRoles.find(
      (row) =>
        row.Name.trim().toLowerCase() === role.title.toLowerCase() &&
        row["Parent Circle ID"] === parent,
    );
    if (found) {
      idMap.set(role.id, found.ID);
      matchedRoles.set(role.id, found);
    }
  }

  const fillInputs = new Map<string, FillRole>();
  for (const role of draft.roles) {
    const id = resolved(role.id) ?? role.id;
    fillInputs.set(id, {
      id,
      status: role.status,
      assigned: role.assigned, // Public "Redacted" is stamped on every row, so it is not a hold.
      parentRoleId: resolved(role.parent_role_id),
      entry: role.entry,
    });
  }

  const circles = draft.circles.map((circle) =>
    circleRow(circle, resolved, matchCircle(circle)),
  );
  const roles = draft.roles.map((role) =>
    roleRow(role, resolved, matchedRoles.get(role.id), fillInputs),
  );
  return [...circles, ...roles];
}

function circleRow(
  circle: Q1Circle,
  resolved: (id: string | null) => string | null,
  live: AtlasRow | undefined,
): BuildOutRow {
  return {
    id: live?.ID ?? circle.id,
    title: live?.Name || circle.title,
    type: "Circle",
    parent_circle_id: resolved(circle.parent_circle_id),
    region: circle.region,
    fill_state: null,
    purpose: live?.Purpose || circle.purpose,
    accountabilities: "",
    recently_assumed: false,
    outgoing: false,
    city: null,
  };
}

function roleRow(
  role: Q1Role,
  resolved: (id: string | null) => string | null,
  live: AtlasRow | undefined,
  fillInputs: ReadonlyMap<string, FillRole>,
): BuildOutRow {
  const id = live?.ID ?? role.id;
  const input = fillInputs.get(id);
  return {
    id,
    title: live?.Name || role.title,
    type: "Role",
    parent_circle_id: resolved(role.parent_circle_id),
    region: role.region,
    fill_state: input ? deriveFillState(input, fillInputs) : "roadmap",
    purpose: live?.Purpose || role.purpose,
    accountabilities: live?.Accountabilities || role.accountabilities,
    recently_assumed: role.recently_assumed,
    outgoing: role.outgoing,
    city: role.city,
    priority: role.priority,
  };
}

/** Volunteer roles only. Existing staff are not build-out rows. */
export function saplingIds(rows: readonly BuildOutRow[]) {
  return rows
    .filter((row) => row.type === "Role" && row.recently_assumed)
    .map((row) => row.id);
}

export function fillMarks(rows: readonly BuildOutRow[]) {
  const marks: Record<string, FillState> = {};
  for (const row of rows) {
    if (row.type === "Role" && row.fill_state) marks[row.id] = row.fill_state;
  }
  return marks;
}

/** Chart rows for the build-out, plus live Active staff already in these circles. */
export function chartGovernance(
  rows: readonly BuildOutRow[],
  live: readonly AtlasRow[] = [],
): AtlasRow[] {
  const ids = new Set(rows.map((row) => row.id));
  const chart: AtlasRow[] = rows.map((row) => ({
    ID: row.id,
    Name:
      row.type === "Role" ? roleDisplayTitle(row.title, row.city) : row.title,
    Type: row.type,
    Status: row.type === "Role" ? "Planned" : "Active",
    Purpose: row.purpose,
    Accountabilities: row.accountabilities,
    "Parent Circle ID":
      row.parent_circle_id && ids.has(row.parent_circle_id)
        ? row.parent_circle_id
        : "",
    Region: row.region ?? "",
  }));
  const pending = live.filter(
    (row) =>
      row.Status === "Active" &&
      (row.Type === "Circle" || row.Type === "Role") &&
      !ids.has(row.ID),
  );
  let rest = pending;
  let added = true;
  while (added) {
    added = false;
    const next: AtlasRow[] = [];
    for (const row of rest) {
      if (!ids.has(row["Parent Circle ID"])) {
        next.push(row);
        continue;
      }
      chart.push({
        ID: row.ID,
        Name: row.Name,
        Type: row.Type,
        Status: row.Status,
        Purpose: row.Purpose,
        Accountabilities: row.Accountabilities,
        "Parent Circle ID": row["Parent Circle ID"],
        Region: row.Region,
      });
      ids.add(row.ID);
      added = true;
    }
    rest = next;
  }
  return chart;
}
