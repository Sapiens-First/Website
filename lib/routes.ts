import {
  atlasPublic,
  campaignsPublic,
  learnPublic,
  policyPublished,
  progressPublic,
} from "./flags";

export type NavGroupTitle = "About" | "Get Involved" | "Resources";

export type SiteRoute = {
  path: string;
  published: boolean;
  sitemap?: number;
  nav?: {
    group: NavGroupTitle;
    label: string;
    order: number;
    external?: boolean;
  };
  hide?: {
    rewrite: string;
    status?: number;
    when?: "signed-out";
  };
};

export const progressPath = "/action/progress";

export const siteRoutes: readonly SiteRoute[] = [
  { path: "/", published: true, sitemap: 1 },
  {
    path: "/about",
    published: true,
    sitemap: 2,
    nav: { group: "About", label: "Our Story", order: 1 },
  },
  {
    path: "/careers",
    published: true,
    sitemap: 21,
    nav: { group: "About", label: "Careers", order: 2 },
  },
  {
    path: "/human-charter",
    published: true,
    sitemap: 3,
    nav: { group: "About", label: "Human Charter", order: 3 },
  },
  { path: "/journey", published: true, sitemap: 4 },
  {
    path: "/atlas",
    published: atlasPublic,
    sitemap: 5,
    nav: { group: "Resources", label: "Atlas", order: 1 },
    hide: { rewrite: "/404" },
  },
  { path: "/fellowship", published: true, sitemap: 6 },
  { path: "/circle", published: true, sitemap: 7 },
  {
    path: "/campaigns",
    published: campaignsPublic,
    sitemap: 8,
    hide: { rewrite: "/404" },
  },
  {
    path: "/action",
    published: true,
    sitemap: 9,
    nav: { group: "Get Involved", label: "Special Session", order: 2 },
  },
  { path: "/action/take-action", published: true, sitemap: 10 },
  { path: "/action/more-info", published: true, sitemap: 11 },
  {
    path: progressPath,
    published: progressPublic,
    sitemap: 12,
    nav: { group: "Get Involved", label: "Campaign progress", order: 3 },
    hide: { rewrite: "/404", when: "signed-out" },
  },
  {
    path: "/join",
    published: true,
    sitemap: 13,
    nav: { group: "Get Involved", label: "Join Discord", order: 1 },
  },
  {
    path: "/calendar",
    published: true,
    sitemap: 14,
    nav: { group: "Get Involved", label: "Calendar", order: 4 },
  },
  {
    path: "/groups",
    published: true,
    sitemap: 15,
    nav: { group: "Get Involved", label: "Local Groups", order: 5 },
  },
  {
    path: "/donate",
    published: true,
    sitemap: 16,
    nav: { group: "Get Involved", label: "Donate", order: 6 },
  },
  {
    path: "/learn",
    published: learnPublic,
    sitemap: 19,
    nav: { group: "Resources", label: "Learn", order: 0 },
    hide: { rewrite: "/__unpublished", status: 404 },
  },
  {
    path: "/policy",
    published: policyPublished,
    sitemap: 17,
    nav: { group: "Resources", label: "Policy", order: 2 },
  },
  {
    path: "/privacy",
    published: true,
    sitemap: 18,
    nav: { group: "Resources", label: "Privacy", order: 3 },
  },
  { path: "/brand", published: true },
  { path: "/brand/reference", published: true },
];

export function isPublished(path: string) {
  return siteRoutes.find((route) => route.path === path)?.published ?? true;
}

export function hiddenRoute(pathname: string) {
  return siteRoutes.find((route) => {
    if (route.published || !route.hide) return false;
    return pathname === route.path || pathname.startsWith(`${route.path}/`);
  })?.hide;
}

export function sitemapPaths() {
  return siteRoutes
    .filter((route) => route.published && route.sitemap !== undefined)
    .sort((a, b) => (a.sitemap ?? 0) - (b.sitemap ?? 0))
    .map((route) => route.path);
}
