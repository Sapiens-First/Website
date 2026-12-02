import Link from "next/link";
import { INTERIM_LEAD_STATUS, type OpenRoleItem } from "@/lib/atlas/open-roles";
import { cn } from "@/lib/cn";
import { volunteerApplyPath } from "@/lib/no-tech-kings/volunteer";

function OpenPill() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-xs font-bold text-success-dark">
      <span className="h-2 w-2 rounded-full bg-success-dark" />
      Open
    </span>
  );
}

export function LevelChip({ level }: { level: OpenRoleItem["level"] }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-soft px-2.5 py-1 text-xs font-bold text-ink">
      {level}
    </span>
  );
}

function ReplacementPill() {
  return (
    <span className="inline-flex max-w-[12.5rem] items-center gap-1.5 rounded-full bg-coral-soft px-2.5 py-1 text-left text-xs font-bold whitespace-normal text-coral-dark sm:max-w-none sm:whitespace-nowrap">
      <span
        className="h-2 w-2 shrink-0 rounded-full bg-coral-dark"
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
  className = "role-apply",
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
        "role-row group relative mb-3 w-full gap-x-4 gap-y-0.5 rounded-xl border border-line bg-white p-4 text-left shadow-none sm:mb-0 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-4 sm:py-2.5",
        apply && "has-apply",
      )}
    >
      <button
        type="button"
        onClick={(event) => onOpen(item, event.currentTarget)}
        className="absolute inset-0 z-0"
        aria-label={`View details for ${item.title}`}
      />
      <span className="role-place block min-w-0 truncate text-xs font-bold tracking-[.08em] uppercase">
        {item.place}
      </span>
      <span className="role-title block min-w-0 font-display text-[22px] leading-6 font-bold normal-case">
        {item.title}
      </span>
      <span className="role-summary block min-w-0 truncate text-sm text-muted-foreground">
        {item.summary}
      </span>
      <span className="role-where block min-w-0">
        <span className="block truncate text-sm font-bold">{item.place}</span>
        <span className="block truncate text-[13px] text-muted-foreground">
          {item.circleTitle}
        </span>
      </span>
      <span className="role-level block self-end sm:self-center">
        <LevelChip level={item.level} />
      </span>
      <span className="role-status block self-start justify-self-end sm:self-center sm:justify-self-start">
        <StatusPill outgoing={item.outgoing} />
      </span>
      <span className="role-chev block self-end justify-self-end sm:self-center">
        <svg
          className="h-5 w-5 text-muted-foreground group-hover:text-ink group-focus-visible:text-ink"
          viewBox="0 0 20 20"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="m7.5 4 6 6-6 6-1.2-1.4 4.6-4.6-4.6-4.6L7.5 4Z" />
        </svg>
      </span>
      {apply ? <RoleApplyLink id={item.id} /> : null}
    </div>
  );
}
