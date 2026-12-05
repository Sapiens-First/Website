import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, DM_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import SiteHeader from "@/components/layout/site-header";
import SiteFooter from "@/components/layout/site-footer";
import SiteBackdrop from "@/components/layout/site-backdrop";
import { CampaignChrome } from "@/components/campaigns/campaign-chrome";
import { SkipLink } from "@/components/layout/skip-link";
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

export const viewport: Viewport = { themeColor: site.themeColor };

const barlow = Barlow_Condensed({
  weight: ["400", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  fallback: ["Impact", "sans-serif"],
});
const dmSans = DM_Sans({
  style: ["normal", "italic"],
  axes: ["opsz"],
  subsets: ["latin"],
  variable: "--font-dm-sans",
  fallback: ["system-ui", "sans-serif"],
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${barlow.variable} ${dmSans.variable}`}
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
