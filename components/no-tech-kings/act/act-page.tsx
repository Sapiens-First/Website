import Image from "next/image";
import crown from "@/public/no-tech-kings/three-point-crown.svg";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/ui/external-link";
import { Heading } from "@/components/ui/heading";
import { Eyebrow } from "@/components/ui/text";
import { EmailGovernor } from "./email-governor";
import { NtkFooter, NtkHeader } from "@/components/no-tech-kings/ntk-chrome";
import { NtkSky } from "@/components/no-tech-kings/ntk-sky";
import {
  NtkScene,
  NtkStage,
  ntkLede,
} from "@/components/no-tech-kings/ntk-stage";
import { actCopy, governor, reportUrl } from "@/lib/no-tech-kings/act";
import { cn } from "@/lib/cn";
import ntk from "../ntk.module.css";

const d = (s: string) => ({ "--d": s }) as React.CSSProperties;

export function ActPage() {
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

      <main>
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
              className={cn(
                ntk.rise,
                "mb-3.5 text-base in-data-[theme=ntk]:text-foreground",
              )}
              style={d(".1s")}
            >
              {actCopy.heroDate}
            </Eyebrow>
            <Heading
              as="h1"
              size="display"
              className={cn(
                ntk.rise,
                "mx-auto text-primary in-data-[theme=ntk]:leading-display in-data-[theme=ntk]:tracking-tighter",
              )}
              style={d(".16s")}
            >
              Email
              <span className="block text-foreground">
                Governor {governor.lastName}.
              </span>
            </Heading>
            <p
              className={cn(ntk.rise, ntkLede, "mx-auto mt-5")}
              style={d(".28s")}
            >
              {actCopy.heroLede}
            </p>
            <div className={ntk.rise} style={d(".4s")}>
              <Button
                asChild
                variant="primary"
                size="lg"
                className="mt-6 h-14 px-8 max-sm:w-full"
              >
                <a href="#write">{actCopy.heroCta} ↓</a>
              </Button>
              <p className="mx-auto mt-3.5 max-w-96 text-sm text-balance text-muted-foreground">
                {actCopy.heroNote}
              </p>
            </div>
          </div>
        </NtkScene>

        <NtkScene left className="pb-24 sm:pb-40" id="why">
          <div className="w-full max-w-6xl" data-inview>
            <Eyebrow className="mb-3">
              The November 18th recommendations
            </Eyebrow>
            <Heading size="xl">{actCopy.whyTitle}</Heading>
            <p className={cn(ntkLede, "mt-5 max-w-160")}>{actCopy.whyLede}</p>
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
            <p className="mt-4 text-lg text-muted-foreground sm:text-xl">
              Three steps. Your email goes from your own inbox to{" "}
              {governor.email}.
            </p>
            <EmailGovernor />
          </div>
        </NtkScene>
      </main>

      <NtkFooter logoHref="/no-tech-kings" />
    </NtkStage>
  );
}
