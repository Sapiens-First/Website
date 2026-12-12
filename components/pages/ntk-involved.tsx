"use client";

import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/shared/external-link";
import { Eyebrow, Text } from "@/components/shared/text";
import { links } from "@/lib/no-tech-kings/config";
import { ntkCopy } from "@/lib/no-tech-kings/copy";
import { cn } from "@/lib/cn";
import styles from "@/components/pages/ntk.module.css";

const copy = ntkCopy.involved.map;
const lift =
  "transition duration-300 ease-out-expo motion-safe:hover:-translate-y-0.5";

export function NtkInvolved() {
  const [mapLoaded, setMapLoaded] = useState(false);

  return (
    <div className="mt-9">
      <Card
        asChild
        className={cn(
          lift,
          "mb-3 flex-row flex-wrap items-center gap-x-6 gap-y-4 border-primary bg-[radial-gradient(ellipse_at_0%_0%,--alpha(var(--color-primary)/20%),transparent_60%)] px-6",
        )}
      >
        <Link href="/join">
          <span className="flex min-w-72 flex-1 flex-col gap-1.5">
            <Eyebrow as="span">{ntkCopy.startHere.label}</Eyebrow>
            <Heading as="span" size="sm">
              {ntkCopy.startHere.title}
            </Heading>
            <Text as="span" size="base" tone="muted">
              {ntkCopy.startHere.body}
            </Text>
          </span>
          <span
            aria-hidden="true"
            className="inline-flex min-h-13 items-center justify-center bg-primary px-6 text-sm font-extrabold tracking-wide text-primary-foreground uppercase max-sm:w-full"
          >
            {ntkCopy.heroCta} →
          </span>
        </Link>
      </Card>
      <Card
        className="gap-0 bg-background/70 p-0 shadow-2xl"
        role="region"
        aria-label={copy.windowTitle}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="size-2 rounded-full bg-primary" />
            <i className="size-2 rounded-full bg-border" />
            <i className="size-2 rounded-full bg-border" />
          </span>
          <Eyebrow as="span" tone="plain">
            {copy.windowTitle}
          </Eyebrow>
          <span className="ml-auto flex flex-wrap gap-x-4.5 gap-y-1 text-base">
            <ExternalLink
              href={links.groupsMap}
              className="font-bold text-primary hover:underline"
            >
              {copy.open} ↗
            </ExternalLink>
          </span>
        </div>
        {mapLoaded ? (
          <iframe
            className="block h-[clamp(26rem,68vh,40rem)] w-full"
            src={links.groupsMapEmbed}
            title={copy.iframeTitle}
            allow="geolocation;clipboard-write"
          />
        ) : (
          <MapPoster onLoad={() => setMapLoaded(true)} />
        )}
      </Card>
    </div>
  );
}

const pins = [
  [12, 34],
  [17, 52],
  [22, 26],
  [28, 70],
  [33, 22],
  [38, 80],
  [55, 18],
  [63, 76],
  [69, 24],
  [74, 60],
  [80, 30],
  [86, 68],
  [91, 44],
  [8, 76],
] as const;

function MapPoster({ onLoad }: { onLoad: () => void }) {
  return (
    <div
      className={cn(
        styles.mapPoster,
        "relative grid h-[clamp(20rem,52vh,30rem)] place-items-center",
      )}
    >
      {pins.map(([x, y], i) => (
        <span
          key={i}
          className={cn(
            styles.pin,
            "absolute -mt-[0.3rem] -ml-[0.3rem] size-[0.6rem] rounded-full bg-primary",
          )}
          aria-hidden="true"
          style={
            { left: `${x}%`, top: `${y}%`, "--i": i } as React.CSSProperties
          }
        />
      ))}
      <div className="relative text-center">
        <Button
          variant="primary"
          size="lg"
          className="shadow-xl shadow-primary/40"
          onClick={onLoad}
        >
          {copy.load}
        </Button>
        <Text size="sm" tone="muted" className="mt-3">
          {copy.loadNote}
        </Text>
      </div>
    </div>
  );
}
