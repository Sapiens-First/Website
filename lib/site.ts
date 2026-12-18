import type { Metadata } from "next";

export const site = {
  url: "https://sapiensfirst.org",
  themeColor: "#fffdf5",
  docsUrl: "https://docs.sapiensfirst.org",
  donationUrl:
    "https://www.zeffy.com/en-US/donation-form/support-sapiens-first",
} as const;

export function pageMetadata({
  title,
  description,
  path,
  ogDescription = description,
  image,
}: {
  title: string | { absolute: string };
  description: string;
  path: string;
  ogDescription?: string;
  image?: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title:
        typeof title === "string" ? `${title} — Sapiens First` : title.absolute,
      description: ogDescription,
      url: path,
      type: "website",
      ...(image ? { images: image } : {}),
    },
  };
}

export const actionCall = {
  href: "/action",
  label: "Take action",
  prompt:
    "Tell Becerra: call a special session and freeze frontier AI development.",
  shortPrompt: "Tell Becerra: freeze frontier AI.",
} as const;

type NavLink = { label: string; href: string; external?: boolean };

export const navGroups: readonly {
  title: string;
  links: readonly NavLink[];
}[] = [
  {
    title: "About",
    links: [
      { label: "Our Story", href: "/about" },
      { label: "Careers", href: "/careers" },
      { label: "Human Charter", href: "/human-charter" },
    ],
  },
  {
    title: "Get Involved",
    links: [
      { label: "Join Discord", href: "/join" },
      { label: "Special Session", href: "/action" },
      { label: "Calendar", href: "/calendar" },
      { label: "Local Groups", href: "/groups" },
      { label: "Donate", href: "/donate" },
    ],
  },
  {
    title: "Resources",
    links: [
      {
        label: "Learn ↗",
        href: site.docsUrl,
        external: true,
      },
      { label: "Atlas", href: "/atlas" },
      { label: "Policy", href: "/policy" },
      { label: "Privacy", href: "/privacy" },
    ],
  },
];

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

export const discordCommunity = {
  href: "/join",
  label: "Join on Discord",
} as const;

export const localChapters = [
  {
    id: "sacramento",
    name: "Sacramento",
    detail: "Organizing in the capital region.",
    x: 29,
    y: 37,
    side: "right",
  },
  {
    id: "bay-area",
    name: "Bay Area",
    detail: "Organizing across San Francisco, Oakland, and the Peninsula.",
    x: 22,
    y: 45,
    side: "left",
  },
  {
    id: "los-angeles",
    name: "Los Angeles",
    detail: "Organizing in Los Angeles.",
    x: 59,
    y: 83,
    side: "left",
  },
] as const;

const publicCalendarId =
  "c_3cc50f452eeb9cf82d14d82e42fbd37ce78dbc72decd68830daa41a3553647d0@group.calendar.google.com";

const encodedId = encodeURIComponent(publicCalendarId);

export const publicCalendar = {
  embedUrl: `https://calendar.google.com/calendar/embed?src=${encodedId}&ctz=America%2FLos_Angeles&mode=AGENDA&showTitle=0&showPrint=0&showCalendars=0&showTz=1`,
  googleUrl: `https://calendar.google.com/calendar/u/0/r?cid=${encodedId}`,
  icalUrl: `https://calendar.google.com/calendar/ical/${encodedId}/public/basic.ics`,
  subscriptionUrl: `webcal://calendar.google.com/calendar/ical/${encodedId}/public/basic.ics`,
} as const;

export function contentSecurityPolicy(frameAncestors: "'self'" | "'none'") {
  const dev = process.env.NODE_ENV === "development";
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src https://calendar.google.com https://docs.google.com",
    `form-action 'self' https://accounts.google.com https://discord.com ${process.env.SUPABASE_URL ?? ""}`.trim(),
    "base-uri 'self'",
    "object-src 'none'",
    `frame-ancestors ${frameAncestors}`,
  ].join("; ");
}
