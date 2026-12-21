import type { Metadata } from "next";

export { contentSecurityPolicy } from "./csp";
export {
  atlasPublic,
  campaignsPublic,
  learnPublic,
  policyPublished,
  progressPublic,
} from "./flags";
export { navGroups, socialLinks } from "./navigation";

export const site = {
  url: "https://sapiensfirst.org",
  themeColor: "#fffdf5",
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

export const discordCommunity = { href: "/join" } as const;

export const localChapters = [
  { id: "sacramento", name: "Sacramento", x: 4.4, y: 39.7, side: "right" },
  { id: "bay-area", name: "Bay Area", x: 2.5, y: 42, side: "left" },
  { id: "los-angeles", name: "Los Angeles", x: 7.8, y: 59, side: "right" },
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
