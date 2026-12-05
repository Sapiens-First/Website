import { Archivo_Black, Inter } from "next/font/google";

type CommunityGroup = {
  city: string;
  platform: string;
  href: string;
  external: boolean;
};

export const links = {
  volunteerPage: {
    href: "/no-tech-kings/volunteer",
    external: false,
  },
  getInvolvedForm: {
    href: "https://docs.google.com/forms/d/e/1FAIpQLSfQdMLDf8RlSK69MELH9Vq61YEHuzmzdovLWWkxDtjWyLiGWg/viewform",
    external: true,
  },
  sapiensFirst: {
    href: "https://sapiensfirst.org",
    external: true,
  },
  groupsMap: {
    href: "https://padlet.com/benaisafety/ai-safety-groups-s025maulwsvpdofp4are",
    embedUrl: "https://padlet.com/embed/s025maulwsvpdofp4are",
    external: true,
  },
  communityGroups: [
    {
      city: "San Francisco",
      platform: "Signal",
      href: "https://signal.group/#CjQKIOrofW8j8QU_sAQ2AgrDwH78vUOq2WI2Xhh3t4R_qU87EhCerjEOUUL1NKbzetKqfd73",
      external: true,
    },
  ],
} as const satisfies {
  volunteerPage: CampaignLink;
  getInvolvedForm: CampaignLink;
  sapiensFirst: CampaignLink;
  groupsMap: CampaignLink & { embedUrl: string };
  communityGroups: readonly CommunityGroup[];
};

export const campaignConfig = {
  eventStart: "2026-12-14T19:00:00Z",
  hideCountdownAfter: "2026-12-16T08:00:00Z",
  teaParties: { done: 5, goal: 10 },
  popup: {
    storageKey: "sf-popup-tea-party-2026-11",
    expireDays: 7,
    autoOpenDelayMs: 8000,
    autoOpenMinWidth: 700,
  },
  volunteerForm: links.getInvolvedForm.href,
  eventDateLabel: "December 14, 2026",
  eventTimeLabel: "11 AM PT",
} as const;

const ntkDisplay = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--ntk-display",
  display: "swap",
});

const ntkSans = Inter({
  subsets: ["latin"],
  variable: "--ntk-sans",
  display: "swap",
});

export const ntkFontVars = `${ntkDisplay.variable} ${ntkSans.variable}`;

type CampaignLink = {
  href: string;
  external: boolean;
};
