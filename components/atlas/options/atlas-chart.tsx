"use client";

import { roleCount, type PackedNode } from "@/lib/atlas/circles";
import type { FillState } from "@/lib/atlas/fill";
import { Sapling } from "../sapling";
import SeeAllList from "./see-all-list";
import { circlesOf, markerColor, rolesOf } from "./markers";
import { plural } from "./text";

const FILL_COLOR: Record<FillState, string> = {
  filled: "var(--color-ink)",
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
}: {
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
    <li style={{ ["--g" as string]: leaves(node) }}>
      <div
        className={hub ? "c-node hub" : "c-node"}
        data-opt-id={node.row.ID}
        tabIndex={-1}
      >
        <header>
          <a
            href={`${hashBase}/${node.row.ID}`}
            data-opt-id={node.row.ID}
            className={selected === node.row.ID ? "sel" : undefined}
            aria-current={selected === node.row.ID ? "true" : undefined}
          >
            <span
              className="mk"
              style={{
                background: mark ? FILL_COLOR[mark] : markerColor(node),
              }}
              aria-hidden="true"
            />
            {node.row.Name}
          </a>
          <span className="cnt">{plural(roleCount(node), "role")}</span>
        </header>
        {hub && node.row.Purpose ? (
          <p className="p">{node.row.Purpose}</p>
        ) : null}
        {roles.length ? (
          <SeeAllList
            items={roles}
            noun="role"
            itemKey={(role) => role.row.ID}
            listClassName="c-roles"
            forceOpen={roles.slice(5).some((role) => role.row.ID === selected)}
            renderItem={(role) => {
              const roleMark = marks?.[role.row.ID];
              return (
                <a
                  href={`${hashBase}/${role.row.ID}`}
                  data-opt-id={role.row.ID}
                  className={selected === role.row.ID ? "sel" : undefined}
                  aria-current={selected === role.row.ID ? "true" : undefined}
                >
                  {roleMark ? (
                    <span
                      className="mk"
                      style={{ background: FILL_COLOR[roleMark] }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="min-w-0 flex-1">{role.row.Name}</span>
                  {saplings?.has(role.row.ID) ? <Sapling /> : null}
                  {roleMark ? (
                    <span className="fill" data-fill={roleMark}>
                      {roleMark === "filled"
                        ? "Filled"
                        : roleMark === "open"
                          ? "Open"
                          : "Roadmap"}
                    </span>
                  ) : null}
                </a>
              );
            }}
          />
        ) : null}
      </div>
      {circles.length ? (
        <ul className="c-kids">
          {circles.map((circle) => (
            <Node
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

export default function AtlasChart({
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
  return (
    <div
      className={wide ? "c-wrap c-wide" : stacked ? "c-wrap c-stack" : "c-wrap"}
    >
      <div className="c-root">
        <span className="cap">Sapiens First Movement</span>
      </div>
      <ul className="c-tree" aria-label="Circles and roles">
        {circlesOf(root).map((circle) => (
          <Node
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
