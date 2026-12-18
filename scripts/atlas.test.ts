import { describe, expect, it, vi } from "vitest";
import { AuthRetryableFetchError } from "@supabase/supabase-js";
import { asClient, fakeSupabase, methods } from "./fakes";
import {
  createAuthSupabaseClient,
  createPublicSupabaseClient,
} from "@/lib/supabase";
import { loadHolderNames } from "@/app/(site)/atlas/actions";
import {
  ancestors,
  circleLayout,
  countInside,
  hashId,
  nodeHref,
} from "@/lib/atlas/circles";
import { loadPublicAtlas } from "@/lib/atlas/data";
import { loadMyRoles } from "@/lib/atlas/me";
import { lines, plural, type AtlasRow } from "@/lib/atlas/model";

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));
vi.mock("next/cache", () => ({ unstable_cache: <T>(fn: T) => fn }));
vi.mock("next/headers", async () => (await import("./fakes")).nextHeaders);
vi.mock("@/lib/supabase", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/supabase")>()),
  createAuthSupabaseClient: vi.fn(),
  createPublicSupabaseClient: vi.fn(),
}));

const row = (
  id: string,
  type: AtlasRow["type"],
  parent: string | null = null,
  name = id,
): AtlasRow => ({
  id,
  name,
  type,
  parent_circle_id: parent,
  purpose: null,
  accountabilities: null,
  privileges: null,
  definition_note: null,
});

describe("loadPublicAtlas", () => {
  function as(result: { data?: unknown; error?: unknown }) {
    const supabase = fakeSupabase({ tables: { atlas_governance: result } });
    vi.mocked(createPublicSupabaseClient).mockReturnValue(asClient(supabase));
    return supabase;
  }

  it("reads only active rows and no person columns", async () => {
    const rows = [row("G-1", "Circle")];
    const supabase = as({ data: rows });
    expect(await loadPublicAtlas()).toEqual(rows);
    const calls = methods(supabase.queries.atlas_governance);
    expect(calls).toContainEqual({ method: "eq", args: ["status", "Active"] });
    const select = calls.find((call) => call.method === "select");
    expect(select?.args[0]).not.toMatch(
      /\*|profile_id|display_initials|engagement_level|assignment_basis/,
    );
  });

  it("throws when the rows cannot be loaded", async () => {
    as({ error: { message: "down" } });
    await expect(loadPublicAtlas()).rejects.toThrow("down");
  });
});

describe("circleLayout", () => {
  const { root, nodes } = circleLayout([
    row("G-1", "Circle", null, "Sapiens First Global"),
    row("G-2", "Circle", "G-1"),
    row("G-3", "Role", "G-2"),
    row("G-4", "Role", "G-2"),
    row("G-5", "Circle", "G-9"),
  ]);
  const node = (id: string) => nodes.get(id)!;

  it("nests rows and keeps those without a public parent at the top", () => {
    expect(root.children).toEqual([node("G-1"), node("G-5")]);
    expect(ancestors(node("G-3"))).toEqual([root, node("G-1"), node("G-2")]);
  });

  it("counts everything inside a circle", () => {
    expect(countInside(root, "Circle")).toBe(3);
    expect(countInside(node("G-1"), "Role")).toBe(2);
  });

  it("gives each branch its own color and its roles the same one", () => {
    expect(node("G-3").hue).toBe(node("G-2").hue);
    expect(node("G-5").hue).not.toBe(node("G-2").hue);
    expect(node("G-1").hue).toBe("var(--color-yellow)");
  });

  it("draws every circle inside its parent without overlapping", () => {
    const distance = (a: string, b: string) =>
      Math.hypot(node(a).x - node(b).x, node(a).y - node(b).y);
    for (const child of nodes.values()) {
      const parent = child.parent!;
      const offset = Math.hypot(child.x - parent.x, child.y - parent.y);
      expect(offset + child.r).toBeLessThanOrEqual(parent.r);
    }
    expect(distance("G-3", "G-4")).toBeGreaterThan(
      node("G-3").r + node("G-4").r,
    );
  });

  it("lays out an empty Atlas", () => {
    expect(circleLayout([]).root.children).toEqual([]);
  });
});

describe("Atlas links", () => {
  it("links to a record by its ID and to the top without one", () => {
    const { root, nodes } = circleLayout([row("G-1", "Circle")]);
    expect(nodeHref(nodes.get("G-1")!)).toBe("#G-1");
    expect(nodeHref(root)).toBe("#circles");
  });

  it.each([
    "#G-52",
    "#governance/G-52",
    "#governance/chart/G-52",
    "#governance/quiet/G-52",
    "#governance/table/G-52",
  ])("still opens the record in %s", (hash) => {
    expect(hashId(hash)).toBe("G-52");
  });
});

describe("text helpers", () => {
  it("pluralizes English nouns", () => {
    expect(plural(1, "role")).toBe("1 role");
    expect(plural(2, "role")).toBe("2 roles");
    expect(plural(3, "accountability")).toBe("3 accountabilities");
    expect(plural(2, "match")).toBe("2 matches");
  });

  it("splits text on newlines and semicolons", () => {
    expect(lines("a; b\n\nc ")).toEqual(["a", "b", "c"]);
    expect(lines(null)).toEqual([]);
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
      { governance_id: "G-3", holder_name: "Grace" },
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

describe("public routes", () => {
  it("answers /atlas and /atlas/me with not found", async () => {
    const atlas = await import("@/app/(site)/atlas/page");
    const mine = await import("@/app/(site)/atlas/me/page");
    const loading = await import("@/app/(site)/atlas/me/loading");
    await expect(atlas.default()).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
    await expect(mine.default()).rejects.toMatchObject({
      digest: "NEXT_HTTP_ERROR_FALLBACK;404",
    });
    expect(() => loading.default()).toThrow(
      expect.objectContaining({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" }),
    );
    expect(atlas.metadata.robots).toEqual({ index: false, follow: false });
    expect(mine.metadata.robots).toEqual({ index: false, follow: false });
    expect(JSON.stringify(atlas.metadata)).not.toContain("Atlas");
    expect(JSON.stringify(mine.metadata)).not.toContain("/atlas");
    expect(mine.dynamic).toBe("force-static");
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
