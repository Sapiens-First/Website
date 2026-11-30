"use client";

import { useActionState, useId } from "react";
import { submitVolunteer } from "@/app/(public)/no-tech-kings/volunteer/actions";
import {
  catchVolunteerSubmit,
  volunteerFallbackLink,
} from "@/lib/no-tech-kings/volunteer-fallback";
import {
  GENERAL_HELP_LABEL,
  ROLE_HELP_LEAD,
  ROLE_HELP_URL,
  ROLE_LINK_TEXT,
  joinOptions,
  volunteerCopy,
  type RoleChoice,
} from "@/lib/no-tech-kings/volunteer";

const inputClass =
  "mt-1 h-12 w-full rounded-md border-2 border-ink bg-white px-3 text-base text-ink";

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
        <h3 className="mt-4 mb-1 text-sm font-bold tracking-wide text-ink/70 uppercase">
          {title}
        </h3>
      ) : null}
      <ul className="m-0 list-none divide-y divide-ink/10 p-0">
        {choices.map((choice) => (
          <li key={choice.id}>
            <label className="flex min-h-11 items-center gap-3 py-1.5 text-base leading-snug">
              <input
                type="checkbox"
                name="role"
                value={choice.id}
                defaultChecked={selected.has(choice.id)}
                className="h-5 w-5 shrink-0"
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
  const [state, action, pending] = useActionState(
    async (previous: typeof empty, formData: FormData): Promise<typeof empty> =>
      catchVolunteerSubmit(async () => {
        const result = await submitVolunteer(previous, formData);
        return {
          message: result.message,
          saved: result.saved ?? false,
          stored: result.stored ?? false,
          roleIds: result.roleIds ?? [],
          fallback: result.fallback ?? false,
        };
      }),
    empty,
  );
  const elseId = useId();
  const picked = new Set(selected);

  if (state.saved) {
    const roles = state.roleIds ?? [];
    return (
      <div
        className="rounded-xl bg-white p-4 text-ink sm:p-6"
        data-volunteer-form
      >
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
      </div>
    );
  }

  return (
    <form
      action={action}
      data-volunteer-form
      aria-busy={pending}
      className="rounded-xl bg-white p-4 text-base text-ink sm:p-6"
    >
      <input type="hidden" name="opened" value={opened} />
      <input
        type="text"
        name="company"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        defaultValue=""
        className="absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
      />
      <h1 className="text-[1.75rem] leading-tight font-bold text-balance">
        {volunteerCopy.title}
      </h1>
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
          <label htmlFor={name} className="font-bold">
            {label} <span className="text-coral-dark">*</span>
          </label>
          <input
            id={name}
            name={name}
            type={type}
            required
            maxLength={maxLength}
            autoComplete={autoComplete}
            inputMode={type === "tel" ? "tel" : undefined}
            aria-describedby={help ? `${name}-help` : undefined}
            className={inputClass}
          />
          {help ? (
            <p id={`${name}-help`} className="mt-1 text-sm text-ink/70">
              {help}
            </p>
          ) : null}
        </div>
      ))}

      <fieldset className="mt-4">
        <legend className="font-bold">
          {volunteerCopy.join} <span className="text-coral-dark">*</span>
        </legend>
        <p className="mt-1 text-sm text-ink/70">{volunteerCopy.joinHelp}</p>
        <ul className="m-0 mt-1 list-none p-0">
          {joinOptions.map((option) => (
            <li key={option}>
              <label className="flex min-h-11 items-center gap-3 text-base">
                <input
                  type="checkbox"
                  name="join"
                  value={option}
                  className="h-5 w-5 shrink-0"
                />
                <span>{option}</span>
              </label>
            </li>
          ))}
        </ul>
        <label htmlFor="joinOther" className="mt-1 block text-sm font-bold">
          If you chose Other, tell us how
        </label>
        <input
          id="joinOther"
          name="joinOther"
          maxLength={160}
          className={inputClass}
        />
      </fieldset>

      <fieldset className="mt-5">
        <legend className="font-bold">
          {volunteerCopy.role}{" "}
          <span className="font-normal text-ink/70">(optional)</span>
        </legend>
        <p className="mt-1 text-sm leading-snug text-ink/80">
          {ROLE_HELP_LEAD}
          <a href={ROLE_HELP_URL} className="underline">
            {ROLE_LINK_TEXT}
          </a>
          .
        </p>
        <details
          className="mt-2"
          data-role-list
          open={picked.size > 0 ? true : undefined}
        >
          <summary className="flex min-h-11 cursor-pointer items-center font-bold [&::-webkit-details-marker]:hidden">
            {picked.size > 0 ? `${picked.size} selected` : "Choose roles"}
          </summary>
          <ChoiceList
            title="Most needed now"
            choices={choices.filter((choice) => choice.group === "priority")}
            selected={picked}
          />
          <ChoiceList
            title="Also open"
            choices={choices.filter((choice) => choice.group === "open")}
            selected={picked}
          />
          <ChoiceList
            choices={choices.filter((choice) => choice.group === "general")}
            selected={picked}
          />
        </details>
      </fieldset>

      <div className="mt-4">
        <label htmlFor={elseId} className="font-bold">
          {volunteerCopy.else}
        </label>
        <textarea
          id={elseId}
          name="anything"
          rows={4}
          maxLength={2000}
          aria-describedby={`${elseId}-help`}
          className="mt-1 w-full rounded-md border-2 border-ink bg-white px-3 py-2 text-base text-ink"
        />
        <p id={`${elseId}-help`} className="mt-1 text-sm text-ink/70">
          {volunteerCopy.elseHelp}
        </p>
      </div>

      {state.message ? (
        <p role="alert" className="mt-3 text-sm font-bold">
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
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-4 inline-flex min-h-11 items-center rounded-full bg-brand-yellow px-5 text-[15px] font-bold text-ink disabled:opacity-70"
      >
        {pending ? "Sending…" : "Submit"}
      </button>
    </form>
  );
}
