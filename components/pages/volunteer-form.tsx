"use client";

import { useActionState, useId } from "react";
import { submitVolunteer } from "@/app/no-tech-kings/volunteer/actions";
import {
  volunteerFallbackLink,
  GENERAL_HELP_LABEL,
  ROLE_HELP_LEAD,
  ROLE_HELP_URL,
  ROLE_LINK_TEXT,
  joinOptions,
  volunteerCopy,
  type RoleChoice,
} from "@/lib/no-tech-kings/volunteer";
import { Alert } from "@/components/ui/alert";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heading } from "@/components/shared/heading";
import { Eyebrow, Text } from "@/components/shared/text";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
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
        <Eyebrow as="h3" tone="muted" className="mt-4 mb-1">
          {title}
        </Eyebrow>
      ) : null}
      <ul className="list-none divide-y divide-border">
        {choices.map((choice) => (
          <li key={choice.id}>
            <Field orientation="horizontal">
              <Checkbox
                id={`role-${choice.id}`}
                name="role"
                value={choice.id}
                defaultChecked={selected.has(choice.id)}
              />
              <FieldLabel htmlFor={`role-${choice.id}`}>
                {choice.label}
              </FieldLabel>
            </Field>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VolunteerForm({
  choices,
  selected,
}: {
  choices: RoleChoice[];
  selected: readonly string[];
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
          <Text size="sm" className="mt-3" data-dry-run>
            Preview only: this was not saved. Role interest:{" "}
            {roles.length
              ? roles.map((id) => id ?? GENERAL_HELP_LABEL).join(", ")
              : "none"}
          </Text>
        )}
      </Card>
    );
  }

  return (
    <Card asChild className="block px-4 sm:px-6">
      <form action={action} data-volunteer-form aria-busy={pending}>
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
        <Text size="base" className="mt-2">
          {volunteerCopy.description}
        </Text>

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
          <Field key={name} className="mt-4">
            <FieldLabel htmlFor={name}>
              {label} <span className="text-emphasis">*</span>
            </FieldLabel>
            <Input
              id={name}
              name={name}
              type={type}
              required
              maxLength={maxLength}
              autoComplete={autoComplete}
              inputMode={type === "tel" ? "tel" : undefined}
              aria-describedby={help ? `${name}-help` : undefined}
            />
            {help ? (
              <FieldDescription id={`${name}-help`}>{help}</FieldDescription>
            ) : null}
          </Field>
        ))}

        <FieldSet className="mt-5 gap-1">
          <FieldLegend variant="label">
            {volunteerCopy.join} <span className="text-emphasis">*</span>
          </FieldLegend>
          <FieldDescription>{volunteerCopy.joinHelp}</FieldDescription>
          {joinOptions.map((option) => (
            <Field key={option} orientation="horizontal">
              <Checkbox id={`join-${option}`} name="join" value={option} />
              <FieldLabel htmlFor={`join-${option}`}>{option}</FieldLabel>
            </Field>
          ))}
          <Field>
            <FieldLabel htmlFor="joinOther">
              If you chose Other, tell us how
            </FieldLabel>
            <Input id="joinOther" name="joinOther" maxLength={160} />
          </Field>
        </FieldSet>

        <FieldSet className="mt-5 gap-1">
          <FieldLegend variant="label">
            {volunteerCopy.role}{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </FieldLegend>
          <FieldDescription>
            {ROLE_HELP_LEAD}
            <a href={ROLE_HELP_URL} className="underline">
              {ROLE_LINK_TEXT}
            </a>
            .
          </FieldDescription>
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
        </FieldSet>

        <Field className="mt-4">
          <FieldLabel htmlFor={elseId}>{volunteerCopy.else}</FieldLabel>
          <Textarea
            id={elseId}
            name="anything"
            rows={4}
            maxLength={2000}
            aria-describedby={`${elseId}-help`}
          />
          <FieldDescription id={`${elseId}-help`}></FieldDescription>
        </Field>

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
