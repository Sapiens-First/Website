"use client";

import { Eyebrow, Text } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import type { MyRole } from "@/lib/atlas/me";
import { Container } from "@/components/shared/container";

function Duties({
  id,
  accountabilities,
}: {
  id: string;
  accountabilities: string;
}) {
  const [open, setOpen] = useState(false);
  const entries = accountabilities
    .split(/\n|;\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
  const listId = `duties-${id}`;
  return (
    <div>
      <Button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        variant="link"
        size="sm"
        className="gap-1.5 text-foreground no-underline"
        onClick={() => setOpen((value) => !value)}
      >
        <span
          className={open ? "inline-block rotate-90" : "inline-block"}
          aria-hidden="true"
        >
          ›
        </span>
        {entries.length}{" "}
        {entries.length === 1 ? "accountability" : "accountabilities"}
      </Button>
      <ul id={listId} hidden={!open} className="list-none">
        {entries.map((entry) => (
          <li
            key={entry}
            className="relative mt-2 pl-4.5 text-sm leading-normal text-foreground before:absolute before:top-[0.7em] before:left-0.5 before:size-1.5 before:rounded-full before:bg-inverse/40"
          >
            {entry}
          </li>
        ))}
      </ul>
    </div>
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
          <Heading
            as="h1"

            className="font-normal normal-case"
          >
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
        <Section
          tone="clear"
          spacing="none"
          className="mx-auto mt-8 max-w-160 border border-b-0 border-border px-8 py-11 text-center"
        >
          <div
            className="mx-auto mb-5 grid size-24 place-items-center rounded-full"
            style={{
              background: "color-mix(in srgb, var(--color-pink) 15%, white)",
            }}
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
            <Link
              href="/circle"
              className="border-2 border-border-strong bg-inverse px-4 py-3 text-sm font-extrabold text-inverse-foreground uppercase no-underline"
            >
              Get involved
            </Link>
            <Link
              href="/atlas"
              className="border-2 border-border-strong bg-card px-4 py-3 text-sm font-extrabold text-foreground uppercase no-underline"
            >
              Explore the map
            </Link>
          </div>
          <Text size="caption" tone="muted" className="mt-4">
            Roles are matched to the email you signed in with.
          </Text>
        </Section>
      ) : (
        <>
          {!single && (
            <div className="flex min-h-15 flex-wrap items-center gap-2 border-y border-border py-3">
              <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                {ordered.map((group) => {
                  const circle = group[0];
                  return (
                    <a
                      key={circle.circleId || circle.governanceId}
                      href={`#circle-${circle.circleId || circle.governanceId}`}
                      className="inline-flex min-h-11 shrink-0 items-center gap-2 border border-border bg-card px-4 text-sm font-bold no-underline"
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
                      <Heading
                        size="sm"
                        className="m-0 flex items-center gap-2 text-xs font-bold tracking-widest"
                      >
                        <span
                          className="size-2.5 rounded-full"
                          style={{ background: circle.hue }}
                        />
                        {circle.circleName || "Circle"}
                      </Heading>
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
                      <article
                        key={role.governanceId}
                        className="relative flex flex-col gap-2.5 border border-border bg-card p-5.5 pb-4.5 before:absolute before:inset-y-4.5 before:left-0 before:w-1 hover:border-border hover:shadow-sm has-[a:focus-visible]:outline has-[a:focus-visible]:outline-3 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-emphasis"
                        style={{ ["--bar" as string]: role.hue }}
                      >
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
                        <Heading as="h3" size="md" className="tracking-normal">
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
                        <div className="relative z-1 mt-1 flex w-full flex-col gap-2 border-t border-border pt-3 text-xs text-muted-foreground max-sm:justify-between sm:flex-row sm:items-center">
                          <Duties
                            id={role.governanceId}
                            accountabilities={role.accountabilities}
                          />
                          <p className="flex w-full items-center justify-between gap-3 font-bold sm:w-auto">
                            <Link
                              href={`/atlas#governance/circles/${role.governanceId}`}
                              aria-label={`Show ${role.name} on the map`}
                              className="inline-flex min-h-11 items-center text-foreground underline underline-offset-2"
                            >
                              Show on map
                            </Link>
                          </p>
                        </div>
                      </article>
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
