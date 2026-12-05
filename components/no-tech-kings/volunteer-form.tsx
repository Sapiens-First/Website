"use client";

import { useActionState, useId } from "react";
import { submitVolunteer } from "@/app/(public)/no-tech-kings/volunteer/actions";
import { volunteerFallbackLink } from "@/lib/no-tech-kings/volunteer-fallback";
import { Alert } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/ui/heading";
import { Eyebrow } from "@/components/ui/text";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  GENERAL_HELP_LABEL,
  ROLE_HELP_LEAD,
  ROLE_HELP_URL,
  ROLE_LINK_TEXT,
  joinOptions,
  volunteerCopy,
  type RoleChoice,
} from "@/lib/no-tech-kings/volunteer";

const empty = {
  message: "",
  saved: false,
  stored: false,
  roleIds: [] as (string | null)[],
  fallback: false,
};

function ChoiceList({
  title,
  choices,
  selected,
}: {
  title?: string;
  choices: RoleChoice[];
  selected: ReadonlySet<string>;
}) {
  if (!choices.length) return null;
  return (
    <div>
      {title ? (
        <Eyebrow as="h3" className="mt-4 mb-1 text-muted-foreground">
          {title}
        </Eyebrow>
      ) : null}
      <ul className="m-0 list-none divide-y divide-border p-0">
        {choices.map((choice) => (
          <li key={choice.id}>
            <label className="flex min-h-11 items-center gap-3 py-1.5 text-base leading-snug">
              <Checkbox
                name="role"
                value={choice.id}
                defaultChecked={selected.has(choice.id)}
              />
              <span>{choice.label}</span>
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VolunteerForm({
  choices,
  selected,
  opened,
}: {
  choices: RoleChoice[];
  selected: readonly string[];
  opened: string;
}) {
  const [state, action, pending] = useActionState(submitVolunteer, empty);
  const elseId = useId();
  const picked = new Set(selected);

  if (state.saved) {
    const roles = state.roleIds ?? [];
    return (
      <Card className="px-4 sm:px-6" data-volunteer-form>
        <p role="status" className="text-lg font-bold">
          {volunteerCopy.thanks}
        </p>
        {state.stored ? null : (
          <p className="mt-3 text-sm leading-snug" data-dry-run>
            Preview only: this was not saved. Role interest:{" "}
            {roles.length
              ? roles.map((id) => id ?? GENERAL_HELP_LABEL).join(", ")
              : "none"}
          </p>
        )}
      </Card>
    );
  }

  return (
    <Card asChild className="block px-4 sm:px-6">
      <form action={action} data-volunteer-form aria-busy={pending}>
        <input type="hidden" name="opened" value={opened} />
        <input
          type="text"
          name="company"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          defaultValue=""
          className="sr-only"
        />
        <Heading as="h1" size="md">
          {volunteerCopy.title}
        </Heading>
        <p className="mt-2 leading-snug">{volunteerCopy.description}</p>

        {(
          [
            ["name", volunteerCopy.name, "text", "name", 120, ""],
            [
              "phone",
              volunteerCopy.phone,
              "tel",
              "tel",
              40,
              volunteerCopy.phoneHelp,
            ],
            ["email", volunteerCopy.email, "email", "email", 254, ""],
          ] as const
        ).map(([name, label, type, autoComplete, maxLength, help]) => (
          <div key={name} className="mt-4">
            <Label htmlFor={name}>
              {label} <span className="text-coral-dark">*</span>
            </Label>
            <Input
              id={name}
              name={name}
              type={type}
              required
              maxLength={maxLength}
              autoComplete={autoComplete}
              inputMode={type === "tel" ? "tel" : undefined}
              aria-describedby={help ? `${name}-help` : undefined}
              className="mt-1"
            />
            {help ? (
              <p
                id={`${name}-help`}
                className="mt-1 text-sm text-muted-foreground"
              >
                {help}
              </p>
            ) : null}
          </div>
        ))}

        <fieldset className="mt-4">
          <legend className="font-bold">
            {volunteerCopy.join} <span className="text-coral-dark">*</span>
          </legend>
          <p className="mt-1 text-sm text-muted-foreground">
            {volunteerCopy.joinHelp}
          </p>
          <ul className="m-0 mt-1 list-none p-0">
            {joinOptions.map((option) => (
              <li key={option}>
                <label className="flex min-h-11 items-center gap-3 text-base">
                  <Checkbox name="join" value={option} />
                  <span>{option}</span>
                </label>
              </li>
            ))}
          </ul>
          <Label htmlFor="joinOther" className="mt-1 block text-sm">
            If you chose Other, tell us how
          </Label>
          <Input
            id="joinOther"
            name="joinOther"
            maxLength={160}
            className="mt-1"
          />
        </fieldset>

        <fieldset className="mt-5">
          <legend className="font-bold">
            {volunteerCopy.role}{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </legend>
          <p className="mt-1 text-sm leading-snug text-muted-foreground">
            {ROLE_HELP_LEAD}
            <a href={ROLE_HELP_URL} className="underline">
              {ROLE_LINK_TEXT}
            </a>
            .
          </p>
          <Accordion
            type="single"
            collapsible
            className="mt-2"
            data-role-list
            defaultValue={picked.size > 0 ? "roles" : undefined}
          >
            <AccordionItem value="roles">
              <AccordionTrigger className="min-h-11 font-bold">
                {picked.size > 0 ? `${picked.size} selected` : "Choose roles"}
              </AccordionTrigger>
              <AccordionContent>
                <ChoiceList
                  title="Most needed now"
                  choices={choices.filter(
                    (choice) => choice.group === "priority",
                  )}
                  selected={picked}
                />
                <ChoiceList
                  title="Also open"
                  choices={choices.filter((choice) => choice.group === "open")}
                  selected={picked}
                />
                <ChoiceList
                  choices={choices.filter(
                    (choice) => choice.group === "general",
                  )}
                  selected={picked}
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </fieldset>

        <div className="mt-4">
          <Label htmlFor={elseId}>{volunteerCopy.else}</Label>
          <Textarea
            id={elseId}
            name="anything"
            rows={4}
            maxLength={2000}
            aria-describedby={`${elseId}-help`}
            className="mt-1"
          />
          <p
            id={`${elseId}-help`}
            className="mt-1 text-sm text-muted-foreground"
          >
            {volunteerCopy.elseHelp}
          </p>
        </div>

        {state.message ? (
          <Alert variant="destructive" className="mt-3 font-bold">
            {state.message}{" "}
            {state.fallback ? (
              <a
                href={volunteerFallbackLink.href}
                className="underline"
                data-volunteer-fallback
              >
                {volunteerFallbackLink.label}
              </a>
            ) : null}
          </Alert>
        ) : null}
        <Button
          type="submit"
          variant="primary"
          disabled={pending}
          className="mt-4"
        >
          {pending ? "Sending…" : "Submit"}
        </Button>
      </form>
    </Card>
  );
}
