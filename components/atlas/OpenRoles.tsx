"use client";

import type { BuildOutRow } from "@/lib/atlas/build-out";
import { Sapling } from "./Sapling";

const DRAFT_NOTE = "Draft: city list and neighborhoods not final";

export function DraftNote() {
  return (
    <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground">
      {DRAFT_NOTE}. 92 fillable roles, 17 open and 75 on the roadmap, across 33
      circles under California No Tech Kings. No holders in this draft.
      Berkeley is optional and not included, which would make 96 fillable roles.
    </p>
  );
}

export function OpenRoles({
  rows,
  query,
}: {
  rows: readonly BuildOutRow[];
  query: string;
}) {
  const circles = new Map(
    rows.filter((row) => row.type === "Circle").map((row) => [row.id, row]),
  );
  const needle = query.trim().toLowerCase();
  const open = rows.filter((row) => {
    if (row.type !== "Role" || row.fill_state !== "open") return false;
    if (!needle) return true;
    const circle = circles.get(row.parent_circle_id ?? "")?.title ?? "";
    return [row.title, row.purpose, row.accountabilities, row.region, circle]
      .join(" ")
      .toLowerCase()
      .includes(needle);
  });

  return (
    <div className="min-w-0">
      <DraftNote />
      <p className="mt-3 text-sm text-ink">
        {open.length} {open.length === 1 ? "role is" : "roles are"} open now.
        A role opens when it is ready and unassigned, and its parent role is
        already filled. Chapter leads and the state support roles open first.
      </p>
      {open.length === 0 ? (
        <p className="mt-6 text-ink">No open roles match this search.</p>
      ) : (
        <ol className="mt-4 list-none p-0">
          {open.map((role) => {
            const circle = circles.get(role.parent_circle_id ?? "");
            return (
              <li
                key={role.id}
                className="border-b border-rule py-3 last:border-b-0"
              >
                <h3 className="font-display text-xl font-bold tracking-normal normal-case">
                  <a
                    href={`#buildout/chart/${role.id}`}
                    className="inline-flex min-h-11 items-center gap-2"
                  >
                    {role.title}
                    {role.recently_assumed ? <Sapling /> : null}
                  </a>
                </h3>
                <p className="text-sm text-ink">
                  {circle ? (
                    <a
                      href={`#buildout/quiet/${circle.id}`}
                      className="inline-flex min-h-11 items-center underline decoration-ink/25 underline-offset-2"
                    >
                      {circle.title}
                    </a>
                  ) : null}
                  <span className="text-muted-foreground">
                    {" "}
                    · {role.region}
                  </span>
                </p>
                <p className="mt-1 max-w-3xl text-sm leading-relaxed text-ink">
                  {role.purpose}
                </p>
                <ul className="mt-2 list-disc pl-5 text-sm leading-relaxed text-ink">
                  {role.accountabilities
                    .split("\n")
                    .filter(Boolean)
                    .map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                </ul>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
