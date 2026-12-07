import {
  REDACTED_ASSIGNEE,
  type AtlasData,
  type AtlasRow,
  type Relationship,
} from "@/lib/atlas/model";

export const governanceColumns = {
  ID: "id",
  Name: "name",
  Type: "type",
  "Parent Circle ID": "parent_circle_id",
  Purpose: "purpose",
  Accountabilities: "accountabilities",
  Scope: "scope",
  Privileges: "privileges",
  Status: "status",
  "Definition note": "definition_note",
} as const;

export const domainColumns = {
  ID: "id",
  Name: "name",
  Type: "type",
  Purpose: "purpose",
  "Parent ID": "parent_id",
  "Circle ID": "circle_id",
  Status: "status",
  Stage: "stage",
  "Key Features": "key_features",
  User: "target_user",
  "Value Proposition": "value_proposition",
} as const;

export const relationshipColumns = {
  ID: "id",
  "From ID": ["from_domain_id", "from_governance_id"],
  Relationship: "relationship",
  "To ID": ["to_domain_id", "to_governance_id"],
  "Valid from": "valid_from",
  "Valid until": "valid_until",
  Notes: "notes",
} as const;

const personColumns = [
  "profile_id",
  "display_initials",
  "engagement_level",
  "assignment_basis",
] as const;

export const ACTIVE_STATUS = "Active";

type ColumnMap = Record<string, string | readonly string[]>;

export function selectionOf(columns: ColumnMap): string {
  const names = Object.values(columns).flat();
  if (names.includes("*"))
    throw new Error("Atlas queries must name their columns.");
  if (names.some((name) => (personColumns as readonly string[]).includes(name)))
    throw new Error("Atlas public queries cannot select person columns.");
  return names.join(",");
}

type RelationshipEndpoints = {
  from_domain_id: string | null;
  from_governance_id: string | null;
  to_domain_id: string | null;
  to_governance_id: string | null;
  valid_from: string | null;
  valid_until: string | null;
};

export function isCurrentActiveRelationship(
  row: RelationshipEndpoints,
  domainIds: ReadonlySet<string>,
  governanceIds: ReadonlySet<string>,
  today: string,
): boolean {
  const fromOk = row.from_domain_id
    ? domainIds.has(row.from_domain_id)
    : Boolean(
        row.from_governance_id && governanceIds.has(row.from_governance_id),
      );
  const toOk = row.to_domain_id
    ? domainIds.has(row.to_domain_id)
    : Boolean(row.to_governance_id && governanceIds.has(row.to_governance_id));
  if (!fromOk || !toOk) return false;
  if (row.valid_from && row.valid_from > today) return false;
  if (row.valid_until && !(today < row.valid_until)) return false;
  return true;
}

export function activeRelationshipOrFilter(
  domainIds: readonly string[],
  governanceIds: readonly string[],
): string | null {
  const domains = domainIds.join(",");
  const governance = governanceIds.join(",");
  const parts: string[] = [];
  if (governanceIds.length && domainIds.length) {
    parts.push(
      `and(from_governance_id.in.(${governance}),to_domain_id.in.(${domains}))`,
    );
  }
  if (domainIds.length) {
    parts.push(
      `and(from_domain_id.in.(${domains}),to_domain_id.in.(${domains}))`,
    );
  }
  if (governanceIds.length) {
    parts.push(
      `and(from_governance_id.in.(${governance}),to_governance_id.in.(${governance}))`,
    );
  }
  return parts.length ? parts.join(",") : null;
}

function keepId(id: string, ids: ReadonlySet<string>) {
  return id && ids.has(id) ? id : "";
}

export function toPublicAtlas(
  domains: AtlasRow[],
  governance: AtlasRow[],
  relationships: Relationship[],
): AtlasData {
  const domainIds = new Set(domains.map((row) => row.ID));
  const governanceIds = new Set(governance.map((row) => row.ID));
  return {
    domains: domains.map((row) => ({
      ...row,
      "Parent ID": keepId(row["Parent ID"], domainIds),
      "Circle ID": keepId(row["Circle ID"], governanceIds),
    })),
    governance: governance.map((row) => ({
      ...row,
      "Parent Circle ID": keepId(row["Parent Circle ID"], governanceIds),
      Assignee: REDACTED_ASSIGNEE,
    })),
    relationships,
    people: [],
  };
}
