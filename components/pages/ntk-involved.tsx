"use client";

import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ExternalLink } from "@/components/shared/external-link";
import { Eyebrow, Text } from "@/components/shared/text";
import { publicCalendar } from "@/lib/site";
import { links, campaignConfig } from "@/lib/no-tech-kings/config";
import { ntkCopy } from "@/lib/no-tech-kings/copy";
import { cn } from "@/lib/cn";
import styles from "@/components/pages/ntk.module.css";

const copy = ntkCopy.involved;
type View = "map" | "calendar" | "volunteer";

const cardTitle =
  "font-display text-xl leading-tight tracking-tight text-balance uppercase sm:text-2xl";
const cardBody = "text-base leading-normal text-muted-foreground";
const lift =
  "transition duration-300 ease-out-expo motion-safe:hover:-translate-y-0.5";

export function NtkInvolved({ volunteer }: { volunteer?: ReactNode }) {
  const [view, setView] = useState<View>("map");
  const [mapLoaded, setMapLoaded] = useState(false);
  const [seen, setSeen] = useState<ReadonlySet<View>>(() => new Set());
  const windowRef = useRef<HTMLDivElement>(null);
  const windowId = useId();

  function show(next: View) {
    setView(next);
    setSeen((prev) => new Set(prev).add(next));
    const el = windowRef.current;
    if (el && el.getBoundingClientRect().top > window.innerHeight * 0.75) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  const cards = [
    { key: "map", ...copy.map, index: "01" },
    { key: "calendar", ...copy.calendar, index: "02" },
    { key: "volunteer", ...copy.volunteer, index: "03" },
  ] as const;
  const windowTitle = copy[view].windowTitle;
  const windowLink = "font-bold text-primary hover:underline";

  return (
    <div className="mt-9">
      <Card
        asChild
        className={cn(
          lift,
          "mb-3 flex-row flex-wrap items-center gap-x-6 gap-y-4 border-primary bg-[radial-gradient(ellipse_at_0%_0%,--alpha(var(--color-primary)/20%),transparent_60%)] px-6",
        )}
      >
        <Link href="/no-tech-kings/volunteer">
          <span className="flex min-w-72 flex-1 flex-col gap-1.5">
            <Eyebrow as="span">{ntkCopy.startHere.label}</Eyebrow>
            <span className={cardTitle}>{ntkCopy.startHere.title}</span>
            <span className={cardBody}>{ntkCopy.startHere.body}</span>
          </span>
          <span
            aria-hidden="true"
            className="inline-flex min-h-13 items-center justify-center bg-primary px-6 text-sm font-extrabold tracking-wide text-primary-foreground uppercase max-sm:w-full"
          >
            Volunteer →
          </span>
        </Link>
      </Card>
      <div className="grid gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <Card
            key={card.key}
            asChild
            className={cn(
              lift,
              "cursor-pointer items-start gap-2 px-5.5 text-left text-foreground hover:border-foreground/40 aria-pressed:border-primary aria-pressed:bg-background/70",
              card.key === "volunteer" && "border-primary/55",
            )}
          >
            <button
              type="button"
              aria-pressed={view === card.key}
              aria-controls={windowId}
              onClick={() => show(card.key)}
            >
              <Eyebrow as="span">
                {card.index} · {card.label}
              </Eyebrow>
              <span className={cardTitle}>{card.title}</span>
              <span className={cardBody}>{card.body}</span>
              <Eyebrow
                as="span"
                className={cn(
                  "mt-auto pt-2",
                  view !== card.key && "text-foreground",
                )}
                aria-hidden="true"
              >
                {view === card.key ? "Showing below" : "Show"} ↓
              </Eyebrow>
            </button>
          </Card>
        ))}
      </div>

      <Card
        ref={windowRef}
        id={windowId}
        className="mt-4 gap-0 bg-background/70 py-0 shadow-2xl"
        role="region"
        aria-label={windowTitle}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-border px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <i className="size-2 rounded-full bg-primary" />
            <i className="size-2 rounded-full bg-border" />
            <i className="size-2 rounded-full bg-border" />
          </span>
          <Eyebrow as="span" tone="plain">
            {windowTitle}
          </Eyebrow>
          <span className="ml-auto flex flex-wrap gap-x-4.5 gap-y-1 text-base">
            {view === "map" ? (
              <ExternalLink href={links.groupsMap.href} className={windowLink}>
                {copy.map.open} ↗
              </ExternalLink>
            ) : view === "volunteer" ? (
              volunteer ? (
                <Link
                  href="/no-tech-kings/volunteer"
                  target="_blank"
                  rel="noopener"
                  className={windowLink}
                >
                  {copy.volunteer.open} ↗
                </Link>
              ) : (
                <ExternalLink
                  href={campaignConfig.volunteerForm}
                  className={windowLink}
                >
                  {copy.volunteer.open} ↗
                </ExternalLink>
              )
            ) : (
              <>
                <span className="text-muted-foreground">
                  {copy.calendar.note}
                </span>
                <ExternalLink
                  href={publicCalendar.googleUrl}
                  className={windowLink}
                >
                  {copy.calendar.add} ↗
                </ExternalLink>
                <Link href="/calendar" className={windowLink}>
                  {copy.calendar.full} →
                </Link>
              </>
            )}
          </span>
        </div>

        <div hidden={view !== "map"}>
          {mapLoaded ? (
            <iframe
              className="block h-[clamp(26rem,68vh,40rem)] w-full"
              src={links.groupsMap.embedUrl}
              title={copy.map.iframeTitle}
              allow="geolocation;clipboard-write"
            />
          ) : (
            <MapPoster onLoad={() => setMapLoaded(true)} />
          )}
        </div>

        <div className="bg-card" hidden={view !== "calendar"}>
          {seen.has("calendar") ? (
            <iframe
              className="block h-[clamp(24rem,60vh,34rem)] w-full"
              src={publicCalendar.embedUrl}
              title={copy.calendar.iframeTitle}
              loading="lazy"
            />
          ) : null}
        </div>

        <div
          id="volunteer"
          className="bg-background"
          hidden={view !== "volunteer"}
        >
          {volunteer ? (
            <div className="p-3 sm:p-5">{volunteer}</div>
          ) : seen.has("volunteer") ? (
            <iframe
              className="block h-[clamp(36rem,82vh,56rem)] w-full"
              src={`${campaignConfig.volunteerForm}?embedded=true`}
              title={copy.volunteer.iframeTitle}
            />
          ) : null}
        </div>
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
          className="shadow-[0_12px_40px_-10px] shadow-primary/55"
          onClick={onLoad}
        >
          {copy.map.load}
        </Button>
        <Text size="sm" tone="muted" className="mt-3">
          {copy.map.loadNote}
        </Text>
      </div>
    </div>
  );
}
