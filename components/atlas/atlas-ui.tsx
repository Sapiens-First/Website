import { Table } from "@/components/ui/table";
import type { ComponentProps, CSSProperties } from "react";
import { cn } from "@/lib/cn";
import type { PackedNode } from "@/lib/atlas/circles";

export function AtlasTable({ className, ...props }: ComponentProps<"table">) {
  return (
    <Table
      className={cn(
        "[&_:is(th,td)]:max-w-sm [&_:is(th,td)]:min-w-36 [&_:is(th,td)]:px-3.5 [&_:is(th,td)]:py-3 [&_:is(th,td)]:align-middle [&_:is(th,td)]:leading-normal [&_:is(th,td)]:wrap-anywhere max-md:[&_:is(th,td):nth-child(3)]:hidden max-md:[&_:is(th,td):nth-child(4)]:hidden [&_tbody_:is(th,td)]:border-b [&_tbody_:is(th,td)]:border-border [&_tbody_th]:min-w-56 [&_tbody_th]:text-sm [&_tbody_th]:font-semibold [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-foreground/5 [&_tbody_tr:last-child>*]:border-b-0 [&_thead_th]:bg-muted [&_thead_th]:py-2.5 [&_thead_th]:text-xs [&_thead_th]:font-bold [&_thead_th]:tracking-wider [&_thead_th]:whitespace-nowrap [&_thead_th]:uppercase",
        className,
      )}
      {...props}
    />
  );
}

export function AtlasBadge({
  active = false,
  className,
  ...props
}: ComponentProps<"span"> & { active?: boolean }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full border border-border bg-card px-2 py-1 text-xs leading-none font-semibold text-foreground",
        active &&
          "border-success/45 bg-success/14 text-[color-mix(in_srgb,var(--color-success)_70%,var(--color-foreground))]",
        className,
      )}
      {...props}
    />
  );
}

export function Sapling({ labelled = true }: { labelled?: boolean }) {
  return (
    <span
      role={labelled ? "img" : undefined}
      aria-label={labelled ? "Assumed in the past two weeks" : undefined}
      aria-hidden={labelled ? undefined : true}
      title="Assumed in the past two weeks"
      data-sapling=""
      className="inline-flex size-4 shrink-0 items-center justify-center text-success"
    >
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
        <path
          d="M7 12.5V6.5"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M7 7.2c0-2.2 1.6-3.4 3.6-3.6-0.2 2.2-1.5 3.6-3.6 3.6Z"
          fill="currentColor"
        />
        <path
          d="M7 8.4c0-1.8-1.5-2.8-3.2-3 0.2 1.8 1.4 3 3.2 3Z"
          fill="currentColor"
          opacity="0.75"
        />
      </svg>
    </span>
  );
}

const masks = {
  circle:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='6.5' fill='none' stroke='%23000' stroke-width='1.5'/%3E%3Ccircle cx='8' cy='8' r='2.4' fill='%23000'/%3E%3C/svg%3E\")",
  role: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='5.4' r='2.6' fill='none' stroke='%23000' stroke-width='1.5'/%3E%3Cpath d='M2.6 14c.7-3 2.8-4.6 5.4-4.6s4.7 1.6 5.4 4.6' fill='none' stroke='%23000' stroke-width='1.5' stroke-linecap='round'/%3E%3C/svg%3E\")",
  mission:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1v14M8 3l5 2.5L8 8 3 5.5 8 3z' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  pillar:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1.5l6 3v3c0 4-2.6 6.4-6 7-3.4-.6-6-3-6-7v-3z' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  program:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M2.5 2.5v11M2.5 2.5h8.3l-1.6 2.7 1.6 2.6H2.5' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  project:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect x='2.5' y='2.5' width='11' height='11' rx='2' fill='none' stroke='%23000' stroke-width='1.4'/%3E%3Cpath d='M5 8.2l2 2 4-4.4' fill='none' stroke='%23000' stroke-width='1.4' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E\")",
  product:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M8 1.5l6 3.3v6.4L8 14.5l-6-3.3V4.8z' fill='none' stroke='%23000' stroke-width='1.4' stroke-linejoin='round'/%3E%3Cpath d='M2 4.8L8 8l6-3.2M8 8v6.5' fill='none' stroke='%23000' stroke-width='1.2'/%3E%3C/svg%3E\")",
};

const types: Record<string, keyof typeof masks> = {
  Mission: "mission",
  Pillar: "pillar",
  Objective: "pillar",
  Program: "program",
  Domain: "product",
  "Product/Service": "product",
  Project: "project",
  Circle: "circle",
  Role: "role",
  Person: "role",
};

export function TypeIcon({ type }: { type: string }) {
  return (
    <span
      aria-hidden="true"
      className="mr-2 inline-block size-4 flex-none bg-current mask-(--icon) mask-contain mask-center mask-no-repeat align-[-3px] opacity-82"
      style={{ "--icon": masks[types[type] || "role"] } as CSSProperties}
    />
  );
}

export function markerColor(node: PackedNode): string {
  const source = node.kind === "role" ? node.parent : node;
  if (!source || source.kind === "outer") return "var(--color-foreground)";
  if (source.kind === "anchor" || source.row.Name === "Sapiens First Global")
    return "var(--color-yellow)";
  return source.hue || "var(--color-foreground)";
}

export function circlesOf(node: PackedNode) {
  return node.children.filter((child) => child.row.Type === "Circle");
}

export function rolesOf(node: PackedNode) {
  return node.children.filter((child) => child.row.Type === "Role");
}

export function ancestors(node: PackedNode) {
  const chain: PackedNode[] = [];
  let parent = node.parent;
  while (parent && parent.kind !== "outer") {
    chain.unshift(parent);
    parent = parent.parent;
  }
  return chain;
}

export function plural(count: number, word: string) {
  const label =
    count === 1
      ? word
      : word.endsWith("y")
        ? `${word.slice(0, -1)}ies`
        : word.endsWith("ch")
          ? `${word}es`
          : `${word}s`;
  return `${count} ${label}`;
}

export function lines(value: string) {
  return value
    .split(/\n|;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export const searchBox =
  "relative min-w-0 max-w-95 flex-[1_1_13.75rem] max-sm:sticky max-sm:top-16 max-sm:z-20 max-sm:-mx-4 max-sm:mb-5 max-sm:max-w-none max-sm:border-b max-sm:border-border max-sm:bg-background max-sm:px-4 max-sm:py-2.5";

export const marker = "inline-block size-2.5 flex-none rounded-xs";

export const rowList = "m-0 list-none border-t border-border p-0";

export const rowLink =
  "flex min-h-11 items-center gap-2.5 border-b border-border px-1 text-base hover:text-emphasis aria-[current=true]:border-l-3 aria-[current=true]:border-l-primary aria-[current=true]:pl-3 aria-[current=true]:font-bold";

export const rowCount = "ml-auto text-xs text-muted-foreground";

export const fillLabel =
  "ml-auto text-xs font-bold tracking-wide text-muted-foreground uppercase data-[fill=filled]:text-foreground data-[fill=open]:text-emphasis";

export const selectedName =
  "aria-[current=true]:underline aria-[current=true]:decoration-primary aria-[current=true]:decoration-3 aria-[current=true]:underline-offset-4";
