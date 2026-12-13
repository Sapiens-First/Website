import { Archivo_Black, Inter } from "next/font/google";

export const links = {
  groupsMap:
    "https://padlet.com/benaisafety/ai-safety-groups-s025maulwsvpdofp4are",
  groupsMapEmbed: "https://padlet.com/embed/s025maulwsvpdofp4are",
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
