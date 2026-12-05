import Image from "next/image";
import crown from "@/public/no-tech-kings/three-point-crown.svg";
import Link from "next/link";
import { NtkFooter, NtkHeader } from "./ntk-chrome";
import { Faq, FaqItem } from "@/components/blocks/faq";
import { ExternalLink } from "@/components/ui/external-link";
import { NtkInvolved } from "./ntk-involved";
import { VolunteerForm } from "./volunteer-form";
import { currentOpenedToken } from "@/lib/no-tech-kings/volunteer-guard";
import { volunteerFormLive } from "@/lib/no-tech-kings/volunteer";
import { loadRoleInterestChoices } from "@/lib/no-tech-kings/volunteer-load";
import { NtkCountdown } from "./ntk-countdown";
import { NtkShare } from "./ntk-share";
import { NtkSignup } from "./ntk-signup";
import { NtkSky } from "./ntk-sky";
import { NtkScene, NtkStage, ntkLede } from "./ntk-stage";
import { ntkCopy, ntkFaq } from "@/lib/no-tech-kings/copy";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Eyebrow } from "@/components/ui/text";
import { cn } from "@/lib/cn";
import styles from "./ntk.module.css";

const crownAlt =
  "No Tech Kings: a three-point crown with circuit traces, crossed out";
export async function CampaignPage() {
  const live = volunteerFormLive();
  const choices = live ? await loadRoleInterestChoices() : [];
  return (
    <NtkStage>
      <NtkSky />
      <NtkHeader
        logoHref="#top"
        nav={[
          { label: "Demand", href: "#demand" },
          { label: "Get Involved", href: "#involved" },
          { label: "Email Newsom", href: "/no-tech-kings/act" },
          { label: "FAQ", href: "#faq" },
        ]}
        cta={{ label: "Volunteer", href: "/no-tech-kings/volunteer" }}
      />

      <main>
        <NtkScene id="top" aria-label="No Tech Kings">
          <div className="w-full max-w-7xl">
            <Image
              src={crown}
              alt={crownAlt}
              className={cn(styles.rise, "mx-auto mb-4 h-auto w-22 sm:w-26")}
              style={{ "--d": ".05s" } as React.CSSProperties}
              priority
            />
            <Eyebrow
              className={cn(
                styles.rise,
                "mb-3.5 text-base in-data-[theme=ntk]:text-foreground",
              )}
              style={{ "--d": ".1s" } as React.CSSProperties}
            >
              {ntkCopy.heroDate}
            </Eyebrow>
            <Heading
              as="h1"
              size="display"
              className={cn(
                styles.rise,
                "mx-auto text-primary in-data-[theme=ntk]:leading-display in-data-[theme=ntk]:tracking-tighter",
              )}
              style={{ "--d": ".16s" } as React.CSSProperties}
            >
              No Tech
              <br className="sm:hidden" /> Kings.
              <br />
              <span className="whitespace-nowrap">Freeze AI.</span>
            </Heading>
            <p
              className={cn(styles.rise, ntkLede, "mx-auto mt-5")}
              style={{ "--d": ".28s" } as React.CSSProperties}
            >
              {ntkCopy.lede}
            </p>
            <div
              className={styles.rise}
              style={{ "--d": ".4s" } as React.CSSProperties}
            >
              <NtkCountdown className="mt-7" />
              <Button
                asChild
                variant="primary"
                size="lg"
                className="mt-6 h-14 px-8 max-sm:w-full"
              >
                <Link href="/no-tech-kings/volunteer">Volunteer →</Link>
              </Button>
              <p className="mx-auto mt-3.5 max-w-96 text-sm text-balance text-muted-foreground">
                {ntkCopy.heroNote}{" "}
                <a
                  href="#involved"
                  className="font-semibold text-foreground underline underline-offset-4"
                >
                  {ntkCopy.heroMore} ↓
                </a>
              </p>
            </div>
          </div>
        </NtkScene>

        <NtkScene left className="pb-24 sm:pb-40" id="demand">
          <div className="w-full max-w-6xl" data-inview>
            <Heading size="sm" className="text-primary sm:text-3xl">
              {ntkCopy.demandTitle}
            </Heading>
            <div className="mt-10 grid gap-x-12 gap-y-8 md:grid-cols-2">
              {ntkCopy.demands.map((demand) => (
                <article key={demand.title}>
                  <Heading as="h3" size="lg" className="lg:text-6xl">
                    {demand.title}
                  </Heading>
                  <p className={cn(ntkLede, "mt-4 max-w-104")}>{demand.body}</p>
                </article>
              ))}
            </div>
            <Button
              asChild
              variant="primary"
              size="lg"
              className="mt-10 h-14 px-8 max-sm:w-full"
            >
              <Link href="/no-tech-kings/act">{ntkCopy.demandCta} →</Link>
            </Button>
          </div>
        </NtkScene>

        <NtkScene left className="flex-col items-center pb-20" id="involved">
          <div className="w-full max-w-6xl" data-inview>
            <Heading size="xl">{ntkCopy.involvedTitle}</Heading>
            <p className={cn(ntkLede, "mt-4")}>{ntkCopy.involvedLede}</p>
            <NtkInvolved
              volunteer={
                live ? (
                  <VolunteerForm
                    choices={choices}
                    selected={[]}
                    opened={currentOpenedToken(
                      process.env.VOLUNTEER_FORM_SECRET,
                    )}
                  />
                ) : undefined
              }
            />
          </div>
          <div
            className="mt-24 w-full max-w-6xl scroll-mt-22 sm:mt-40"
            id="faq"
            data-inview
          >
            <Heading size="xl">{ntkFaq.title}</Heading>
            <p className={cn(ntkLede, "mt-4")}>{ntkFaq.lede}</p>
            <Faq className="mt-9 max-w-4xl rounded-2xl border-2 border-t-2 bg-background/60 px-4 backdrop-blur-sm sm:px-7">
              {ntkFaq.items.map((item, i) => (
                <FaqItem
                  key={item.question}
                  number={i + 1}
                  question={item.question}
                >
                  {item.answer.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                  {"links" in item && item.links ? (
                    <p className="flex flex-wrap gap-x-5 gap-y-1.5 font-semibold text-primary *:hover:underline">
                      {item.links.map((link) =>
                        "external" in link && link.external ? (
                          <ExternalLink key={link.href} href={link.href}>
                            {link.label} ↗
                          </ExternalLink>
                        ) : link.href.startsWith("#") ? (
                          <a key={link.href} href={link.href}>
                            {link.label} ↑
                          </a>
                        ) : (
                          <Link key={link.href} href={link.href}>
                            {link.label} →
                          </Link>
                        ),
                      )}
                    </p>
                  ) : null}
                </FaqItem>
              ))}
            </Faq>
          </div>
          <div
            className="mt-24 w-full max-w-6xl text-center sm:mt-40"
            id="signup"
            data-inview
          >
            <figure className="mx-auto mt-6 max-w-xl">
              <blockquote>
                <p className="text-2xl leading-normal font-medium text-balance text-shadow-lg sm:text-3xl">
                  “{ntkCopy.quote}”
                </p>
              </blockquote>
              <Eyebrow as="span" className="mt-3.5 block">
                — {ntkCopy.quoteBy}
              </Eyebrow>
            </figure>
            <Heading size="sm" className="mt-14 sm:text-3xl">
              {ntkCopy.stayTitle}
            </Heading>
            <p className="mt-2 text-base text-muted-foreground">
              {ntkCopy.stayBody}
            </p>
            <NtkSignup />
            <NtkShare />
          </div>
        </NtkScene>
      </main>

      <NtkFooter logoHref="#top" />
    </NtkStage>
  );
}
