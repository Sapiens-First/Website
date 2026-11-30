"use client";

import { useMemo } from "react";
import { readBuildOut } from "@/lib/atlas/build-out";
import type { AtlasRow } from "@/lib/atlas/model";
import { BuildOut } from "./BuildOut";
import { OpenRoles } from "./OpenRoles";

/** Preview-only tabs. Loaded with a dynamic import so production skips this chunk. */
export default function AtlasPreviewTabs({
  view,
  governance,
  selected,
  format,
  query,
  onFormat,
}: {
  view: "open" | "buildout";
  governance: readonly AtlasRow[];
  selected: string;
  format: "chart" | "quiet";
  query: string;
  onFormat: (format: "chart" | "quiet") => void;
}) {
  const rows = useMemo(
    () => readBuildOut(governance, { berkeley: true }),
    [governance],
  );
  if (view === "open") return <OpenRoles rows={rows} query={query} />;
  return (
    <BuildOut
      rows={rows}
      live={governance}
      selected={selected}
      format={format}
      query={query}
      onFormat={onFormat}
    />
  );
}
