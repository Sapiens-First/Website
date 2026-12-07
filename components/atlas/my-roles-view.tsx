"use client";

import { Card } from "@/components/ui/card";
import { Eyebrow, Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { MyRole } from "@/lib/atlas/me";
import { Container } from "@/components/shared/container";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

function Duties({ accountabilities }: { accountabilities: string }) {
  const entries = accountabilities
    .split(/\n|;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
  return (
    <Collapsible>
      <CollapsibleTrigger asChild>
        <Button
          variant="link"
          size="sm"
          className="group gap-1.5 text-foreground no-underline"
        >
          <span
            className="inline-block group-data-[state=open]:rotate-90"
            aria-hidden="true"
          >
            ›
          </span>
          {entries.length}{" "}
          {entries.length === 1 ? "accountability" : "accountabilities"}
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent asChild>
        <ul className="list-none">
          {entries.map((entry) => (
            <li
              key={entry}
              className="relative mt-2 pl-4.5 text-sm leading-normal text-foreground before:absolute before:top-[0.7em] before:left-0.5 before:size-1.5 before:rounded-full before:bg-inverse/40"
            >
              {entry}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function MyRolesView({
  name,
  email,
  roles,
}: {
  name: string;
  email: string;
  roles: (MyRole & { hue: string; parentName: string })[];
}) {
  const first = name.trim().split(/\s+/)[0] || "there";
  const initial = (name.trim()[0] || email.trim()[0] || "?").toUpperCase();
  const groups = new Map<
    string,
    (MyRole & { hue: string; parentName: string })[]
  >();
  for (const role of roles) {
    const key = role.circleId || role.circleName || role.governanceId;
    const list = groups.get(key) ?? [];
    list.push(role);
    groups.set(key, list);
  }
  const ordered = [...groups.values()].sort(
    (a, b) =>
      b.length - a.length ||
      (a[0]?.circleId || "").localeCompare(b[0]?.circleId || ""),
  );
  const single = roles.length === 1;

  return (
    <Container as="main" className="pt-10 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-6 pb-6">
        <div>
          <div className="mb-3 flex flex-wrap items-center gap-3">
            <Badge tone="inverse" className="mb-5">
              Atlas
            </Badge>
            <Text size="caption" tone="muted" className="font-bold">
              <Link
                href="/atlas"
                className="underline decoration-border underline-offset-3"
              >
                All circles
              </Link>
              <span aria-hidden="true"> › </span>
              <span className="text-foreground">My roles</span>
            </Text>
          </div>
          <Heading as="h1" className="normal-case">
            Your roles{" "}
            <span className="text-muted-foreground">({roles.length})</span>
          </Heading>
          <Text className="mt-2">
            These are the roles you fill. Select one to read its purpose and
            responsibilities.
          </Text>
          <Text className="mt-2">Hi {first}.</Text>
        </div>
        <div className="flex items-center gap-3">
          <span className="grid size-9 place-items-center rounded-full bg-inverse font-display text-lg font-extrabold text-inverse-foreground sm:size-11 sm:text-2xl">
            {initial}
          </span>
          <div>
            <p className="font-bold text-foreground">{name || email}</p>
            <Text size="sm" tone="muted">
              {email} ·{" "}
              <form action="/auth/signout" method="post" className="inline">
                <Button
                  type="submit"
                  variant="link"
                  size="sm"
                  className="text-base underline-offset-2"
                >
                  Sign out
                </Button>
              </form>
            </Text>
          </div>
        </div>
      </div>

      {roles.length === 0 ? (
        <Card
          tone="subtle"
          className="mx-auto mt-8 max-w-160 gap-0 px-8 py-11 text-center"
        >
          <div
            className="mx-auto mb-5 grid size-24 place-items-center rounded-full bg-pink/15"
            aria-hidden="true"
          >
            <span className="text-3xl font-bold text-emphasis">+</span>
          </div>
          <Heading>No roles yet</Heading>
          <Text size="sm" className="mx-auto mt-3 max-w-md">
            No roles linked to this account yet. Pick a way to get involved, or
            ask a circle lead what needs doing.
          </Text>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild variant="primary">
              <Link href="/circle">Get involved</Link>
            </Button>
            <Button asChild>
              <Link href="/atlas">Explore the map</Link>
            </Button>
          </div>
          <Text size="caption" tone="muted" className="mt-4">
            Roles are matched to the email you signed in with.
          </Text>
        </Card>
      ) : (
        <>
          {!single && (
            <div className="flex min-h-15 flex-wrap items-center gap-2 border-y border-border py-3">
              <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                {ordered.map((group) => {
                  const circle = group[0];
                  return (
                    <Button
                      asChild
                      size="sm"
                      key={circle.circleId || circle.governanceId}
                      className="min-h-11"
                    >
                      <a
                        href={`#circle-${circle.circleId || circle.governanceId}`}
                      >
                        <span
                          className="size-2.5 rounded-full"
                          style={{ background: circle.hue }}
                        />
                        {circle.circleName || "Circle"}
                        <span className="text-muted-foreground">
                          {group.length}
                        </span>
                      </a>
                    </Button>
                  );
                })}
              </div>
              <Link
                href="/atlas"
                className="hidden shrink-0 text-sm font-bold underline underline-offset-2 lg:inline"
              >
                Open the full map →
              </Link>
            </div>
          )}
          <div className="mt-6 grid gap-8">
            {ordered.map((group) => {
              const circle = group[0];
              const groupId = circle.circleId || circle.governanceId;
              return (
                <section key={groupId} id={`circle-${groupId}`}>
                  {!single && (
                    <div className="mb-3 grid grid-cols-[1fr_auto] items-baseline gap-x-3 gap-y-1">
                      <Eyebrow
                        as="h2"
                        tone="plain"
                        className="flex items-center gap-2"
                      >
                        <span
                          className="size-2.5 rounded-full"
                          style={{ background: circle.hue }}
                        />
                        {circle.circleName || "Circle"}
                      </Eyebrow>
                      {circle.parentName && (
                        <p className="col-span-2 font-bold text-muted-foreground normal-case">
                          in {circle.parentName}
                        </p>
                      )}
                      <Text
                        size="caption"
                        tone="muted"
                        className="col-start-2 row-start-1"
                      >
                        {group.length} {group.length === 1 ? "role" : "roles"}
                      </Text>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {group.map((role) => (
                      <Card
                        asChild
                        tone="subtle"
                        key={role.governanceId}
                        className="relative gap-2.5 p-5.5 pb-4.5 hover:shadow-sm has-[a:focus-visible]:outline has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-emphasis"
                      >
                        <article>
                          <span
                            className="absolute inset-y-4.5 left-0 w-1"
                            style={{ background: role.hue }}
                            aria-hidden="true"
                          />
                          <Eyebrow
                            tone="muted"
                            className="flex items-center gap-2"
                          >
                            <span
                              className="size-2.5 rounded-full"
                              style={{ background: role.hue }}
                            />
                            Role · {role.circleName || "Circle"}
                          </Eyebrow>
                          <Heading as="h3" size="md">
                            <Link
                              href={`/atlas#governance/circles/${role.governanceId}`}
                              className="text-foreground no-underline after:absolute after:inset-0"
                            >
                              {role.name}
                            </Link>
                          </Heading>
                          <Text size="sm">
                            {role.purpose || "Purpose not documented."}
                          </Text>
                          <Text
                            as="div"
                            size="caption"
                            tone="muted"
                            className="relative z-1 mt-1 flex w-full flex-col gap-2 border-t border-border pt-3 max-sm:justify-between sm:flex-row sm:items-center"
                          >
                            <Duties accountabilities={role.accountabilities} />
                            <p className="flex w-full items-center justify-between gap-3 font-bold sm:w-auto">
                              <Link
                                href={`/atlas#governance/circles/${role.governanceId}`}
                                aria-label={`Show ${role.name} on the map`}
                                className="inline-flex min-h-11 items-center text-foreground underline underline-offset-2"
                              >
                                Show on map
                              </Link>
                            </p>
                          </Text>
                        </article>
                      </Card>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </Container>
  );
}
