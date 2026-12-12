import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AuthRetryableFetchError } from "@supabase/supabase-js";
import { asClient, fakeSupabase } from "./fakes";
import { createAuthSupabaseClient } from "@/lib/supabase";
import { loadHolderNames } from "@/app/(site)/atlas/actions";
import { loadMyRoles } from "@/lib/atlas/me";
import { RoleRow } from "@/components/atlas/role-row";
import type { OpenRoleItem } from "@/lib/atlas/open-roles";
import {
  activeRelationshipOrFilter,
  domainColumns,
  governanceColumns,
  isCurrentActiveRelationship,
  relationshipColumns,
  selectionOf,
  toPublicAtlas,
} from "@/lib/atlas/columns";
import {
  assigneeName,
  REDACTED_ASSIGNEE,
  type AtlasRow,
  deriveFillState,
  lines,
  parseLocation,
  plural,
  type AtlasData,
  type FillRole,
} from "@/lib/atlas/model";

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createAuthSupabaseClient: vi.fn(),
}));

const data = {
  domains: [{ ID: "D-1" }],
  governance: [{ ID: "G-1" }],
} as unknown as AtlasData;

describe("parseLocation", () => {
  it("reads view, format and selection from the hash", () => {
    expect(parseLocation("#governance/table/G-1", data)).toEqual({
      view: "governance",
      format: "table",
      selected: "G-1",
    });
    expect(parseLocation("#open", data).view).toBe("open");
  });

  it("switches to the group that owns the selected record", () => {
    expect(parseLocation("#governance/D-1", data).view).toBe("domains");
  });

  it("falls back to the default format for unknown formats", () => {
    expect(parseLocation("#domains/chart", data).format).not.toBe("chart");
  });
});

describe("deriveFillState", () => {
  const role = (over: Partial<FillRole>): FillRole => ({
    id: "G-2",
    status: "Active",
    assigned: false,
    parentRoleId: null,
    entry: false,
    ...over,
  });

  it("marks assigned active roles as filled", () => {
    expect(deriveFillState(role({ assigned: true }), new Map())).toBe("filled");
  });

  it("opens entry roles and roles whose parent is filled", () => {
    const parent = role({ id: "G-1", assigned: true });
    const roles = new Map([["G-1", parent]]);
    expect(deriveFillState(role({ entry: true }), roles)).toBe("open");
    expect(deriveFillState(role({ parentRoleId: "G-1" }), roles)).toBe("open");
    expect(deriveFillState(role({}), roles)).toBe("roadmap");
  });
});

describe("text helpers", () => {
  it("pluralizes English nouns", () => {
    expect(plural(1, "role")).toBe("1 role");
    expect(plural(2, "role")).toBe("2 roles");
    expect(plural(3, "policy")).toBe("3 policies");
    expect(plural(2, "match")).toBe("2 matches");
  });

  it("splits text on newlines and semicolons", () => {
    expect(lines("a; b\n\nc ")).toEqual(["a", "b", "c"]);
  });
});

describe("public Atlas queries", () => {
  it("must name their columns", () => {
    expect(selectionOf({ ID: "id", Name: "name" })).toBe("id,name");
    expect(() => selectionOf({ all: "*" })).toThrow("name their columns");
  });

  it.each([
    "profile_id",
    "display_initials",
    "engagement_level",
    "assignment_basis",
  ])("cannot select %s", (column) =>
    expect(() => selectionOf({ ID: "id", Person: [column] })).toThrow(
      "person columns",
    ),
  );

  it("never select person columns in the shared column lists", () => {
    for (const columns of [
      governanceColumns,
      domainColumns,
      relationshipColumns,
    ])
      expect(() => selectionOf(columns)).not.toThrow();
  });
});

describe("toPublicAtlas", () => {
  const row = (fields: Record<string, string>) =>
    ({
      Name: "",
      Type: "",
      Status: "Active",
      Purpose: "",
      ...fields,
    }) as AtlasRow;
  const atlas = toPublicAtlas(
    [row({ ID: "D-1", "Parent ID": "D-9", "Circle ID": "G-1" })],
    [
      row({
        ID: "G-1",
        "Parent Circle ID": "G-9",
        Assignee: "Ada",
        "Person name": "Ada",
      }),
    ],
    [],
  );

  it("redacts every assignee", () => {
    expect(atlas.governance[0].Assignee).toBe(REDACTED_ASSIGNEE);
    expect(assigneeName(atlas.governance[0])).toBe(REDACTED_ASSIGNEE);
    expect(atlas.people).toEqual([]);
  });

  it("drops links to records that are not public", () => {
    expect(atlas.domains[0]["Parent ID"]).toBe("");
    expect(atlas.domains[0]["Circle ID"]).toBe("G-1");
    expect(atlas.governance[0]["Parent Circle ID"]).toBe("");
  });

  it("shows the person's name only on unredacted rows", () => {
    expect(assigneeName(row({ ID: "G-2", "Person name": "Ada" }))).toBe("Ada");
  });
});

describe("isCurrentActiveRelationship", () => {
  const domains = new Set(["D-1", "D-2"]);
  const governance = new Set(["G-1"]);
  const link = (
    over: Partial<Parameters<typeof isCurrentActiveRelationship>[0]>,
  ) => ({
    from_domain_id: null,
    from_governance_id: "G-1",
    to_domain_id: "D-1",
    to_governance_id: null,
    valid_from: null,
    valid_until: null,
    ...over,
  });
  const current = (over: Parameters<typeof link>[0]) =>
    isCurrentActiveRelationship(link(over), domains, governance, "2026-12-08");

  it("needs both ends to be public", () => {
    expect(current({})).toBe(true);
    expect(current({ to_domain_id: "D-9" })).toBe(false);
    expect(current({ from_governance_id: null })).toBe(false);
  });

  it("treats valid_from as inclusive and valid_until as exclusive", () => {
    expect(current({ valid_from: "2026-12-08" })).toBe(true);
    expect(current({ valid_from: "2026-12-09" })).toBe(false);
    expect(current({ valid_until: "2026-12-09" })).toBe(true);
    expect(current({ valid_until: "2026-12-08" })).toBe(false);
  });
});

describe("activeRelationshipOrFilter", () => {
  it("only asks for links between public records", () => {
    expect(activeRelationshipOrFilter([], [])).toBeNull();
    expect(activeRelationshipOrFilter(["D-1"], [])).toBe(
      "and(from_domain_id.in.(D-1),to_domain_id.in.(D-1))",
    );
    expect(
      activeRelationshipOrFilter(["D-1"], ["G-1"])?.split("),and("),
    ).toHaveLength(3);
  });
});

describe("loadHolderNames", () => {
  function as(options: Parameters<typeof fakeSupabase>[0], rows?: unknown) {
    const supabase = fakeSupabase(options);
    supabase.rpc.mockResolvedValue({ data: rows ?? null, error: null });
    vi.mocked(createAuthSupabaseClient).mockResolvedValue(asClient(supabase));
    return supabase;
  }

  it("shows no names to signed-out visitors", async () => {
    const supabase = as({ user: null });
    expect(await loadHolderNames()).toEqual({ signedIn: false, names: null });
    expect(supabase.rpc).not.toHaveBeenCalled();
  });

  it("shows no names during an auth outage", async () => {
    as({ userError: new AuthRetryableFetchError("down", 503) });
    expect(await loadHolderNames()).toEqual({ signedIn: false, names: null });
  });

  it("groups names by role and drops blanks, emails and duplicates", async () => {
    as({ user: { id: "user-1" } }, [
      { governance_id: "G-1", holder_name: " Ada " },
      { governance_id: "G-1", holder_name: "Ada" },
      { governance_id: "G-1", holder_name: "ada@example.org" },
      { governance_id: "G-2", holder_name: "" },
      { id: "G-3", holder_name: "Grace" },
      null,
    ]);
    expect(await loadHolderNames()).toEqual({
      signedIn: true,
      names: { "G-1": ["Ada"], "G-3": ["Grace"] },
    });
  });

  it("returns no names when the lookup fails", async () => {
    const supabase = as({ user: { id: "user-1" } });
    supabase.rpc.mockResolvedValue({ data: null, error: { code: "500" } });
    expect(await loadHolderNames()).toEqual({ signedIn: true, names: null });
  });
});

describe("loadMyRoles", () => {
  it("maps the roles and fills missing text", async () => {
    const supabase = fakeSupabase();
    supabase.rpc.mockResolvedValue({
      data: [
        {
          governance_id: "G-1",
          name: " Chapter Lead ",
          parent_circle_id: null,
          parent_circle_name: null,
          purpose: "Grow the chapter",
          accountabilities: null,
          privileges: null,
        },
      ],
      error: null,
    });
    expect(await loadMyRoles(asClient(supabase))).toEqual([
      {
        governanceId: "G-1",
        name: "Chapter Lead",
        purpose: "Grow the chapter",
        accountabilities: "",
        privileges: "",
        circleId: "",
        circleName: "",
      },
    ]);
  });

  it("throws when the roles cannot be loaded", async () => {
    const supabase = fakeSupabase();
    supabase.rpc.mockResolvedValue({ data: null, error: { code: "500" } });
    await expect(loadMyRoles(asClient(supabase))).rejects.toThrow("roles");
  });
});

const openRole: OpenRoleItem = {
  id: "G-12",
  title: "Chapter Lead",
  circleId: "G-2",
  circleTitle: "Berkeley",
  chapterId: "G-2",
  chapterTitle: "Berkeley",
  place: "Berkeley",
  region: "NorCal",
  level: "Chapter lead",
  summary: "Lead the Berkeley chapter",
  purpose: "Welcome local volunteers",
  accountabilities: ["Host the first gathering"],
  recentlyAssumed: false,
  outgoing: false,
};

describe("open role apply link", () => {
  it("sends interested people to /join", () => {
    const html = renderToStaticMarkup(
      createElement(RoleRow, { item: openRole, onOpen: () => {}, apply: true }),
    );
    expect(html).toContain('href="/join"');
    expect(html).toContain("Join Discord");
    expect(html).not.toContain("/no-tech-kings/volunteer");
  });
});
