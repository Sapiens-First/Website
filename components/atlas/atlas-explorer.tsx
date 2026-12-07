"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import {
  createAtlasLookups,
  defaultFormat,
  parentField,
  parseLocation,
  type AtlasData,
  type Format,
  type View,
} from "@/lib/atlas/model";
import {
  RecordDetails,
  extraFields,
  FieldsList,
  LinkedRecords,
  Ownership,
  RecordLink,
  TypeIcon,
} from "./record-details";
import { AtlasViews } from "@/components/atlas/atlas-views";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OptionSearch, SearchBar } from "@/components/atlas/option-search";
import { Badge } from "@/components/ui/badge";
import { Table } from "@/components/ui/table";
import { DomainOutline } from "./domain-outline";
import { Alignment } from "./alignment";
import { AtlasLookupsProvider, useHolders } from "@/components/atlas/holders";
import { cn } from "@/lib/cn";
import { SearchIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Heading } from "@/components/shared/heading";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
const AtlasPreviewTabs = dynamic(() =>
  import("./atlas-preview-tabs").then((m) => m.AtlasPreviewTabs),
);

const getHash = () => window.location.hash;
const getToday = () => new Date().toISOString().slice(0, 10);
const subscribeDate = (notify: () => void) => {
  const id = setInterval(notify, 60_000);
  return () => clearInterval(id);
};
const titles = {
  governance: "Roles and circles",
  domains: "Our work",
  people: "People",
  open: "Open roles",
  buildout: "California build-out",
};
export function AtlasExplorer({
  data,
  today: initialToday,
  initialHash = "",
  preview = false,
  apply = false,
}: {
  data: AtlasData;
  today: string;
  initialHash?: string;
  preview?: boolean;
  apply?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(
    () =>
      new Set(
        data.domains
          .filter((row) => row.Type === "Mission")
          .map((row) => row.ID),
      ),
  );
  const [rowType, setRowType] = useState("Project"),
    [highlighted, setHighlighted] = useState("");
  const subscribeHash = useCallback((notify: () => void) => {
    const handler = () => {
      setQuery("");
      notify();
    };
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);
  const holders = useHolders();
  const canSeePeople = holders !== null;
  const hash = useSyncExternalStore(subscribeHash, getHash, () => initialHash);
  const today = useSyncExternalStore(
    subscribeDate,
    getToday,
    () => initialToday,
  );
  const parsed = parseLocation(hash, data);
  const view =
    (!preview && parsed.view === "buildout") ||
    (!canSeePeople && parsed.view === "people")
      ? "governance"
      : parsed.view;
  const format =
    !canSeePeople && parsed.view === "people"
      ? "circles"
      : !preview && parsed.view === "buildout"
        ? "chart"
        : parsed.format;
  const { selected } = parsed;
  const group = view === "domains" ? "domains" : "governance";
  const normalizedQuery = query.trim().toLowerCase();
  const lookups = useMemo(() => createAtlasLookups(data, today), [data, today]);
  const owners = (id: string) =>
    group === "domains"
      ? (lookups.responsibilityByDomain.get(id)?.ids ?? [])
      : (lookups.domainsByOwner.get(id) ?? []);
  const records = data[group];
  const matches = records.filter((row) =>
    [
      ...Object.values(row),
      ...owners(row.ID).map((id) => lookups.rowsById.get(id)?.Name || ""),
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );
  const people = (() => {
    if (!holders) return [];
    const byName = new Map<string, (typeof data.governance)[number][]>();
    for (const row of data.governance) {
      for (const name of holders[row.ID] ?? []) {
        const roles = byName.get(name) ?? [];
        roles.push(row);
        byName.set(name, roles);
      }
    }
    return [...byName.entries()]
      .map(([name, roles]) => ({
        id: roles[0]?.ID ?? name,
        name,
        level: "",
        roles,
      }))
      .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  })();
  const matchingPeople = people.filter((person) =>
    [person.name, person.level, ...person.roles.map((role) => role.Name)]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery),
  );
  function navigate(
    nextView: View,
    nextFormat = defaultFormat(nextView),
    id = "",
  ) {
    setQuery("");
    const hash =
      nextView === "people"
        ? "#people"
        : nextView === "open"
          ? "#open"
          : nextView === "buildout"
            ? `#buildout/${nextFormat === "quiet" ? "quiet" : "chart"}${id ? `/${id}` : ""}`
            : `#${nextView}/${nextFormat}${id ? `/${id}` : ""}`;
    window.location.assign(hash);
  }
  useEffect(() => {
    if (view === "open" || view === "buildout") return;
    if (
      view === "governance" &&
      (format === "chart" || format === "circles" || format === "quiet")
    )
      return;
    if (!selected) return;
    document.getElementById("record-title")?.focus();
  }, [selected, view, format]);
  const formats: Format[] =
    view === "domains"
      ? ["outline", "table", "alignment"]
      : ["chart", "quiet", "table"];
  const status =
    view === "open"
      ? "Open roles."
      : view === "buildout"
        ? "California campaign build-out."
        : view === "people"
          ? `${matchingPeople.length} of ${people.length} people.`
          : format === "circles"
            ? normalizedQuery
              ? `${matches.length} matching governance records.`
              : "Explore the circles and their roles."
            : format === "outline"
              ? normalizedQuery
                ? `${matches.length} matching domain records.`
                : "Open a branch to explore our work."
              : format === "alignment"
                ? "See which goals each project or program supports."
                : matches.length
                  ? `${matches.length} of ${records.length} ${
                      group === "domains"
                        ? "areas of work. Select a name to explore its connections."
                        : "roles and circles. Select a name to see how it connects."
                    }`
                  : "No matches. Try another search.";
  const detail =
    selected && view !== "people" && view !== "open" && view !== "buildout" ? (
      <RecordDetails
        id={selected}
        data={data}
        format={format}
        group={group}
        today={today}
        compact={format !== "table"}
      />
    ) : null;
  return (
    <AtlasLookupsProvider value={lookups}>
      <Section
        spacing="none"
        className="z-2 border-b-0 pb-8"
        aria-labelledby="view-title"
      >
        <div
          id="atlas-toolbar"
          className="sticky top-16 z-20 -mx-4 mb-6 flex flex-wrap items-center gap-3 border-y border-border bg-background px-4 py-2 max-sm:contents sm:top-18 sm:-mx-6 sm:px-6"
        >
          <Tabs
            value={view}
            onValueChange={(value) => navigate(value as View)}
            activationMode="manual"
          >
            <TabsList
              className="shrink-0 max-sm:mb-3 max-sm:flex max-sm:w-full max-sm:overflow-x-auto max-sm:*:min-h-11 max-sm:*:flex-none"
              aria-label="Atlas view"
            >
              {(["governance", "domains", "people"] as View[])
                .filter((value) => canSeePeople || value !== "people")
                .map((value) => (
                  <TabsTrigger key={value} value={value}>
                    {value === "governance"
                      ? "Roles"
                      : value === "domains"
                        ? "Domains"
                        : "People"}
                  </TabsTrigger>
                ))}
              <TabsTrigger value="open">Open roles</TabsTrigger>
              {preview ? (
                <TabsTrigger value="buildout">California</TabsTrigger>
              ) : null}
            </TabsList>
          </Tabs>
          {view === "governance" ? (
            <OptionSearch
              records={data.governance}
              query={query}
              setQuery={setQuery}
            />
          ) : view === "open" ? null : (
            <SearchBar>
              <Label htmlFor="atlas-view-search" className="sr-only">
                Search this view
              </Label>
              <div className="relative">
                <SearchIcon
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="atlas-view-search"
                  type="search"
                  className="pl-10"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={
                    view === "people"
                      ? "Search people or roles…"
                      : view === "domains"
                        ? "Search our work…"
                        : view === "buildout"
                          ? "Search the California build-out…"
                          : "Search roles and circles…"
                  }
                />
              </div>
            </SearchBar>
          )}
          {view !== "people" && view !== "open" && view !== "buildout" && (
            <Tabs
              value={format === "circles" ? "chart" : format}
              onValueChange={(value) =>
                navigate(view, value as Format, selected)
              }
              activationMode="manual"
              className="ml-auto"
            >
              <TabsList
                className="shrink-0 max-sm:mb-3 max-sm:flex max-sm:w-full max-sm:*:min-h-11 max-sm:*:flex-1"
                aria-label="Display"
              >
                {formats.map((value) => (
                  <TabsTrigger key={value} value={value}>
                    {value === "outline"
                      ? "Explorer"
                      : value === "chart"
                        ? "Chart"
                        : value === "quiet"
                          ? "Circles"
                          : value[0].toUpperCase() + value.slice(1)}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          )}
        </div>
        {view !== "people" && format === "table" && detail}
        <p id="view-title" role="status" aria-live="polite" className="sr-only">
          {status}
        </p>
        {view === "open" || (preview && view === "buildout") ? (
          <AtlasPreviewTabs
            view={view}
            governance={data.governance}
            selected={selected}
            format={format === "quiet" ? "quiet" : "chart"}
            query={query}
            onFormat={(next) => navigate("buildout", next, selected)}
            apply={apply}
          />
        ) : view === "people" ? (
          <>
            <div className="flex flex-col overflow-hidden border border-border bg-card">
              {!matchingPeople.length && (
                <p>
                  {people.length
                    ? "No people match this search."
                    : "No one has been assigned to a role yet."}
                </p>
              )}
              {matchingPeople.map((person) => (
                <article
                  key={person.id}
                  className="border-b border-border p-4 transition-colors duration-150 last:border-b-0 hover:bg-subtle"
                  aria-labelledby={`person-${person.id}`}
                >
                  <Heading
                    as="h3"
                    size="title"
                    className="inline-flex items-center gap-2"
                    id={`person-${person.id}`}
                  >
                    <TypeIcon type="Person" />
                    {person.name}
                  </Heading>
                  {person.level ? (
                    <Badge tone="outline" className="ml-2 align-middle">
                      {person.level}
                    </Badge>
                  ) : null}
                  {people.filter((other) => other.name === person.name).length >
                    1 && (
                    <Text size="caption" className="mt-1.5">
                      {person.roles[0]?.Name}
                    </Text>
                  )}
                  <Text size="caption" className="mt-1.5">
                    {person.roles.length}{" "}
                    {person.roles.length === 1 ? "assignment" : "assignments"}
                  </Text>
                  <ul className="list-none space-y-1.5">
                    {person.roles.map((role) => (
                      <li key={role.ID}>
                        <a
                          className="inline-flex items-center gap-1.5 hover:text-emphasis"
                          href={`#governance/circles/${role.ID}`}
                        >
                          <TypeIcon type={role.Type} />
                          {role.Name}
                          <Eyebrow as="span" tone="plain">
                            {role.Type}
                          </Eyebrow>
                        </a>
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
            <Text size="caption" className="mt-5 max-w-4xl">
              Fellows can become Stewards after three months and graduation. The
              role title &quot;Steward&quot; is not the same as this engagement
              level.
            </Text>
          </>
        ) : format === "chart" || format === "circles" || format === "quiet" ? (
          <AtlasViews
            mode={format === "quiet" ? "quiet" : "chart"}
            data={data}
            selected={selected}
            query={normalizedQuery}
          />
        ) : format === "outline" ? (
          <div
            data-selected={!!selected}
            className={cn(
              "grid grid-cols-1 items-start gap-5 data-[selected=true]:max-md:*:first:hidden",
              selected && "xl:grid-cols-3 xl:*:first:col-span-2",
            )}
          >
            <DomainOutline
              data={data}
              selected={selected}
              matches={matches}
              query={normalizedQuery}
              clearSearch={() => setQuery("")}
              expanded={expanded}
              setExpanded={setExpanded}
            />
            <div className={"min-w-0"}>{detail}</div>
          </div>
        ) : format === "alignment" ? (
          <div
            className={cn(
              "grid grid-cols-1 items-start gap-5",
              selected && "xl:grid-cols-3 xl:*:first:col-span-2",
            )}
          >
            <Alignment
              data={data}
              selected={selected}
              rowType={rowType}
              setRowType={setRowType}
              highlighted={highlighted}
              setHighlighted={setHighlighted}
            />
            <div className={"min-w-0"}>{detail}</div>
          </div>
        ) : (
          <div
            className="overflow-x-auto border border-border"
            hidden={!matches.length}
            tabIndex={0}
            role="region"
            aria-label={`${titles[view]} table`}
          >
            <Table className="[&_:is(th,td)]:max-w-sm [&_:is(th,td)]:min-w-36 [&_:is(th,td)]:px-3.5 [&_:is(th,td)]:py-3 [&_:is(th,td)]:align-middle [&_:is(th,td)]:leading-normal [&_:is(th,td)]:wrap-anywhere max-md:[&_:is(th,td):nth-child(3)]:hidden max-md:[&_:is(th,td):nth-child(4)]:hidden [&_tbody_:is(th,td)]:border-b [&_tbody_:is(th,td)]:border-border [&_tbody_th]:min-w-56 [&_tbody_th]:text-sm [&_tbody_th]:font-bold [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-subtle [&_tbody_tr:last-child>*]:border-b-0 [&_thead_th]:bg-muted [&_thead_th]:py-2.5 [&_thead_th]:text-xs [&_thead_th]:font-bold [&_thead_th]:tracking-wider [&_thead_th]:whitespace-nowrap [&_thead_th]:uppercase">
              <caption className="absolute size-px overflow-hidden [clip-path:inset(50%)]">
                {titles[view]}
              </caption>
              <thead>
                <tr>
                  {[
                    "Name",
                    "Purpose",
                    group === "domains" ? "Parent" : "Parent circle",
                    "Status",
                    group === "domains"
                      ? "Responsible role or circle"
                      : "Linked work",
                  ].map((title) => (
                    <th scope="col" key={title}>
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matches.map((row) => (
                  <tr key={row.ID}>
                    <th scope="row">
                      <RecordLink id={row.ID} format="table" />
                      <Eyebrow
                        as="span"
                        tone="muted"
                        className="mt-0.5 ml-5 block"
                      >
                        {row.Type} · {row.ID}
                      </Eyebrow>
                      <Accordion
                        type="single"
                        collapsible
                        className="mt-2 text-xs font-normal"
                      >
                        <AccordionItem value="more">
                          <AccordionTrigger
                            className="min-h-11 flex-none justify-start gap-1 underline underline-offset-2 hover:text-emphasis [&>svg]:size-3.5"
                            aria-label={`${group === "domains" ? "More details" : "Responsibilities"}: ${row.Name}`}
                          >
                            {group === "domains"
                              ? "More details"
                              : "Responsibilities"}
                          </AccordionTrigger>
                          <AccordionContent>
                            <FieldsList fields={extraFields(row)} />
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    </th>
                    <td>
                      <span className="line-clamp-1 max-w-lg overflow-hidden">
                        {row.Purpose || "Not documented"}
                      </span>
                    </td>
                    <td>
                      {row[parentField(group)] ? (
                        <RecordLink
                          id={row[parentField(group)]}
                          format="table"
                          className="inline-flex min-h-11 items-center"
                        />
                      ) : row.Status === "Needs definition" ? (
                        "Not documented"
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <Badge
                        tone={row.Status === "Active" ? "success" : "outline"}
                      >
                        {row.Status}
                      </Badge>
                    </td>
                    <td>
                      {group === "domains" ? (
                        <Ownership row={row} format="table" />
                      ) : (
                        <LinkedRecords ids={owners(row.ID)} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        )}
        <noscript>
          <p>
            Enable JavaScript to explore Atlas, or download the source CSV
            above.
          </p>
        </noscript>
      </Section>
    </AtlasLookupsProvider>
  );
}
