import { readFileSync } from "node:fs";
import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { atlasPublic } from "@/lib/flags";
import { navGroups } from "@/lib/navigation";
import { site } from "@/lib/site";
import { proxy } from "../proxy";
import { auth, backend, convex, seedMember } from "./fakes";
import { sourceFiles } from "./test-utils";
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
vi.mock("convex/nextjs", async () => (await import("./fakes")).convexNextjs);
vi.mock("@/lib/convex", async (importOriginal) =>
  (await import("./fakes")).convexLib(importOriginal),
);
vi.mock("@convex-dev/auth/server", async (importOriginal) =>
  (await import("./fakes")).convexAuthServer(importOriginal),
);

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

let t: ReturnType<typeof backend>;

type Governance = Omit<Doc<"governance">, "_id" | "_creationTime">;
type Assignment = Omit<Doc<"assignments">, "_id" | "_creationTime">;

const governance = (
  publicId: string,
  changes: Partial<Governance> = {},
): Governance => ({
  publicId,
  name: publicId,
  type: "Role",
  status: "Active",
  hasTarget: false,
  ...changes,
});

const assignment = (
  legacyId: string,
  governanceId: string,
  profileLegacyId: string,
  changes: Partial<Assignment> = {},
): Assignment => ({
  legacyId,
  governanceId,
  profileLegacyId,
  assignmentType: "Energizer",
  startedAt: "2026-01-01",
  createdAt: 0,
  open: true,
  ...changes,
});

async function seed(rows: Governance[] = [], assignments: Assignment[] = []) {
  await t.run(async (ctx) => {
    await ctx.db.insert("clock", { key: "today", today: "2026-12-19" });
    for (const item of rows) await ctx.db.insert("governance", item);
    for (const item of assignments) await ctx.db.insert("assignments", item);
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  convex.reset();
  t = backend();
  convex.on("atlas:publicAtlas", () => t.query(api.atlas.publicAtlas, {}));
  convex.on("atlas:myRoles", () => t.query(api.atlas.myRoles, {}));
  convex.on("atlas:roleHolders", () => t.query(api.atlas.roleHolders, {}));
  convex.on("profiles:current", () => t.query(api.profiles.current, {}));
});

describe("loadPublicAtlas", () => {
  it("returns active rows sorted by ID without person fields", async () => {
    await seed([
      governance("G-2", {
        type: "Circle",
        purpose: "Grow",
        profileLegacyId: "user-1",
        displayInitials: "AL",
        engagementLevel: "Fellow",
        assignmentBasis: "Elected",
      }),
      governance("G-1", { parentCircleId: "G-2" }),
      governance("G-3", { status: "Retired" }),
      governance("G-4", { status: "Planned" }),
    ]);
    expect(await loadPublicAtlas()).toEqual([
      { ...row("G-1", "Role", "G-2") },
      { ...row("G-2", "Circle"), purpose: "Grow" },
    ]);
  });

  it("throws when the rows cannot be loaded", async () => {
    convex.on("atlas:publicAtlas", () => {
      throw new Error("down");
    });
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
  it("shows no names to signed-out visitors", async () => {
    await seed();
    expect(await loadHolderNames()).toEqual({ signedIn: false, names: null });
    expect(convex.called("atlas:roleHolders")).toEqual([]);
  });

  it("shows no names during an outage", async () => {
    convex.on("profiles:current", () => {
      throw new Error("down");
    });
    expect(await loadHolderNames()).toEqual({ signedIn: false, names: null });
  });

  it("shows members every current holder, without blanks, emails or repeats", async () => {
    auth.userId = await seedMember(t, "user-1", { fullName: " Ada " });
    await seedMember(t, "user-2", { fullName: "ada@example.org" });
    await seedMember(t, "user-3", { fullName: "" });
    await seedMember(t, "user-4", { fullName: "Grace" });
    await seedMember(t, "user-5", { fullName: "Edith" });
    await seed(
      [
        governance("G-1"),
        governance("G-2"),
        governance("G-3"),
        governance("G-4", { status: "Retired" }),
      ],
      [
        assignment("A-1", "G-1", "user-1"),
        assignment("A-2", "G-1", "user-1", { assignmentType: "Lead Link" }),
        assignment("A-3", "G-1", "user-2"),
        assignment("A-4", "G-2", "user-3"),
        assignment("A-5", "G-3", "user-4"),
        assignment("A-6", "G-3", "user-5", { endedAt: "2026-06-01" }),
        assignment("A-7", "G-4", "user-5"),
        assignment("A-8", "G-3", "user-5", { startedAt: "2027-01-01" }),
      ],
    );
    expect(await loadHolderNames()).toEqual({
      signedIn: true,
      names: { "G-1": ["Ada"], "G-3": ["Grace"] },
    });
  });

  it("shows people without a current role only their own names", async () => {
    auth.userId = await seedMember(t, "user-1", { fullName: "Ada" });
    await seedMember(t, "user-2", { fullName: "Grace" });
    await seed(
      [governance("G-1"), governance("G-2", { status: "Completed" })],
      [assignment("A-1", "G-1", "user-2"), assignment("A-2", "G-2", "user-1")],
    );
    expect(await loadHolderNames()).toEqual({ signedIn: true, names: null });
  });

  it("returns no names when the lookup fails", async () => {
    auth.userId = await seedMember(t, "user-1", { fullName: "Ada" });
    convex.on("atlas:roleHolders", () => {
      throw new Error("down");
    });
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
  it("returns no roles when signed out", async () => {
    await seed();
    expect(await loadMyRoles()).toEqual([]);
  });

  it("lists current roles with their circle and fills missing text", async () => {
    auth.userId = await seedMember(t, "user-1");
    await seed(
      [
        governance("G-1", { type: "Circle", name: "Chapter" }),
        governance("G-2", {
          name: " Chapter Lead ",
          parentCircleId: "G-1",
          purpose: "Grow the chapter",
        }),
        governance("G-3", { name: "Alpha" }),
        governance("G-4", { name: "Old", status: "Retired" }),
      ],
      [
        assignment("A-1", "G-2", "user-1"),
        assignment("A-2", "G-3", "user-1"),
        assignment("A-3", "G-4", "user-1"),
        assignment("A-4", "G-3", "user-2"),
      ],
    );
    expect(await loadMyRoles()).toEqual([
      {
        governanceId: "G-3",
        name: "Alpha",
        purpose: "",
        accountabilities: "",
        circleId: "",
        circleName: "",
      },
      {
        governanceId: "G-2",
        name: "Chapter Lead",
        purpose: "Grow the chapter",
        accountabilities: "",
        circleId: "G-1",
        circleName: "Chapter",
      },
    ]);
  });

  it("throws when the roles cannot be loaded", async () => {
    convex.on("atlas:myRoles", () => {
      throw new Error("roles down");
    });
    await expect(loadMyRoles()).rejects.toThrow("roles");
  });
});

describe("unpublished atlas", () => {
  it("is omitted from the menu while the flag is off", () => {
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    if (atlasPublic) {
      expect(hrefs).toContain("/atlas");
    } else {
      expect(hrefs.filter((href) => href.startsWith("/atlas"))).toEqual([]);
      expect(
        navGroups.find((group) => group.title === "Resources")?.links,
      ).not.toContainEqual(expect.objectContaining({ href: "/atlas" }));
    }
  });

  it("is omitted from search results and rewritten to the site 404", async () => {
    const paths = sitemap().map((entry) => new URL(entry.url).pathname);
    if (atlasPublic) {
      expect(paths).toContain("/atlas");
    } else {
      expect(paths.filter((path) => path.startsWith("/atlas"))).toEqual([]);
    }
    expect(robots()).toEqual({
      rules: {
        userAgent: "*",
        allow: "/",
        disallow: [
          ...(atlasPublic ? [] : ["/atlas"]),
          "/campaigns",
        ],
      },
      sitemap: `${site.url}/sitemap.xml`,
    });
    if (atlasPublic) return;
    const hidden = await Promise.all(
      ["/atlas", "/atlas/me", "/atlas/nope"].map((path) =>
        proxy(new NextRequest(`https://sapiensfirst.org${path}`)),
      ),
    );
    for (const response of hidden) {
      expect(response.headers.get("x-middleware-rewrite")).toBe(
        "https://sapiensfirst.org/404",
      );
    }
  });

  it("is not linked from public pages or shared chrome", () => {
    if (atlasPublic) return;
    const link = /href\s*[:=]\s*[{"'`]\/atlas/;
    const linked = ["app", "components"]
      .flatMap((dir) => sourceFiles(dir, ["atlas"]))
      .filter((path) => link.test(readFileSync(path, "utf8")));
    expect(linked).toEqual([]);
  });
});
