export const REDACTED_ASSIGNEE = "Redacted";

export function assigneeName(row: AtlasRow): string {
  if (row.Assignee === REDACTED_ASSIGNEE) return REDACTED_ASSIGNEE;
  return row["Person name"] || "";
}

export type AtlasRow = Record<string, string> & {
  ID: string;
  Name: string;
  Type: string;
  Status: string;
  Purpose: string;
};

export type Relationship = Record<string, string> & {
  ID: string;
  Relationship: string;
  "From ID": string;
  "To ID": string;
  "Valid from": string;
  "Valid until": string;
};

type Group = "domains" | "governance";

export type View = Group | "people" | "open" | "buildout";

export type Format =
  "circles" | "outline" | "table" | "alignment" | "chart" | "quiet";

export interface AtlasData {
  domains: AtlasRow[];
  governance: AtlasRow[];
  relationships: Relationship[];
  people: { id: string; name: string; level: string; roles: AtlasRow[] }[];
}

interface Location {
  view: View;
  format: Format;
  selected: string;
}

export const defaultFormat = (view: View): Format =>
  view === "domains" ? "outline" : "chart";

export const parentField = (group: Group) =>
  group === "domains" ? "Parent ID" : "Parent Circle ID";

export function parseLocation(hash: string, data: AtlasData): Location {
  const parts = hash.replace(/^#/, "").split("/");
  if (parts[0] === "open")
    return { view: "open", format: "chart", selected: "" };
  if (parts[0] === "buildout") {
    return {
      view: "buildout",
      format: parts[1] === "quiet" ? "quiet" : "chart",
      selected: parts[2] || "",
    };
  }
  let view: View =
    parts[0] === "people"
      ? "people"
      : parts[0] === "domains"
        ? "domains"
        : "governance";
  const marker = parts[1] === "tree" ? "outline" : parts[1];
  const hasFormat = [
    "circles",
    "outline",
    "table",
    "alignment",
    "chart",
    "quiet",
  ].includes(marker);
  const selected =
    view === "people" ? "" : (hasFormat ? parts[2] : parts[1]) || "";
  if (view !== "people") {
    if (data.domains.some((row) => row.ID === selected)) view = "domains";
    if (data.governance.some((row) => row.ID === selected)) view = "governance";
  }
  const allowed =
    view === "domains"
      ? ["outline", "table", "alignment"]
      : ["chart", "circles", "quiet", "table"];
  const format = allowed.includes(marker)
    ? (marker as Format)
    : defaultFormat(view);
  return { view, format, selected };
}

export function recordHref(id: string, format?: Format) {
  const group = id.startsWith("D-") ? "domains" : "governance";
  const compatible =
    group === "domains"
      ? format !== "circles"
      : format !== "outline" && format !== "alignment";
  return `#${group}${format && compatible ? `/${format}` : ""}/${id}`;
}

export const isCurrent = (row: Relationship, today: string) =>
  (!row["Valid from"] || row["Valid from"] <= today) &&
  (!row["Valid until"] || today < row["Valid until"]);

interface Coverage {
  circleId: string;
  reason: "policy" | "anchor" | "assigned" | "unknown";
  note?: string;
  names?: string;
}

interface Responsibility {
  ids: string[];
  kind: "circle" | "unfilled" | "explicit" | "undelegated" | "unknown";
  coverage?: Coverage;
}

export interface AtlasLookups {
  rowsById: ReadonlyMap<string, AtlasRow>;
  responsibilityByDomain: ReadonlyMap<string, Responsibility>;
  domainsByOwner: ReadonlyMap<string, readonly string[]>;
}

function createOwnership(data: AtlasData, today: string) {
  const governance = new Map(data.governance.map((row) => [row.ID, row]));
  function circleCoverage(circleId: string): Coverage {
    const visited = new Set<string>();
    while (circleId && !visited.has(circleId)) {
      visited.add(circleId);
      const circle = governance.get(circleId);
      if (!circle || circle.Type !== "Circle") break;
      if (circle["Coverage policy"])
        return { circleId, reason: "policy", note: circle["Coverage policy"] };
      if (!circle["Parent Circle ID"] && !circle["Circle Lead policy"])
        return { circleId, reason: "anchor" };
      const names = assigneeName(circle);
      if (names) return { circleId, reason: "assigned", names };
      circleId = circle["Parent Circle ID"];
    }
    return { circleId: "", reason: "unknown" };
  }
  return (domain: AtlasRow): Responsibility => {
    const ids = data.relationships
      .filter(
        (row) =>
          row.Relationship === "owns" &&
          row["To ID"] === domain.ID &&
          isCurrent(row, today),
      )
      .map((row) => row["From ID"]);
    if (ids.length) {
      const owner = governance.get(ids[0]);
      if (owner?.Type === "Circle")
        return { ids, kind: "circle", coverage: circleCoverage(owner.ID) };
      if (owner && !assigneeName(owner))
        return {
          ids,
          kind: "unfilled",
          coverage: circleCoverage(owner["Parent Circle ID"]),
        };
      return { ids, kind: "explicit" };
    }
    const circle = governance.get(domain["Circle ID"]);
    return circle?.Type === "Circle"
      ? {
          ids: [circle.ID],
          kind: "undelegated",
          coverage: circleCoverage(circle.ID),
        }
      : { ids: [], kind: "unknown" };
  };
}

export function createAtlasLookups(
  data: AtlasData,
  today: string,
): AtlasLookups {
  const rowsById = new Map(
    [...data.domains, ...data.governance].map((row) => [row.ID, row]),
  );
  const responsibility = createOwnership(data, today);
  const responsibilityByDomain = new Map<string, Responsibility>();
  const domainsByOwner = new Map<string, string[]>();

  for (const domain of data.domains) {
    const result = responsibility(domain);
    responsibilityByDomain.set(domain.ID, result);
    for (const ownerId of result.ids) {
      const domains = domainsByOwner.get(ownerId) ?? [];
      domains.push(domain.ID);
      domainsByOwner.set(ownerId, domains);
    }
  }

  return { rowsById, responsibilityByDomain, domainsByOwner };
}

export function alignmentMatrix(data: AtlasData, type: string) {
  const domains = data.domains.filter((row) => row.Status !== "Retired");
  const index = new Map(domains.map((row) => [row.ID, row]));
  const rows = domains.filter((row) => row.Type === type);
  const ids = new Set(rows.map((row) => row.ID));
  const relevant = data.relationships.filter(
    (row) =>
      row.Relationship === "supports" &&
      ids.has(row["From ID"]) &&
      index.has(row["To ID"]),
  );
  return {
    rows,
    cols: [...new Set(relevant.map((row) => row["To ID"]))].map((id) =>
      index.get(id)!,
    ),
    cells: new Map(
      relevant.map((row) => [`${row["From ID"]}|${row["To ID"]}`, row]),
    ),
  };
}

export interface HierarchyNode {
  row: AtlasRow;
  children: HierarchyNode[];
  parent?: HierarchyNode;
  x: number;
  y: number;
  r: number;
}

export function domainHierarchy(records: AtlasRow[]) {
  const nodes = new Map<string, HierarchyNode>(
    records.map((row) => [row.ID, { row, children: [], x: 0, y: 0, r: 0 }]),
  );
  const root = [...nodes.values()].find((node) => node.row.Type === "Mission");
  const unplaced: HierarchyNode[] = [];
  for (const node of nodes.values()) {
    if (node === root) continue;
    let current: HierarchyNode | undefined = node;
    const seen = new Set<string>();
    while (current && current !== root && !seen.has(current.row.ID)) {
      seen.add(current.row.ID);
      current = nodes.get(current.row["Parent ID"]);
    }
    const parent = nodes.get(node.row["Parent ID"]);
    if (root && current === root && parent) {
      node.parent = parent;
      parent.children.push(node);
    } else unplaced.push(node);
  }
  for (const node of nodes.values())
    if (node !== root)
      node.children.sort(
        (a, b) =>
          a.row.Name.localeCompare(b.row.Name) ||
          a.row.ID.localeCompare(b.row.ID),
      );
  return { nodes, root, unplaced };
}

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

export function plural(count: number, word: string) {
  const label =
    count === 1
      ? word
      : word.endsWith("y")
        ? `${word.slice(0, -1)}ies`
        : word.endsWith("ch")
          ? `${word}es`
          : `${word}s`;
  return `${count} ${label}`;
}

export function lines(value: string) {
  return value
    .split(/\n|;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}
