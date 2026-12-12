import Image from "next/image";
import crown from "@/public/assets/three-point-crown.svg";
import Link from "next/link";
import { ExternalLink } from "@/components/shared/external-link";
import {
  NtkScene,
  NtkStage,
  NtkMenu,
  type BarLink,
} from "@/components/pages/ntk-parts";
import { ntkCopy, redesignCopy } from "@/lib/no-tech-kings/copy";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import { cn } from "@/lib/cn";
import styles from "./ntk.module.css";
import { navGroups, socialLinks } from "@/lib/site";

const crownAlt =
  "No Tech Kings: a three-point crown with circuit traces, crossed out";

export function NtkPage() {
  return (
    <NtkStage>
      <NtkSky />
      <NtkHeader
        logoHref="#top"
        nav={[]}
        cta={{ label: ntkCopy.heroCta, href: "/join" }}
      />

      <main id="main" tabIndex={-1} className="focus:outline-none">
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
              className={cn(styles.rise, "mb-3.5")}
              style={{ "--d": ".1s" } as React.CSSProperties}
            >
              {ntkCopy.heroStatus}
            </Eyebrow>
            <Heading
              as="h1"
              size="display"
              className={cn(
                styles.rise,
                "mx-auto tracking-tighter text-primary",
              )}
              style={{ "--d": ".16s" } as React.CSSProperties}
            >
              No Tech
              <br className="sm:hidden" /> Kings.
              <br />
              <span className="min-[22.5rem]:whitespace-nowrap">
                Freeze AI.
              </span>
            </Heading>
            <Text
              className={cn(styles.rise, "mx-auto mt-5 max-w-136 text-balance")}
              style={{ "--d": ".28s" } as React.CSSProperties}
            >
              {ntkCopy.lede}
            </Text>
            <div
              className={styles.rise}
              style={{ "--d": ".4s" } as React.CSSProperties}
            >
              <Button
                asChild
                variant="primary"
                size="lg"
                className="mt-6 h-14 px-8 max-sm:w-full"
              >
                <Link href="/join">{ntkCopy.heroCta} →</Link>
              </Button>
            </div>
          </div>
        </NtkScene>
      </main>

      <NtkFooter logoHref="#top" />
    </NtkStage>
  );
}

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
      {nav.length > 0 ? (
        <nav
          className="ml-auto hidden gap-5 text-base font-bold whitespace-nowrap lg:flex"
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
      ) : null}
      <Button
        asChild
        variant="primary"
        size="sm"
        className={cn(
          "ml-auto h-10 max-sm:hidden sm:text-sm",
          nav.length > 0 && "lg:ml-0",
        )}
      >
        <Link href={cta.href}>{cta.label}</Link>
      </Button>
      <NtkMenu nav={nav} cta={cta} />
    </header>
  );
}

export function NtkFooter({ logoHref }: { logoHref: string }) {
  return (
    <footer
      className={cn(
        gutter,
        "relative z-1 border-t border-border bg-muted pt-10 pb-7",
      )}
    >
      <div className="flex flex-wrap justify-between gap-x-12 gap-y-8">
        <div>
          <Logo href={logoHref} />
          <Text size="sm" tone="muted" className="mt-2.5 max-w-88">
            {redesignCopy.campaignBefore}
            <Link
              href="/"
              className="font-bold text-foreground hover:text-primary"
            >
              {redesignCopy.campaignName}
            </Link>
            .
          </Text>
        </div>
        <div className="flex flex-wrap gap-x-12 gap-y-8">
          {navGroups.map((group) => (
            <div key={group.title} className="flex min-w-32 flex-col gap-1.5">
              <Eyebrow as="h2" className="mb-1.5">
                {group.title}
              </Eyebrow>
              {group.links.map((link) => {
                const className =
                  "text-sm font-bold text-muted-foreground hover:text-foreground";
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
      <Text
        as="div"
        size="sm"
        tone="muted"
        className="mt-8 flex flex-wrap justify-between gap-4 border-t border-border pt-4"
      >
        <span>
          © {new Date().getFullYear()} Sapiens First. All rights reserved.
        </span>
        <nav aria-label="Social media" className="flex gap-4.5">
          {socialLinks.map((link) => (
            <ExternalLink
              key={link.href}
              href={link.href}
              className="font-bold text-primary"
            >
              {link.label}
            </ExternalLink>
          ))}
        </nav>
      </Text>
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
    <div
      className={cn(
        styles.sky,
        "pointer-events-none fixed inset-0 z-0 overflow-hidden bg-background",
      )}
      aria-hidden="true"
      data-rise
    >
      <div className={cn(styles.skyBase, "absolute inset-0")} />
      <div className={cn(styles.zenith, "absolute -inset-[10%]")} />
      <div
        className={cn(
          styles.horizon,
          "absolute -inset-x-[8%] -bottom-[8%] h-[72%]",
        )}
      />
      <div
        className={cn(
          styles.bloom,
          "absolute -bottom-[20.8rem] left-1/2 size-[41.6rem] rounded-full",
        )}
      />
      <div
        className={cn(
          styles.rays,
          "absolute bottom-0 left-1/2 aspect-[2/1] w-[min(240vw,130rem)]",
        )}
      >
        <svg
          className="size-full"
          viewBox="-600 -600 1200 600"
          focusable="false"
        >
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
      <div
        className={cn(
          styles.sun,
          "absolute -bottom-26 left-1/2 size-52 rounded-full",
        )}
      />
      <div className={cn(styles.vignette, "absolute inset-0")} />
    </div>
  );
}
