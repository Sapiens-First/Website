"use client";

import { AssigneeChip } from "@/components/atlas/holders";
import { roleCount, type PackedNode } from "@/lib/atlas/circles";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import { SeeAllList } from "@/components/atlas/option-search";
import {
  ancestors,
  circlesOf,
  markerColor,
  rolesOf,
  lines,
  marker,
  plural,
  rowCount,
  rowLink,
  rowList,
} from "@/components/atlas/atlas-ui";
const panel = "p-6 max-lg:px-5 max-lg:pt-4 max-lg:pb-7";
const title = "mt-1.5 mb-3 outline-none";
const sub = "mt-5.5 mb-2.5";
const bullets =
  "m-0 list-disc pl-5 marker:text-muted-foreground *:pb-2.5 *:leading-snug";

const recordUrl = (id: string, base = "chart") => `#governance/${base}/${id}`;

function Marker({ node }: { node: PackedNode }) {
  return (
    <span
      className={marker}
      style={{ background: markerColor(node) }}
      aria-hidden="true"
    />
  );
}

export function OptionOverview({
  root,
  base = "chart",
}: {
  root: PackedNode;
  base?: "chart" | "quiet";
}) {
  const circles = root.children.filter((child) => child.row.Type === "Circle");
  const circleTotal = circles.reduce(
    (sum, circle) => sum + 1 + countCircles(circle),
    0,
  );
  const roleTotal = circles.reduce((sum, circle) => sum + roleCount(circle), 0);
  return (
    <div className={panel}>
      <Eyebrow tone="muted">Overview</Eyebrow>
      <Heading size="md" id="overview-title" tabIndex={-1} className={title}>
        Roles and circles
      </Heading>
      <Text className="mb-4.5">
        Select a circle or a role to read what it is for.
      </Text>
      <div className="my-1.5 flex gap-7">
        {(
          [
            [circleTotal, "circles"],
            [roleTotal, "roles"],
          ] as const
        ).map(([value, label]) => (
          <div key={label}>
            <b className="block font-display text-4xl leading-none font-extrabold">
              {value}
            </b>
            <Text as="span" size="sm" tone="muted">
              {label}
            </Text>
          </div>
        ))}
      </div>
      <Eyebrow as="h3" tone="muted" className={sub}>
        Top-level circles
      </Eyebrow>
      <ul className={rowList}>
        {circles.map((circle) => (
          <li key={circle.row.ID}>
            <a
              href={recordUrl(circle.row.ID, base)}
              data-opt-id={circle.row.ID}
              className={rowLink}
            >
              <Marker node={circle} />
              {circle.row.Name}
              <span className={rowCount}>
                {plural(roleCount(circle), "role")}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function countCircles(node: PackedNode): number {
  return circlesOf(node).reduce(
    (sum, child) => sum + 1 + countCircles(child),
    0,
  );
}

export function OptionDetail({
  node,
  onClose,
  base = "chart",
}: {
  node: PackedNode;
  onClose: () => void;
  base?: "chart" | "quiet";
}) {
  const parent = ancestors(node).at(-1);
  const path = ancestors(node)
    .map((item) => item.row.Name)
    .join(" › ");
  const isRole = node.row.Type === "Role";
  const circles = circlesOf(node);
  const roles = rolesOf(node);
  const accountabilities = lines(node.row.Accountabilities || "");
  const privileges = lines(node.row.Privileges || "");
  return (
    <div className={panel}>
      <div className="flex items-start gap-3">
        <Eyebrow
          as="div"
          tone="muted"
          className="flex min-h-11 flex-wrap items-center leading-tight"
        >
          <span>{isRole ? "Role" : "Circle"} · in&nbsp;</span>
          {parent ? (
            <a
              href={recordUrl(parent.row.ID, base)}
              data-opt-id={parent.row.ID}
              title={path}
              className="inline-flex min-h-11 items-center underline underline-offset-3"
            >
              {parent.row.Name}
            </a>
          ) : (
            <span>Sapiens First Movement</span>
          )}
        </Eyebrow>
        <Button
          variant="ghost"
          size="icon"
          className="ml-auto"
          aria-label="Close"
          onClick={onClose}
        >
          <XIcon className="size-5" />
        </Button>
      </div>
      <Heading size="md" id="record-title" tabIndex={-1} className={title}>
        {node.row.Name}
      </Heading>
      <Text className="mb-4.5">
        {node.row.Purpose || "Purpose not documented."}
      </Text>
      {isRole ? (
        <div className="mb-5 flex items-center justify-between gap-3 border-y border-border py-3 text-sm">
          <span className="font-bold text-muted-foreground">Filled by</span>
          <AssigneeChip row={node.row} />
        </div>
      ) : (
        <div className="mb-5 flex items-center justify-between gap-3 border-y border-border py-3 text-sm">
          <span className="font-bold text-muted-foreground">Inside</span>
          <span>
            {[
              circles.length ? plural(circles.length, "circle") : "",
              plural(roles.length, "role"),
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>
      )}
      {!isRole && circles.length > 0 ? (
        <>
          <Eyebrow as="h3" tone="muted" className={sub}>
            Circles
          </Eyebrow>
          <SeeAllList
            items={circles}
            noun="circle"
            itemKey={(item) => item.row.ID}
            listClassName={rowList}
            renderItem={(item) => (
              <a
                href={recordUrl(item.row.ID, base)}
                data-opt-id={item.row.ID}
                className={rowLink}
              >
                <Marker node={item} />
                {item.row.Name}
                <span className={rowCount}>
                  {plural(roleCount(item), "role")}
                </span>
              </a>
            )}
          />
        </>
      ) : null}
      {!isRole && roles.length > 0 ? (
        <>
          <Eyebrow as="h3" tone="muted" className={sub}>
            Roles
          </Eyebrow>
          <SeeAllList
            items={roles}
            noun="role"
            itemKey={(item) => item.row.ID}
            listClassName={rowList}
            renderItem={(item) => (
              <a
                href={recordUrl(item.row.ID, base)}
                data-opt-id={item.row.ID}
                className={rowLink}
              >
                {item.row.Name}
              </a>
            )}
          />
        </>
      ) : null}
      <Eyebrow as="h3" tone="muted" className={sub}>
        Accountabilities
      </Eyebrow>
      {accountabilities.length ? (
        <SeeAllList
          items={accountabilities}
          noun="accountability"
          itemKey={(item) => item}
          listClassName={bullets}
          renderItem={(item) => item}
        />
      ) : (
        <Text size="sm" tone="muted">
          Not written down yet.
        </Text>
      )}
      {isRole ? (
        <>
          <Eyebrow as="h3" tone="muted" className={sub}>
            Privileges
          </Eyebrow>
          {privileges.length ? (
            <SeeAllList
              items={privileges}
              noun="privilege"
              itemKey={(item) => item}
              listClassName={bullets}
              renderItem={(item) => item}
            />
          ) : (
            <Text size="sm" tone="muted">
              Not written down yet.
            </Text>
          )}
        </>
      ) : null}
      {node.row["Definition note"] ? (
        <Text size="caption" tone="muted" className="mt-5">
          {node.row["Definition note"]}
        </Text>
      ) : null}
    </div>
  );
}
