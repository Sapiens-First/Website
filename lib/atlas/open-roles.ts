import { roleDisplayTitle } from "./build-out";
import { Q1_CHAPTERS_ID, Q1_COMMITTEE_ID } from "./q1-draft";
import summaries from "./open-role-summaries.json" with { type: "json" };

export type BuildOutLikeRow = {
  id: string;
  title: string;
  type: "Circle" | "Role";
  parent_circle_id: string | null;
  region: string | null;
  fill_state: "open" | "filled" | "roadmap" | null;
  purpose: string;
  accountabilities: string;
  recently_assumed: boolean;
  outgoing?: boolean;
  city?: string | null;
  priority?: number;
};

export type RegionFilter = "All" | "NorCal" | "SoCal";

export type RoleLevel =
  | "State"
  | "Regional"
  | "Chapter lead"
  | "Chapter team"
  | "Neighborhood";

export type OpeningStatus = "Open" | "Replacement wanted";

export type OpenRoleItem = {
  id: string;
  title: string;
  circleId: string | null;
  circleTitle: string;
  chapterId: string | null;
  chapterTitle: string | null;
  place: string;
  region: string | null;
  level: RoleLevel;
  summary: string;
  purpose: string;
  accountabilities: string[];
  recentlyAssumed: boolean;
  outgoing: boolean;
  priority?: number;
};

export type OpenRoleFilters = {
  cities: string[];
  circles: string[];
  levels: RoleLevel[];
  statuses: OpeningStatus[];
  region: RegionFilter;
};

export type FilterOption<T extends string = string> = {
  value: T;
  label: string;
  count: number;
};

export const LEVEL_ORDER: RoleLevel[] = [
  "State",
  "Regional",
  "Chapter lead",
  "Chapter team",
  "Neighborhood",
];

export const STATUS_ORDER: OpeningStatus[] = ["Open", "Replacement wanted"];

/** Short list shown before the full table. */
export const PRIORITY_ROLE_LIMIT = 8;

export const OPEN_ROLES_LIST_ID = "open-roles-list";

/** `#open/all` is the expanded list. `#open` is the priority list. */
export function openRolesExpanded(hash: string) {
  const [view, mode] = hash.replace(/^#/, "").split("/");
  return view === "open" && mode === "all";
}

export function openRolesHash(expanded: boolean) {
  return expanded ? "#open/all" : "#open";
}

export const SUMMARY_TEMPLATES: Record<string, string> = {
  "NorCal Support":
    "Help Northern California chapters grow and share what works",
  "SoCal Support":
    "Help Southern California chapters grow and share what works",
  "Chapter Lead": "Lead the {place} chapter and welcome local volunteers",
  "Community Lead": "Welcome {place} volunteers and help them find their team",
  "Empowerment Lead": "Help {place} volunteers build skills and take on roles",
  "Campaigns Lead": "Run {place} campaign work and keep volunteers moving",
  "Neighborhood Lead":
    "Run meetings and actions for one neighborhood in {place}",
  "Neighborhood Co-lead": "Share leadership of one neighborhood in {place}",
};

const knownSummaries = summaries as Record<string, string>;

function stripChapter(title: string) {
  return title.replace(/\s+Chapter$/i, "").trim();
}

function norm(value: string) {
  return value.toLowerCase().trim();
}

function firstSentence(text: string) {
  const clean = text.replace(/\s+/g, " ").trim();
  const match = clean.match(/^.*?[.!?](\s|$)/);
  const sentence = match ? match[0].trim() : clean;
  if (sentence.length <= 80) return sentence;
  return `${sentence.slice(0, 77).trim()}…`;
}

export function summaryFor(
  id: string,
  title: string,
  place: string,
  purpose: string,
) {
  const known = knownSummaries[id];
  if (known) return known;
  const template = SUMMARY_TEMPLATES[title];
  if (template) return template.replaceAll("{place}", place);
  return firstSentence(purpose);
}

function countOptions<T extends string>(values: T[]) {
  const counts = new Map<T, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()]
    .map(([value, count]) => ({ value, label: value, count }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

function levelRank(level: RoleLevel) {
  return LEVEL_ORDER.indexOf(level);
}

function isTopLevelPlace(item: OpenRoleItem) {
  return (
    item.level === "State" ||
    item.level === "Regional" ||
    item.place === "California" ||
    item.place === "NorCal" ||
    item.place === "SoCal"
  );
}

export function laterRoleCount(rows: readonly BuildOutLikeRow[]) {
  return rows.filter(
    (row) => row.type === "Role" && row.fill_state === "roadmap",
  ).length;
}

export function toOpenRoleItems(rows: readonly BuildOutLikeRow[]): OpenRoleItem[] {
  const circles = new Map(
    rows.filter((row) => row.type === "Circle").map((row) => [row.id, row]),
  );

  function parentCircle(row: BuildOutLikeRow | null | undefined) {
    if (!row?.parent_circle_id) return null;
    return circles.get(row.parent_circle_id) ?? null;
  }

  function findChapterFromCircle(circle: BuildOutLikeRow | null) {
    let current = circle;
    while (current) {
      if (current.parent_circle_id === Q1_CHAPTERS_ID) return current;
      current = parentCircle(current);
    }
    return null;
  }

  function levelFor(
    role: BuildOutLikeRow,
    circle: BuildOutLikeRow | null,
  ): RoleLevel {
    if (!circle) return "State";
    if (circle.id === Q1_COMMITTEE_ID) {
      return role.title.endsWith(" Support") ? "Regional" : "State";
    }
    if (circle.parent_circle_id === Q1_CHAPTERS_ID) {
      return role.title === "Chapter Lead" ? "Chapter lead" : "Chapter team";
    }
    const parent = parentCircle(circle);
    if (parent?.parent_circle_id === Q1_CHAPTERS_ID) return "Neighborhood";
    return "State";
  }

  return rows
    .filter(
      (row) =>
        row.type === "Role" && (row.fill_state === "open" || row.outgoing),
    )
    .map((role) => {
      const circle = role.parent_circle_id
        ? (circles.get(role.parent_circle_id) ?? null)
        : null;
      const chapter = findChapterFromCircle(circle);
      const level = levelFor(role, circle);
      const place =
        level === "State"
          ? role.region && role.region !== "California"
            ? role.region
            : "California"
          : level === "Regional"
            ? (role.region ?? "California")
            : chapter
              ? stripChapter(chapter.title)
              : (role.region ?? "California");
      return {
        id: role.id,
        title: roleDisplayTitle(role.title, role.city),
        circleId: circle?.id ?? null,
        circleTitle: circle?.title ?? "California",
        chapterId: chapter?.id ?? null,
        chapterTitle: chapter?.title ?? null,
        place,
        region: role.region,
        level,
        summary: summaryFor(role.id, role.title, place, role.purpose),
        purpose: role.purpose.trim(),
        accountabilities: role.accountabilities
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        recentlyAssumed: role.recently_assumed,
        outgoing: Boolean(role.outgoing),
        priority: role.priority,
      };
    });
}

export function openingStatus(item: OpenRoleItem): OpeningStatus {
  return item.outgoing ? "Replacement wanted" : "Open";
}

export function priorityOpenRoles(items: readonly OpenRoleItem[]) {
  return items
    .filter((item) => item.priority != null)
    .sort(
      (a, b) =>
        (a.priority ?? 0) - (b.priority ?? 0) || a.title.localeCompare(b.title),
    )
    .slice(0, PRIORITY_ROLE_LIMIT);
}

export function matchesOpenRole(
  item: OpenRoleItem,
  filters: OpenRoleFilters,
  query: string,
) {
  if (filters.region !== "All" && item.region !== filters.region) return false;
  if (filters.cities.length > 0 && !filters.cities.includes(item.place))
    return false;
  if (
    filters.circles.length > 0 &&
    !filters.circles.includes(item.circleTitle)
  )
    return false;
  if (filters.levels.length > 0 && !filters.levels.includes(item.level))
    return false;
  if (
    filters.statuses.length > 0 &&
    !filters.statuses.includes(openingStatus(item))
  )
    return false;
  const q = norm(query);
  if (!q) return true;
  return [
    item.title,
    item.place,
    item.circleTitle,
    item.region ?? "",
    item.level,
    item.summary,
    item.purpose,
    item.accountabilities.join(" "),
    openingStatus(item),
  ]
    .map(norm)
    .join(" ")
    .includes(q);
}

export function sortOpenRoles(items: readonly OpenRoleItem[]) {
  return [...items].sort((a, b) => {
    const groupA = isTopLevelPlace(a) ? 0 : 1;
    const groupB = isTopLevelPlace(b) ? 0 : 1;
    return (
      groupA - groupB ||
      a.place.localeCompare(b.place) ||
      levelRank(a.level) - levelRank(b.level) ||
      a.title.localeCompare(b.title)
    );
  });
}

export function buildCityOptions(items: readonly OpenRoleItem[]): FilterOption[] {
  return countOptions(items.map((item) => item.place));
}

export function buildCircleOptions(
  items: readonly OpenRoleItem[],
): FilterOption[] {
  return countOptions(items.map((item) => item.circleTitle));
}

export function buildLevelOptions(
  items: readonly OpenRoleItem[],
): FilterOption<RoleLevel>[] {
  const counts = new Map<RoleLevel, number>();
  for (const item of items) {
    counts.set(item.level, (counts.get(item.level) ?? 0) + 1);
  }
  return LEVEL_ORDER.filter((level) => counts.has(level)).map((level) => ({
    value: level,
    label: level,
    count: counts.get(level) ?? 0,
  }));
}

export function buildStatusOptions(
  items: readonly OpenRoleItem[],
): FilterOption<OpeningStatus>[] {
  const counts = new Map<OpeningStatus, number>();
  for (const item of items) {
    const status = openingStatus(item);
    counts.set(status, (counts.get(status) ?? 0) + 1);
  }
  return STATUS_ORDER.filter((status) => counts.has(status)).map((status) => ({
    value: status,
    label: status,
    count: counts.get(status) ?? 0,
  }));
}
