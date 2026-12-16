import { XIcon } from "lucide-react";
import { AssigneeChip } from "@/components/atlas/holders";
import {
  Marker,
  RowLink,
  RowList,
  SeeAllList,
} from "@/components/atlas/option-search";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import {
  ancestors,
  circlesOf,
  countInside,
  nodeHref,
  rolesOf,
  type PackedNode,
} from "@/lib/atlas/circles";
import { lines, plural } from "@/lib/atlas/model";

const panel = "p-6 max-lg:px-5 max-lg:pt-4 max-lg:pb-7";
const title = "mt-1.5 mb-3 outline-none";
const sub = "mt-5.5 mb-2.5";

function CircleRow({ circle }: { circle: PackedNode }) {
  return (
    <RowLink href={nodeHref(circle)}>
      <Marker color={circle.hue} />
      {circle.row.name}
      <Text as="span" size="caption" tone="muted" className="ml-auto">
        {plural(countInside(circle, "Role"), "role")}
      </Text>
    </RowLink>
  );
}

function TextList({
  heading,
  items,
  noun,
}: {
  heading: string;
  items: string[];
  noun: string;
}) {
  return (
    <>
      <Eyebrow as="h3" tone="muted" className={sub}>
        {heading}
      </Eyebrow>
      {items.length ? (
        <SeeAllList
          items={items}
          noun={noun}
          itemKey={(item) => item}
          rows={false}
          listClassName="m-0 list-disc pl-5 marker:text-muted-foreground *:pb-2.5 *:leading-snug"
          renderItem={(item) => item}
        />
      ) : (
        <Text size="sm" tone="muted">
          Not written down yet.
        </Text>
      )}
    </>
  );
}

export function OptionOverview({ root }: { root: PackedNode }) {
  return (
    <div className={panel}>
      <Eyebrow tone="muted">Overview</Eyebrow>
      <Heading size="md" className={title}>
        Roles and circles
      </Heading>
      <Text className="mb-4.5">
        Select a circle or a role to read what it is for.
      </Text>
      <div className="my-1.5 flex gap-7">
        {(["Circle", "Role"] as const).map((type) => (
          <div key={type}>
            <Heading as="strong" size="md" className="block">
              {countInside(root, type)}
            </Heading>
            <Text as="span" size="sm" tone="muted">
              {type.toLowerCase()}s
            </Text>
          </div>
        ))}
      </div>
      <Eyebrow as="h3" tone="muted" className={sub}>
        Top-level circles
      </Eyebrow>
      <RowList>
        {circlesOf(root).map((circle) => (
          <li key={circle.row.id}>
            <CircleRow circle={circle} />
          </li>
        ))}
      </RowList>
    </div>
  );
}

export function OptionDetail({
  node,
  onClose,
}: {
  node: PackedNode;
  onClose: () => void;
}) {
  const { row, parent } = node;
  const isRole = row.type === "Role";
  const circles = circlesOf(node);
  const roles = rolesOf(node);
  return (
    <div className={panel}>
      <div className="flex items-start gap-3">
        <Eyebrow
          as="div"
          tone="muted"
          className="flex min-h-11 flex-wrap items-center"
        >
          <span>{row.type} · in&nbsp;</span>
          {parent && (
            <a
              href={nodeHref(parent)}
              title={ancestors(node)
                .map((item) => item.row.name)
                .join(" › ")}
              className="inline-flex min-h-11 items-center underline underline-offset-3"
            >
              {parent.row.name}
            </a>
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
        {row.name}
      </Heading>
      <Text className="mb-4.5">{row.purpose || "Purpose not documented."}</Text>
      <Text
        as="div"
        size="sm"
        className="mb-5 flex items-center justify-between gap-3 border-y border-border py-3"
      >
        <span className="font-bold text-muted-foreground">
          {isRole ? "Filled by" : "Inside"}
        </span>
        {isRole ? (
          <AssigneeChip id={row.id} />
        ) : (
          <span>
            {circles.length > 0 && `${plural(circles.length, "circle")}, `}
            {plural(roles.length, "role")}
          </span>
        )}
      </Text>
      {circles.length > 0 && (
        <>
          <Eyebrow as="h3" tone="muted" className={sub}>
            Circles
          </Eyebrow>
          <SeeAllList
            items={circles}
            noun="circle"
            itemKey={(circle) => circle.row.id}
            renderItem={(circle) => <CircleRow circle={circle} />}
          />
        </>
      )}
      {roles.length > 0 && (
        <>
          <Eyebrow as="h3" tone="muted" className={sub}>
            Roles
          </Eyebrow>
          <SeeAllList
            items={roles}
            noun="role"
            itemKey={(role) => role.row.id}
            renderItem={(role) => (
              <RowLink href={nodeHref(role)}>{role.row.name}</RowLink>
            )}
          />
        </>
      )}
      <TextList
        heading="Accountabilities"
        items={lines(row.accountabilities)}
        noun="accountability"
      />
      {isRole && (
        <TextList
          heading="Privileges"
          items={lines(row.privileges)}
          noun="privilege"
        />
      )}
      {row.definition_note && (
        <Text size="caption" tone="muted" className="mt-5">
          {row.definition_note}
        </Text>
      )}
    </div>
  );
}
