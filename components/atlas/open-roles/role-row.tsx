import { Badge } from "@/components/ui/badge";
import { Eyebrow } from "@/components/ui/text";
import Link from "next/link";
import { ChevronRightIcon } from "lucide-react";
import { INTERIM_LEAD_STATUS, type OpenRoleItem } from "@/lib/atlas/open-roles";
import { cn } from "@/lib/cn";
import { volunteerApplyPath } from "@/lib/no-tech-kings/volunteer";

function OpenPill() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-xs font-bold text-success-dark">
      <span className="size-2 rounded-full bg-success-dark" />
      Open
    </span>
  );
}

export function LevelChip({ level }: { level: OpenRoleItem["level"] }) {
  return (
    <Badge tone="chip" className="bg-soft">
      {level}
    </Badge>
  );
}

function ReplacementPill() {
  return (
    <span className="inline-flex max-w-50 items-center gap-1.5 rounded-full bg-coral-soft px-2.5 py-1 text-left text-xs font-bold whitespace-normal text-coral-dark sm:max-w-none sm:whitespace-nowrap">
      <span
        className="size-2 shrink-0 rounded-full bg-coral-dark"
        aria-hidden="true"
      />
      {INTERIM_LEAD_STATUS}
    </span>
  );
}

export function StatusPill({ outgoing }: { outgoing: boolean }) {
  return outgoing ? <ReplacementPill /> : <OpenPill />;
}

export function RoleApplyLink({
  id,
  className,
}: {
  id: string;
  className?: string;
}) {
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
        "group relative mb-3 grid w-full grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-0.5 rounded-xl border border-line bg-card p-4 text-left focus-within:shadow-[inset_3px_0_0_var(--color-coral)] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-coral-dark hover:shadow-[inset_3px_0_0_var(--color-coral)] sm:mb-0 sm:items-center sm:rounded-none sm:border-0 sm:bg-transparent sm:px-4 sm:py-2.5 [&>button]:absolute [&>button]:inset-0 [&>button]:z-0 [&>span]:pointer-events-none [&>span]:relative [&>span]:z-1",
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
            "relative z-2 inline-flex min-h-11 items-center self-center pl-2 text-sm leading-tight font-bold whitespace-nowrap text-ink underline underline-offset-3",
          )}
        />
      ) : (
        <span className={cn(end, "block")}>
          <ChevronRightIcon
            className="size-5 text-muted-foreground group-focus-within:text-ink group-hover:text-ink"
            aria-hidden="true"
          />
        </span>
      )}
    </div>
  );
}
