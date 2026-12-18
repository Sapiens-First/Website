import { describe, expect, it } from "vitest";
import { navGroups } from "@/lib/navigation";
import { isPublished, siteRoutes } from "@/lib/routes";

describe("navGroups", () => {
  it("lists Join Discord at /join once in the menu", () => {
    const involved = navGroups.find((group) => group.title === "Get Involved");
    expect(involved?.links).toContainEqual({
      label: "Join Discord",
      href: "/join",
    });
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(hrefs.filter((href) => href === "/join")).toEqual(["/join"]);
    expect(hrefs).toContain("/action");
    expect(hrefs).not.toContain("/no-tech-kings");
  });

  it("shows a menu link only while its route is published", () => {
    const hrefs = navGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    for (const route of siteRoutes) {
      if (!route.nav) continue;
      if (isPublished(route.path)) expect(hrefs).toContain(route.path);
      else expect(hrefs).not.toContain(route.path);
    }
  });
});
