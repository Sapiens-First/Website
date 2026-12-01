import { links } from "@/lib/no-tech-kings/links";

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
