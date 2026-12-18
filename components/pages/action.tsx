import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
import { cn } from "@/lib/cn";

export function ArtFrame({
  src,
  alt,
  preload = false,
  className,
}: {
  src: StaticImageData;
  alt: string;
  preload?: boolean;
  className?: string;
}) {
  return (
    <figure
      className={cn(
        "relative mr-3 overflow-hidden border-2 border-border-strong bg-inverse shadow-hard-lg lg:mr-0 lg:shadow-hard-xl",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        preload={preload}
        sizes="(min-width: 1024px) 40rem, 100vw"
        className="object-cover object-bottom"
      />
    </figure>
  );
}

export function ActionCta({
  sub,
  className,
}: {
  sub: string;
  className?: string;
}) {
  return (
    <Link
      href="/action/take-action"
      className={cn(
        buttonVariants({ variant: "primary", size: "lg" }),
        "group flex-col items-start gap-1 px-7 py-4 shadow-hard-lg max-sm:w-full",
        className,
      )}
    >
      <span className="flex items-center gap-3 font-display text-4xl leading-none sm:text-5xl">
        Take action
        <span
          aria-hidden="true"
          className="transition-transform motion-safe:group-hover:translate-x-1.5"
        >
          →
        </span>
      </span>
      <span className="text-sm font-bold normal-case">{sub}</span>
    </Link>
  );
}

export function ActionBanner({
  eyebrow,
  title,
  children,
  art,
  alt,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  children: ReactNode;
  art: StaticImageData;
  alt: string;
}) {
  return (
    <Section spacing="compact">
      <Container layout="split" className="lg:items-center">
        <div>
          <Link
            href="/action"
            className={cn(buttonVariants({ variant: "link" }), "mb-6")}
          >
            ← AI Special Session
          </Link>
          <Eyebrow className="mb-4 flex items-center gap-2">{eyebrow}</Eyebrow>
          <Heading as="h1" size="display">
            {title}
          </Heading>
          <div className="mt-6 max-w-xl">{children}</div>
        </div>
        <ArtFrame
          src={art}
          alt={alt}
          preload
          className="aspect-video lg:aspect-square"
        />
      </Container>
    </Section>
  );
}

export function SectionHead({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-10 max-w-3xl">
      {eyebrow ? <Eyebrow className="mb-3">{eyebrow}</Eyebrow> : null}
      <Heading>{title}</Heading>
      {children ? (
        <Text tone="muted" className="mt-4">
          {children}
        </Text>
      ) : null}
    </div>
  );
}

export function JoinBand({
  eyebrow,
  title,
  lede,
  card,
}: {
  eyebrow: string;
  title: string;
  lede: string;
  card: string;
}) {
  return (
    <Section tone="yellow" id="join">
      <Container layout="split" className="lg:items-center">
        <div>
          <Eyebrow tone="plain" className="mb-3">
            {eyebrow}
          </Eyebrow>
          <Heading>{title}</Heading>
          <Text className="mt-4 max-w-xl">{lede}</Text>
        </div>
        <Card className="shadow-hard-lg lg:shadow-hard-xl">
          <Text>{card}</Text>
          <Link
            href="/join"
            className={buttonVariants({ variant: "primary", size: "lg" })}
          >
            Join Sapiens First →
          </Link>
        </Card>
      </Container>
    </Section>
  );
}
