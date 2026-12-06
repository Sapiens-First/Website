"use client";

import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/shared/text";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { INTERIM_LEAD_STATUS, type OpenRoleItem } from "@/lib/atlas/open-roles";
import { cn } from "@/lib/cn";
import { volunteerApplyPath } from "@/lib/no-tech-kings/volunteer";
import { Heading } from "@/components/shared/heading";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

function OpenPill() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-success-muted px-2.5 py-1 text-xs font-bold text-success-foreground">
      <span className="size-2 rounded-full bg-success-foreground" />
      Open
    </span>
  );
}

function LevelChip({ level }: { level: OpenRoleItem["level"] }) {
  return (
    <Badge tone="chip" className="bg-muted">
      {level}
    </Badge>
  );
}

function ReplacementPill() {
  return (
    <span className="inline-flex max-w-50 items-center gap-1.5 rounded-full bg-accent px-2.5 py-1 text-left text-xs font-bold whitespace-normal text-emphasis sm:max-w-none sm:whitespace-nowrap">
      <span
        className="size-2 shrink-0 rounded-full bg-emphasis"
        aria-hidden="true"
      />
      {INTERIM_LEAD_STATUS}
    </span>
  );
}

function StatusPill({ outgoing }: { outgoing: boolean }) {
  return outgoing ? <ReplacementPill /> : <OpenPill />;
}

function RoleApplyLink({ id, className }: { id: string; className?: string }) {
  return (
    <Link href={volunteerApplyPath(id)} className={className}>
      I&apos;m interested
    </Link>
  );
}

const end =
  "col-start-2 row-start-4 self-end justify-self-end sm:col-start-4 sm:row-span-2 sm:row-start-1 sm:self-center lg:col-start-5";

export function RoleRow({
  item,
  onOpen,
  apply = false,
}: {
  item: OpenRoleItem;
  onOpen: (item: OpenRoleItem, trigger: HTMLButtonElement) => void;
  apply?: boolean;
}) {
  return (
    <div
      data-role={item.id}
      className={cn(
        "group relative mb-3 grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 rounded-xl border border-border bg-card p-4 text-left focus-within:shadow-[inset_3px_0_0_var(--color-coral)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-emphasis hover:shadow-[inset_3px_0_0_var(--color-coral)] sm:mb-0 sm:items-center sm:rounded-none sm:border-0 sm:bg-transparent sm:px-4 sm:py-2.5 [&>button]:absolute [&>button]:inset-0 [&>button]:z-0 [&>span]:pointer-events-none [&>span]:relative [&>span]:z-1",
        apply
          ? "sm:grid-cols-[minmax(0,1fr)_8.25rem_15.5rem_auto] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_8.25rem_15.5rem_auto]"
          : "sm:grid-cols-[minmax(0,1fr)_8.25rem_15.5rem_1.5rem] lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_8.25rem_15.5rem_1.5rem]",
      )}
    >
      <button
        type="button"
        onClick={(event) => onOpen(item, event.currentTarget)}
        aria-label={`View details for ${item.title}`}
      />
      <Eyebrow
        as="span"
        tone="plain"
        className="col-start-1 row-start-1 block min-w-0 truncate sm:hidden"
      >
        {item.place}
      </Eyebrow>
      <span className="col-span-full row-start-2 block min-w-0 font-display text-2xl leading-6 font-bold sm:col-span-1 sm:col-start-1 sm:row-start-1">
        {item.title}
      </span>
      <span className="col-span-full row-start-3 block min-w-0 truncate text-sm text-muted-foreground sm:hidden lg:col-span-1 lg:col-start-1 lg:row-start-2 lg:block">
        {item.summary}
      </span>
      <span className="hidden min-w-0 sm:col-start-1 sm:row-start-2 sm:flex sm:gap-2 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block">
        <span className="block flex-none truncate text-sm font-bold">
          {item.place}
        </span>
        <span className="block truncate text-xs text-muted-foreground sm:before:content-['·_'] lg:before:content-none">
          {item.circleTitle}
        </span>
      </span>
      <span className="col-start-1 row-start-4 block self-end sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:self-center lg:col-start-3">
        <LevelChip level={item.level} />
      </span>
      <span className="col-start-2 row-start-1 block self-start justify-self-end sm:col-start-3 sm:row-span-2 sm:self-center sm:justify-self-start lg:col-start-4">
        <StatusPill outgoing={item.outgoing} />
      </span>
      {apply ? (
        <RoleApplyLink
          id={item.id}
          className={cn(
            end,
            "relative z-2 inline-flex min-h-11 items-center self-center pl-2 text-sm leading-tight font-bold whitespace-nowrap text-foreground underline underline-offset-3",
          )}
        />
      ) : (
        <span className={cn(end, "block")}>
          <ChevronRightIcon
            className="size-5 text-muted-foreground group-focus-within:text-foreground group-hover:text-foreground"
            aria-hidden="true"
          />
        </span>
      )}
    </div>
  );
}

export function RoleDetailDialog({
  item,
  opener,
  onClose,
  apply = false,
}: {
  item: OpenRoleItem | null;
  opener: HTMLElement | null;
  onClose: () => void;
  apply?: boolean;
}) {
  return (
    <Sheet open={!!item} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener?.focus();
        }}
        className="gap-0 overflow-auto p-5 max-sm:inset-x-0 max-sm:top-auto max-sm:h-auto max-sm:max-h-[92dvh] max-sm:w-full max-sm:border-t-2 max-sm:border-l-0 sm:w-110 sm:max-w-none"
      >
        {item ? (
          <>
            <Eyebrow as="span" tone="muted" className="pr-12">
              {item.place} · {item.circleTitle}
            </Eyebrow>
            <div className="mt-2 border-b border-border pb-5">
              <SheetTitle className="text-4xl normal-case">
                {item.title}
              </SheetTitle>
              <div className="mt-4 flex flex-wrap gap-2">
                <LevelChip level={item.level} />
                <StatusPill outgoing={item.outgoing} />
              </div>
            </div>
            <p className="mt-5 text-base leading-7">{item.purpose}</p>
            <Heading
              as="h4"
              size="sm"
              className="mt-6 leading-normal tracking-normal normal-case"
            >
              What you&apos;d do
            </Heading>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
              {item.accountabilities.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
            <p className="mt-5 text-sm text-muted-foreground">
              Roles open top-down: a role opens once the role above it is
              filled.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {apply ? (
                <Button asChild variant="secondary">
                  <RoleApplyLink id={item.id} />
                </Button>
              ) : null}
              <Button asChild>
                <a href={`#buildout/chart/${item.id}`}>See on chart</a>
              </Button>
            </div>
          </>
        ) : (
          <SheetTitle className="sr-only">Role details</SheetTitle>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function EmptyState({
  kind,
  onClear,
}: {
  kind: "none" | "filtered";
  onClear: () => void;
}) {
  if (kind === "none") {
    return (
      <div className="rounded-lg border border-border bg-card p-10 text-center">
        <Heading
          as="h3"
          size="md"
          className="leading-normal tracking-normal normal-case"
        >
          No open roles right now
        </Heading>
        <p className="mt-2 text-muted-foreground">
          Check back as the Q1 2027 buildout changes.
        </p>
      </div>
    );
  }
  return (
    <div className="rounded-lg border border-border bg-card p-10 text-center">
      <Heading
        as="h3"
        size="md"
        className="leading-normal tracking-normal normal-case"
      >
        No roles match
      </Heading>
      <p className="mt-2 text-muted-foreground">
        Try clearing filters or changing the search above.
      </p>
      <Button
        type="button"
        onClick={onClear}
        variant="secondary"
        className="mt-4 min-h-11 rounded-full px-5 py-0 font-bold normal-case"
      >
        Clear filters
      </Button>
    </div>
  );
}
