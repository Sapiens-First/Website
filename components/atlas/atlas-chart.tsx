"use client";

import {
  circlesOf,
  markerColor,
  roleCount,
  rolesOf,
  type PackedNode,
} from "@/lib/atlas/circles";
import { plural, type FillState } from "@/lib/atlas/model";
import {
  FillLabel,
  Marker,
  RowLink,
  SeeAllList,
} from "@/components/atlas/option-search";
import { Eyebrow, Text } from "@/components/shared/text";
import { cn } from "@/lib/cn";
type Layout = { list: string; item: string; node: string; root: string };

const stack: Layout = {
  list: "relative m-0 list-none p-0",
  item: "relative block pt-2.5 pl-3 before:absolute before:top-8 before:left-0 before:w-2.5 before:border-t before:border-border after:absolute after:inset-y-0 after:left-0 after:border-l after:border-border last:after:bottom-auto last:after:h-8.5",
  node: "",
  root: "text-left",
};

const treeAt: Record<"lg" | "xl", Layout> = {
  lg: {
    list: "lg:ml-0 lg:w-full lg:flex lg:justify-center lg:pt-7 lg:before:absolute lg:before:top-0 lg:before:left-1/2 lg:before:h-7 lg:before:border-l lg:before:border-border",
    item: "lg:flex lg:min-w-0 lg:flex-[var(--g)_1_0] lg:flex-col lg:items-center lg:px-2 lg:pt-7 lg:before:top-0 lg:before:right-1/2 lg:before:left-auto lg:before:h-7 lg:before:w-1/2 lg:after:bottom-auto lg:after:left-1/2 lg:after:h-7 lg:after:w-1/2 lg:after:border-t lg:first:before:border-t-0 lg:last:before:border-r lg:last:after:h-7 lg:last:after:border-t-0",
    node: "lg:max-w-75 lg:data-hub:max-w-85",
    root: "lg:text-center",
  },
  xl: {
    list: "xl:ml-0 xl:w-full xl:flex xl:justify-center xl:pt-7 xl:before:absolute xl:before:top-0 xl:before:left-1/2 xl:before:h-7 xl:before:border-l xl:before:border-border",
    item: "xl:flex xl:min-w-0 xl:flex-[var(--g)_1_0] xl:flex-col xl:items-center xl:px-2 xl:pt-7 xl:before:top-0 xl:before:right-1/2 xl:before:left-auto xl:before:h-7 xl:before:w-1/2 xl:after:bottom-auto xl:after:left-1/2 xl:after:h-7 xl:after:w-1/2 xl:after:border-t xl:first:before:border-t-0 xl:last:before:border-r xl:last:after:h-7 xl:last:after:border-t-0",
    node: "xl:max-w-75 xl:data-hub:max-w-85",
    root: "xl:text-center",
  },
};

const FILL_COLOR: Record<FillState, string> = {
  filled: "var(--color-foreground)",
  open: "var(--color-coral)",
  roadmap: "var(--color-muted-foreground)",
};

function leaves(node: PackedNode): number {
  const circles = circlesOf(node);
  if (!circles.length) return 1;
  return circles.reduce((sum, circle) => sum + leaves(circle), 0);
}

function Node({
  node,
  selected,
  hashBase,
  marks,
  saplings,
  tree,
}: {
  tree?: Layout;
  node: PackedNode;
  selected: string;
  hashBase: string;
  marks?: Readonly<Record<string, FillState>>;
  saplings?: ReadonlySet<string>;
}) {
  const circles = circlesOf(node);
  const roles = rolesOf(node);
  const hub = circles.length > 0 && roles.length === 0;
  const mark = marks?.[node.row.ID];
  return (
    <li
      style={{ ["--g" as string]: leaves(node) }}
      className={cn(stack.item, tree?.item)}
    >
      <div
        className={cn(
          "relative w-full border border-border bg-card px-3.5 pt-3 pb-1.5 text-left shadow-xs data-hub:pb-3",
          tree?.node,
        )}
        data-hub={hub ? "" : undefined}
        data-opt-node=""
        data-opt-id={node.row.ID}
        tabIndex={-1}
      >
        <header className="flex flex-col items-start">
          <a
            href={`${hashBase}/${node.row.ID}`}
            data-opt-id={node.row.ID}
            className="inline-flex min-h-11 items-center gap-2 font-display text-xl leading-none font-bold uppercase hover:text-emphasis aria-[current=true]:underline aria-[current=true]:decoration-primary aria-[current=true]:decoration-3 aria-[current=true]:underline-offset-4"
            aria-current={selected === node.row.ID ? "true" : undefined}
          >
            <Marker color={mark ? FILL_COLOR[mark] : markerColor(node)} />
            {node.row.Name}
          </a>
          <Text
            as="span"
            size="caption"
            tone="muted"
            className="mt-0.5 mb-2 ml-4.5"
          >
            {plural(roleCount(node), "role")}
          </Text>
        </header>
        {hub && node.row.Purpose ? (
          <Text size="caption" tone="muted" className="mb-1">
            {node.row.Purpose}
          </Text>
        ) : null}
        {roles.length ? (
          <SeeAllList
            items={roles}
            noun="role"
            itemKey={(role) => role.row.ID}
            listClassName="mt-1.5 *:last:*:border-b-0"
            forceOpen={roles.slice(5).some((role) => role.row.ID === selected)}
            renderItem={(role) => {
              const roleMark = marks?.[role.row.ID];
              return (
                <RowLink
                  href={`${hashBase}/${role.row.ID}`}
                  data-opt-id={role.row.ID}
                  aria-current={selected === role.row.ID ? "true" : undefined}
                >
                  {roleMark ? <Marker color={FILL_COLOR[roleMark]} /> : null}
                  <span className="min-w-0 flex-1">{role.row.Name}</span>
                  {saplings?.has(role.row.ID) ? <Sapling /> : null}
                  {roleMark ? <FillLabel fill={roleMark} /> : null}
                </RowLink>
              );
            }}
          />
        ) : null}
      </div>
      {circles.length ? (
        <ul className={cn(stack.list, "ml-2.5", tree?.list)}>
          {circles.map((circle) => (
            <Node
              tree={tree}
              key={circle.row.ID}
              node={circle}
              selected={selected}
              hashBase={hashBase}
              marks={marks}
              saplings={saplings}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function AtlasChart({
  root,
  selected,
  hashBase = "#governance/chart",
  marks,
  saplings,
  stacked = false,
}: {
  root: PackedNode;
  selected: string;
  hashBase?: string;
  marks?: Readonly<Record<string, FillState>>;
  saplings?: ReadonlySet<string>;
  stacked?: boolean;
}) {
  const wide = !stacked && circlesOf(root).some((circle) => leaves(circle) > 6);
  const tree = stacked ? undefined : treeAt[wide ? "xl" : "lg"];
  return (
    <div>
      <div className={cn("mt-2", stack.root, tree?.root)}>
        <Eyebrow as="span" tone="muted">
          Sapiens First Movement
        </Eyebrow>
      </div>
      <ul
        className={cn(stack.list, "ml-1.5 pt-2", tree?.list)}
        aria-label="Circles and roles"
      >
        {circlesOf(root).map((circle) => (
          <Node
            tree={tree}
            key={circle.row.ID}
            node={circle}
            selected={selected}
            hashBase={hashBase}
            marks={marks}
            saplings={saplings}
          />
        ))}
      </ul>
    </div>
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
