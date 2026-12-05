import { Button } from "@/components/ui/button";
import { Fragment, useMemo, useRef, useState, type KeyboardEvent } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  domainHierarchy,
  recordHref,
  type AtlasData,
  type AtlasRow,
  type HierarchyNode,
} from "@/lib/atlas/model";
import { RecordLink, TypeIcon } from "./record-details";
import { cn } from "@/lib/cn";

const bandClasses = [
  "font-display text-xl font-bold",
  "font-display text-lg font-semibold",
  "text-base font-semibold",
  "text-sm font-medium",
];

const bands: Record<string, number> = {
  Mission: 0,
  Pillar: 1,
  Objective: 1,
  Program: 2,
  Domain: 3,
  "Product/Service": 3,
  Project: 3,
};
const labels: Record<string, string> = {
  Mission: "Mission",
  Pillar: "Strategic pillar",
  Objective: "Strategic pillar",
  Program: "Program",
  Domain: "Product / service",
  "Product/Service": "Product / service",
  Project: "Project",
};
export default function DomainOutline({
  data,
  selected,
  matches,
  query,
  clearSearch,
  expanded,
  setExpanded,
}: {
  data: AtlasData;
  selected: string;
  matches: AtlasRow[];
  query: string;
  clearSearch: () => void;
  expanded: Set<string>;
  setExpanded: (next: Set<string>) => void;
}) {
  const { nodes, root, unplaced } = useMemo(
    () => domainHierarchy(data.domains),
    [data],
  );
  const tree = useRef<HTMLUListElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const matched = new Set(matches.map((row) => row.ID)),
    visible = new Set<string>();
  if (query)
    for (const id of matched) {
      let node = nodes.get(id);
      const seen = new Set<string>();
      while (node && !seen.has(node.row.ID)) {
        seen.add(node.row.ID);
        visible.add(node.row.ID);
        node = node.parent;
      }
    }
  const chain: HierarchyNode[] = [];
  let ancestor = nodes.get(selected);
  while (ancestor) {
    chain.unshift(ancestor);
    ancestor = ancestor.parent;
  }
  function toggle(id: string, open = !expanded.has(id)) {
    const next = new Set(expanded);
    if (open) next.add(id);
    else next.delete(id);
    setExpanded(next);
  }
  function keyboard(
    event: KeyboardEvent<HTMLDivElement>,
    node: HierarchyNode,
    open: boolean,
  ) {
    const rows = Array.from(
      tree.current?.querySelectorAll<HTMLDivElement>("[data-outline-row]") ||
        [],
    );
    const index = rows.indexOf(event.currentTarget);
    let target: HTMLDivElement | undefined;
    if (event.key === "ArrowDown") target = rows[index + 1];
    else if (event.key === "ArrowUp") target = rows[index - 1];
    else if (event.key === "Home") target = rows[0];
    else if (event.key === "End") target = rows.at(-1);
    else if (event.key === "ArrowRight") {
      if (!open && node.children.length) toggle(node.row.ID, true);
      else if (node.children.length) target = rows[index + 1];
    } else if (event.key === "ArrowLeft") {
      if (open && node.children.length && !query) toggle(node.row.ID, false);
      else target = rows.find((row) => row.dataset.id === node.parent?.row.ID);
    } else if (event.key === "Enter" || event.key === " ")
      window.location.assign(recordHref(node.row.ID, "outline"));
    else return;
    event.preventDefault();
    target?.focus();
  }
  function highlighted(name: string) {
    const index = query ? name.toLowerCase().indexOf(query) : -1;
    return index < 0 ? (
      name
    ) : (
      <>
        {name.slice(0, index)}
        <mark className="rounded-xs px-px py-0 text-inherit [background:color-mix(in_srgb,var(--color-coral)_45%,transparent)]">
          {name.slice(index, index + query.length)}
        </mark>
        {name.slice(index + query.length)}
      </>
    );
  }
  function branch(node: HierarchyNode, depth: number) {
    if (query && !visible.has(node.row.ID)) return null;
    const open = query ? true : expanded.has(node.row.ID);
    return (
      <li
        key={node.row.ID}
        role="treeitem"
        data-id={node.row.ID}
        aria-expanded={node.children.length ? open : undefined}
        aria-level={depth + 1}
        aria-selected={selected === node.row.ID}
      >
        <div
          className={cn(
            "flex cursor-default items-baseline gap-2 rounded-md px-2 py-1.5 transition-colors duration-150 hover:bg-surface focus-visible:outline-[3px] focus-visible:-outline-offset-1 focus-visible:outline-coral-dark",
            selected === node.row.ID &&
              "bg-[color-mix(in_srgb,var(--color-coral)_8%,white)] shadow-[inset_3px_0_0_var(--color-coral-dark)]",
          )}
          data-outline-row
          data-id={node.row.ID}
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.target === event.currentTarget)
              keyboard(event, node, open);
          }}
        >
          {node.children.length ? (
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "size-4.5 flex-none border-0 text-ink transition-transform duration-150 before:text-base before:leading-none before:content-['›'] hover:bg-transparent motion-reduce:transition-none sm:size-4.5",
                open && "rotate-90",
              )}
              type="button"
              aria-label={`${open ? "Collapse" : "Expand"} ${node.row.Name}`}
              onClick={(event) => {
                toggle(node.row.ID);
                event.currentTarget.parentElement?.focus();
              }}
            />
          ) : (
            <span
              className="inline-flex h-4 w-4 flex-none items-center justify-center before:h-1 before:w-1 before:rounded-full before:content-[''] before:[background:color-mix(in_srgb,var(--color-ink)_40%,transparent)]"
              aria-hidden="true"
            />
          )}
          <a
            href={recordHref(node.row.ID, "outline")}
            className={cn(
              "inline-flex min-w-0 items-center wrap-anywhere no-underline hover:text-coral-dark",
              bandClasses[bands[node.row.Type] ?? 3],
            )}
          >
            <TypeIcon type={node.row.Type} />
            {highlighted(node.row.Name)}
          </a>
          <span className="ml-auto flex-none pl-2.5 text-xs font-semibold tracking-wide whitespace-nowrap text-ink">
            {labels[node.row.Type] || node.row.Type}
            {!open && node.children.length ? ` · ${node.children.length}` : ""}
          </span>
        </div>
        {open && node.children.length > 0 && (
          <ul
            role="group"
            className="m-0 ml-2 list-none border-l border-solid border-l-rule p-0 pl-5"
          >
            {node.children.map((child) => branch(child, depth + 1))}
          </ul>
        )}
      </li>
    );
  }
  return (
    <div className="min-w-0 rounded-lg border border-solid border-line bg-white px-2.5 py-1.5">
      {chain.length > 0 && (
        <nav
          className="mt-1 mr-1 mb-0.5 ml-1 font-body text-xs leading-loose font-bold tracking-normal wrap-anywhere text-ink [&_a]:text-inherit [&_a]:underline [&_a]:underline-offset-2 [&_a:hover]:text-coral-dark"
          aria-label="Domain hierarchy"
        >
          {chain.map((node, i) => (
            <Fragment key={node.row.ID}>
              {i > 0 && (
                <span className={"mx-2 my-0 font-normal text-ink"}>›</span>
              )}
              {i === chain.length - 1 ? (
                <span className={"font-extrabold text-ink"} aria-current="page">
                  {node.row.Name}
                </span>
              ) : (
                <RecordLink id={node.row.ID} format="outline" />
              )}
            </Fragment>
          ))}
        </nav>
      )}
      <div className={"flex justify-end pt-1 pr-1 pb-0.5 pl-1"}>
        <Popover open={menuOpen} onOpenChange={setMenuOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-base sm:size-7"
              aria-label="More actions"
            >
              ⋯
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-auto min-w-36 gap-0 p-1">
            {(
              [
                ["Expand all", () => new Set(nodes.keys())],
                ["Collapse all", () => new Set<string>()],
              ] as const
            ).map(([label, next]) => (
              <Button
                key={label}
                variant="ghost"
                size="sm"
                className="justify-start font-semibold normal-case"
                onClick={() => {
                  setExpanded(next());
                  setMenuOpen(false);
                }}
              >
                {label}
              </Button>
            ))}
          </PopoverContent>
        </Popover>
      </div>
      {!root ? (
        <p>
          No Mission record is recorded yet. Use the table to review the domains
          records.
        </p>
      ) : (
        <>
          {query && (
            <p className="mt-2.5 mr-1 mb-1 ml-1 text-xs leading-relaxed text-ink">
              {matches.length} search{" "}
              {matches.length === 1 ? "result" : "results"}
            </p>
          )}
          {query && !matches.length ? (
            <div className="px-2 py-5">
              <p className="mb-3 text-sm leading-relaxed">
                No Atlas items match “{query}”.
              </p>
              <Button variant="pill" size="sm" onClick={clearSearch}>
                Clear search
              </Button>
            </div>
          ) : (
            <ul
              ref={tree}
              className="m-0 list-none p-0 [&_>_li]:mt-2.5 [&_>_li_>_ul_>_li]:mt-0.5"
              role="tree"
              aria-label="Domains hierarchy"
            >
              {query
                ? root.children.map((child) => branch(child, 0))
                : branch(root, 0)}
            </ul>
          )}
          {!query && (
            <p className="mt-2.5 mr-1 mb-1 ml-1 text-xs leading-relaxed text-ink">
              Select the chevron to expand a branch, or a name to read its
              purpose and responsibilities.
            </p>
          )}
        </>
      )}
      {unplaced.length > 0 && (
        <Accordion
          type="single"
          collapsible
          className="border-t border-rule py-3.5"
        >
          <AccordionItem value="unplaced">
            <AccordionTrigger className="flex-none justify-start gap-2 text-xs font-bold">
              Uncategorized
              <span className="rounded-full border border-line bg-soft px-2 py-1 leading-none">
                {unplaced.length}
              </span>
            </AccordionTrigger>
            <AccordionContent className="[&_a]:flex [&_a]:items-center [&_a]:gap-2 [&_a]:rounded-md [&_a]:p-1.5 [&_a:hover]:bg-surface [&_a:hover]:text-coral-dark">
              <p className="mt-2.5 text-xs leading-relaxed">
                These records have no Parent ID chain that resolves back to the
                Mission record. They are shown here rather than silently
                dropped.
              </p>
              <ul className="list-none pl-0">
                {unplaced.map((node) => (
                  <li key={node.row.ID} className="mt-0.5 text-sm">
                    <RecordLink id={node.row.ID} format="outline" />
                    <span> · {node.row.Type}</span>
                  </li>
                ))}
              </ul>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}
    </div>
  );
}
