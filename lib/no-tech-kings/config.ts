import { Archivo_Black, Inter } from "next/font/google";

export const links = {
  volunteerPage: "/no-tech-kings/volunteer",
  getInvolvedForm:
    "https://docs.google.com/forms/d/e/1FAIpQLSfQdMLDf8RlSK69MELH9Vq61YEHuzmzdovLWWkxDtjWyLiGWg/viewform",
  groupsMap:
    "https://padlet.com/benaisafety/ai-safety-groups-s025maulwsvpdofp4are",
  groupsMapEmbed: "https://padlet.com/embed/s025maulwsvpdofp4are",
} as const;

export const campaignConfig = {
  eventStart: "2026-12-14T19:00:00Z",
  hideCountdownAfter: "2026-12-16T08:00:00Z",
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
