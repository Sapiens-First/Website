export type CampaignLink = {
  href: string;
  external: boolean;
};

export type CommunityGroup = {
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
