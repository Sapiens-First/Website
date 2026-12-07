"use client";

import { AssigneeChip } from "@/components/atlas/holders";
import {
  ancestors,
  circlesOf,
  markerColor,
  roleCount,
  rolesOf,
  type PackedNode,
} from "@/lib/atlas/circles";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import {
  Marker,
  RowLink,
  RowList,
  SeeAllList,
} from "@/components/atlas/option-search";
import { lines, plural } from "@/lib/atlas/model";
const panel = "p-6 max-lg:px-5 max-lg:pt-4 max-lg:pb-7";
const title = "mt-1.5 mb-3 outline-none";
const sub = "mt-5.5 mb-2.5";
const bullets =
  "m-0 list-disc pl-5 marker:text-muted-foreground *:pb-2.5 *:leading-snug";

const recordUrl = (id: string, base = "chart") => `#governance/${base}/${id}`;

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
            <Heading as="strong" size="md" className="block">
              {value}
            </Heading>
            <Text as="span" size="sm" tone="muted">
              {label}
            </Text>
          </div>
        ))}
      </div>
      <Eyebrow as="h3" tone="muted" className={sub}>
        Top-level circles
      </Eyebrow>
      <RowList>
        {circles.map((circle) => (
          <li key={circle.row.ID}>
            <RowLink
              href={recordUrl(circle.row.ID, base)}
              data-opt-id={circle.row.ID}
            >
              <Marker color={markerColor(circle)} />
              {circle.row.Name}
              <Text as="span" size="caption" tone="muted" className="ml-auto">
                {plural(roleCount(circle), "role")}
              </Text>
            </RowLink>
          </li>
        ))}
      </RowList>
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
          className="flex min-h-11 flex-wrap items-center"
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
        <Text
          as="div"
          size="sm"
          className="mb-5 flex items-center justify-between gap-3 border-y border-border py-3"
        >
          <span className="font-bold text-muted-foreground">Filled by</span>
          <AssigneeChip row={node.row} />
        </Text>
      ) : (
        <Text
          as="div"
          size="sm"
          className="mb-5 flex items-center justify-between gap-3 border-y border-border py-3"
        >
          <span className="font-bold text-muted-foreground">Inside</span>
          <span>
            {[
              circles.length ? plural(circles.length, "circle") : "",
              plural(roles.length, "role"),
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </Text>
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
            renderItem={(item) => (
              <RowLink
                href={recordUrl(item.row.ID, base)}
                data-opt-id={item.row.ID}
              >
                <Marker color={markerColor(item)} />
                {item.row.Name}
                <Text as="span" size="caption" tone="muted" className="ml-auto">
                  {plural(roleCount(item), "role")}
                </Text>
              </RowLink>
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
            renderItem={(item) => (
              <RowLink
                href={recordUrl(item.row.ID, base)}
                data-opt-id={item.row.ID}
              >
                {item.row.Name}
              </RowLink>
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
          rows={false}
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
              rows={false}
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
