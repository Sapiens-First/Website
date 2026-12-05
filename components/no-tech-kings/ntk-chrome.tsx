import Image from "next/image";
import Link from "next/link";
import crown from "@/public/no-tech-kings/three-point-crown.svg";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "@/components/ui/external-link";
import { Eyebrow } from "@/components/ui/text";
import { NtkMenu } from "./ntk-menu";
import { redesignCopy } from "@/lib/no-tech-kings/copy";
import { footerGroups, socialLinks } from "@/lib/site-nav";
import { cn } from "@/lib/cn";
import styles from "./ntk.module.css";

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
        className="ml-auto hidden gap-5 text-base font-semibold whitespace-nowrap min-[1000px]:flex"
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
        className="ml-auto h-10 min-[1000px]:ml-0 sm:text-sm"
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
