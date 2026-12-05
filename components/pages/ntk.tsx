import Image from "next/image";
import crown from "@/public/no-tech-kings/three-point-crown.svg";
import Link from "next/link";
import { Faq, FaqItem } from "@/components/blocks/faq";
import { ExternalLink } from "@/components/ui/external-link";
import { NtkInvolved } from "@/components/pages/ntk-involved";
import { VolunteerForm } from "@/components/pages/volunteer-form";
import {
  currentOpenedToken,
  loadRoleInterestChoices,
} from "@/lib/no-tech-kings/volunteer-server";
import { volunteerFormLive } from "@/lib/no-tech-kings/volunteer";
import {
  NtkCountdown,
  NtkShare,
  NtkSignup,
  NtkScene,
  NtkStage,
  ntkLede,
  NtkMenu,
} from "@/components/pages/ntk-parts";
import { ntkCopy, ntkFaq, redesignCopy } from "@/lib/no-tech-kings/copy";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/ui/heading";
import { Eyebrow } from "@/components/ui/text";
import { cn } from "@/lib/cn";
import styles from "./ntk.module.css";
import { footerGroups, socialLinks } from "@/lib/site-nav";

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
              tone="plain"
              className={cn(styles.rise, "mb-3.5 text-base")}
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
                  <Heading as="h3">{demand.title}</Heading>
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
          <div className="mt-24 w-full max-w-6xl sm:mt-40" id="faq" data-inview>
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

type BarLink = { label: string; href: string };

const gutter = "px-5 sm:px-10 lg:px-15";

function Logo({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="inline-flex items-center gap-2 font-display text-base leading-none tracking-wide whitespace-nowrap uppercase sm:text-xl"
    >
      <Image src={crown} alt="" className="h-auto w-6 sm:w-8" />
      No Tech Kings
    </a>
  );
}

export function NtkHeader({
  logoHref,
  nav,
  cta,
}: {
  logoHref: string;
  nav: readonly BarLink[];
  cta: BarLink;
}) {
  return (
    <header
      className={cn(
        styles.bar,
        gutter,
        "sticky top-0 z-30 flex min-h-18 items-center gap-3 border-b border-foreground/10 py-2.5 sm:gap-5",
      )}
      data-rise
    >
      <Logo href={logoHref} />
      <nav
        className="ml-auto hidden gap-5 text-base font-semibold whitespace-nowrap lg:flex"
        aria-label="On this page"
      >
        {nav.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-muted-foreground hover:text-foreground"
          >
            {link.label}
          </a>
        ))}
      </nav>
      <Button
        asChild
        variant="primary"
        size="sm"
        className="ml-auto h-10 sm:text-sm lg:ml-0"
      >
        <Link href={cta.href}>{cta.label}</Link>
      </Button>
      <NtkMenu nav={nav} />
    </header>
  );
}

export function NtkFooter({ logoHref }: { logoHref: string }) {
  return (
    <footer
      className={cn(
        gutter,
        "relative z-1 border-t border-border bg-soft pt-10 pb-7",
      )}
    >
      <div className="flex flex-wrap justify-between gap-x-12 gap-y-8">
        <div>
          <Logo href={logoHref} />
          <p className="mt-2.5 max-w-88 text-sm text-muted-foreground">
            {redesignCopy.campaignBefore}
            <Link
              href="/"
              className="font-bold text-foreground hover:text-primary"
            >
              {redesignCopy.campaignName}
            </Link>
            .
          </p>
        </div>
        <div className="flex flex-wrap gap-x-12 gap-y-8">
          {footerGroups.map((group) => (
            <div key={group.title} className="flex min-w-32 flex-col gap-1.5">
              <Eyebrow as="h2" className="mb-1.5">
                {group.title}
              </Eyebrow>
              {group.links.map((link) => {
                const className =
                  "text-sm font-semibold text-muted-foreground hover:text-foreground";
                return link.external ? (
                  <ExternalLink
                    key={link.href}
                    href={link.href}
                    className={className}
                  >
                    {link.label}
                  </ExternalLink>
                ) : (
                  <Link key={link.href} href={link.href} className={className}>
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-8 flex flex-wrap justify-between gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
        <span>
          © {new Date().getFullYear()} Sapiens First. All rights reserved.
        </span>
        <nav aria-label="Social media" className="flex gap-4.5">
          {socialLinks.map((link) => (
            <ExternalLink
              key={link.href}
              href={link.href}
              className="font-semibold text-primary"
            >
              {link.label}
            </ExternalLink>
          ))}
        </nav>
      </div>
    </footer>
  );
}

const shafts = [
  [-74, 22, 11, 0],
  [-60, 30, 8, -3],
  [-47, 18, 13, -6],
  [-35, 34, 10, -2],
  [-22, 20, 7, -8],
  [-9, 28, 12, -4],
  [4, 24, 9, -1],
  [17, 32, 11, -7],
  [30, 18, 8, -5],
  [43, 30, 13, -2],
  [57, 22, 10, -9],
  [70, 28, 12, -4],
] as const;

export function NtkSky() {
  return (
    <div className={styles.sky} aria-hidden="true" data-rise>
      <div className={styles.skyBase} />
      <div className={styles.zenith} />
      <div className={styles.horizon} />
      <div className={styles.bloom} />
      <div className={styles.rays}>
        <svg viewBox="-600 -600 1200 600" focusable="false">
          <defs>
            <radialGradient
              id="ntk-rayfade"
              gradientUnits="userSpaceOnUse"
              cx="0"
              cy="0"
              r="600"
            >
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="14%" stopColor="currentColor" stopOpacity="0.55" />
              <stop offset="45%" stopColor="currentColor" stopOpacity="0.22" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g fill="url(#ntk-rayfade)">
            {shafts.map(([angle, width, dur, delay]) => (
              <path
                key={angle}
                d="M0 0 L-1 -600 L1 -600 Z"
                transform={`rotate(${angle}) scale(${width} 1)`}
                style={
                  {
                    "--dur": `${dur}s`,
                    "--delay": `${delay}s`,
                  } as React.CSSProperties
                }
              />
            ))}
          </g>
        </svg>
      </div>
      <div className={styles.sun} />
      <div className={styles.vignette} />
    </div>
  );
}
