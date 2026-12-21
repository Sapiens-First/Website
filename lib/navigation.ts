import { siteRoutes, type NavGroupTitle } from "./routes";

type NavLink = { label: string; href: string; external?: boolean };

const navGroupOrder: readonly NavGroupTitle[] = [
  "About",
  "Get Involved",
  "Resources",
];

export const navGroups: readonly {
  title: string;
  links: readonly NavLink[];
}[] = navGroupOrder.map((title) => ({
  title,
  links: siteRoutes
    .filter((route) => route.published && route.nav?.group === title)
    .sort((a, b) => (a.nav?.order ?? 0) - (b.nav?.order ?? 0))
    .flatMap((route) =>
      route.nav
        ? [
            {
              label: route.nav.label,
              href: route.path,
              ...(route.nav.external ? { external: true } : {}),
            },
          ]
        : [],
    ),
}));

export const socialLinks = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/sapiensfirst.global/",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/sapiens-first/",
  },
] as const;
