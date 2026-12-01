import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import SiteBackdrop from "@/components/SiteBackdrop";
import { CampaignChrome } from "@/components/redesign/CampaignChrome";
import { SkipLink } from "@/components/redesign/SkipLink";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Sapiens First", template: "%s — Sapiens First" },
  icons: {
    icon: [
      { url: "/favicons/favicon.ico?v=20261103-flame" },
      {
        url: "/favicons/favicon-32x32.png?v=20261103-flame",
        sizes: "32x32",
        type: "image/png",
      },
    ],
    apple: "/favicons/apple-touch-icon.png?v=20261103-flame",
  },
  manifest: "/favicons/site.webmanifest",
};

export const viewport: Viewport = { themeColor: "#fffdf5" };

const barlow = localFont({
  src: [
    { path: "../public/fonts/barlow-400.woff2", weight: "400" },
    { path: "../public/fonts/barlow-600.woff2", weight: "600" },
    { path: "../public/fonts/barlow-700.woff2", weight: "700" },
    { path: "../public/fonts/barlow-800.woff2", weight: "800" },
  ],
  variable: "--font-barlow-condensed",
  fallback: ["Impact", "sans-serif"],
});
const dmSans = localFont({
  src: [
    { path: "../public/fonts/dmsans-variable.woff2", weight: "100 1000" },
    {
      path: "../public/fonts/dmsans-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-dm-sans",
  fallback: ["system-ui", "sans-serif"],
});
const fraunces = localFont({
  src: "../public/fonts/fraunces-italic.woff2",
  weight: "500 700",
  style: "italic",
  variable: "--font-fraunces",
  preload: false,
  adjustFontFallback: "Times New Roman",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${barlow.variable} ${dmSans.variable} ${fraunces.variable}`}
    >
      <body>
        <SkipLink />
        <SiteBackdrop />
        <CampaignChrome header={<SiteHeader />} footer={<SiteFooter />}>
          <div
            id="main"
            tabIndex={-1}
            className="flex min-w-0 flex-1 flex-col focus:outline-none"
          >
            {children}
          </div>
        </CampaignChrome>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
