import type { Metadata } from "next";
import { actCopy, governor, reportUrl } from "@/lib/no-tech-kings/act";
import { pageMetadata } from "@/lib/site";
import Image from "next/image";
import crown from "@/public/assets/three-point-crown.svg";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/shared/external-link";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import { EmailGovernor } from "@/components/pages/email-governor";
import { NtkFooter, NtkHeader, NtkSky } from "@/components/pages/ntk";
import { NtkScene, NtkStage } from "@/components/pages/ntk-parts";
import { cn } from "@/lib/cn";
import ntk from "@/components/pages/ntk.module.css";

export const metadata: Metadata = {
  ...pageMetadata({
    title: actCopy.title,
    description: actCopy.description,
    path: "/no-tech-kings/act",
  }),
  twitter: {
    card: "summary_large_image",
    title: `${actCopy.title} — No Tech Kings`,
    description: actCopy.description,
  },
  icons: {
    icon: [{ url: "/assets/three-point-crown.svg", type: "image/svg+xml" }],
  },
};

const d = (s: string) => ({ "--d": s }) as React.CSSProperties;

export default function Page() {
  return (
    <NtkStage firstLightId="why" sunUpId="write">
      <NtkSky />
      <NtkHeader
        logoHref="/no-tech-kings"
        nav={[
          { label: "Why", href: "#why" },
          { label: "No Tech Kings", href: "/no-tech-kings" },
        ]}
        cta={{ label: "Email Newsom", href: "#write" }}
      />

      <main id="main" tabIndex={-1} className="focus:outline-none">
        <NtkScene id="top" aria-label="Email Governor Newsom">
          <div className="w-full max-w-7xl">
            <Image
              src={crown}
              alt=""
              className={cn(ntk.rise, "mx-auto mb-4 h-auto w-22 sm:w-26")}
              style={d(".05s")}
              priority
            />
            <Eyebrow
              tone="plain"
              className={cn(ntk.rise, "mb-3.5 text-base")}
              style={d(".1s")}
            >
              {actCopy.heroDate}
            </Eyebrow>
            <Heading
              as="h1"
              size="display"
              className={cn(
                ntk.rise,
                "mx-auto tracking-tighter text-primary max-sm:text-5xl",
              )}
              style={d(".16s")}
            >
              Email
              <span className="block text-foreground">
                Governor {governor.lastName}.
              </span>
            </Heading>
            <Text
              size="lg"
              className={cn(ntk.rise, "mx-auto mt-5 max-w-136 text-balance")}
              style={d(".28s")}
            >
              {actCopy.heroLede}
            </Text>
            <div className={ntk.rise} style={d(".4s")}>
              <Button
                asChild
                variant="primary"
                size="lg"
                className="mt-6 h-14 px-8 max-sm:w-full"
              >
                <a href="#write">{actCopy.heroCta} ↓</a>
              </Button>
              <Text
                size="sm"
                tone="muted"
                className="mx-auto mt-3.5 max-w-96 text-balance"
              >
                {actCopy.heroNote}
              </Text>
            </div>
          </div>
        </NtkScene>

        <NtkScene left className="pb-24 sm:pb-40" id="why">
          <div className="w-full max-w-6xl" data-inview>
            <Eyebrow className="mb-3">
              The November 18th recommendations
            </Eyebrow>
            <Heading size="xl" className="max-sm:text-3xl max-sm:hyphens-auto">
              {actCopy.whyTitle}
            </Heading>
            <Text size="lg" className="mt-5 max-w-136 max-w-160 text-balance">
              {actCopy.whyLede}
            </Text>
            <ol className="mt-10 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {actCopy.points.map((point, i) => (
                <Card key={point.title} asChild className="gap-2.5 px-5">
                  <li>
                    <Eyebrow as="span">0{i + 1}</Eyebrow>
                    <Heading as="h3" size="xs" className="sm:text-2xl">
                      {point.title}
                    </Heading>
                    <p className="text-base leading-normal text-foreground/90">
                      {point.body}
                    </p>
                  </li>
                </Card>
              ))}
            </ol>
            <ExternalLink
              href={reportUrl}
              className="mt-6 inline-block font-bold text-primary hover:underline"
            >
              {actCopy.reportLink} ↗
            </ExternalLink>
          </div>
        </NtkScene>

        <NtkScene className="flex-col pb-20" id="write">
          <div className="w-full max-w-3xl" data-inview>
            <Heading size="xl">{actCopy.writeTitle}</Heading>
            <Text tone="muted" className="mt-4 sm:text-xl">
              Three steps. Your email goes from your own inbox to{" "}
              {governor.email}.
            </Text>
            <EmailGovernor />
          </div>
        </NtkScene>
      </main>

      <NtkFooter logoHref="/no-tech-kings" />
    </NtkStage>
  );
}
