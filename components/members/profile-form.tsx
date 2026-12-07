"use client";

import {
  useActionState,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type ComponentProps,
} from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { saveProfile } from "@/app/(site)/onboarding/actions";
import {
  profileFields,
  requiredProfileFields,
  type ProfileField,
  type ProfileFormState,
  type ProfileValues,
} from "@/lib/members/profile";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/shared/text";

export function ProfileForm({
  initialValues,
  countries,
  submitLabel = "Save and continue",
  next = "/dashboard",
  action = saveProfile,
  children,
}: {
  initialValues: ProfileValues;
  countries: { code: string; name: string }[];
  submitLabel?: string;
  next?: string;
  action?: (
    previous: ProfileFormState,
    form: FormData,
  ) => Promise<ProfileFormState>;
  children?: ReactNode;
}) {
  const formId = useId();
  const initialState: ProfileFormState = {
    values: initialValues,
    errors: {},
    message: "",
  };
  const [state, formAction, pending] = useActionState(action, initialState);
  const [country, setCountry] = useState(initialValues.country_code || "");
  const summary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (state.message) summary.current?.focus();
  }, [state]);
  return (
    <>
      <form
        id={formId}
        action={formAction}
        aria-busy={pending}
        className="mt-8"
      >
        <input type="hidden" name="next" value={next} />
        {state.message && (
          <Alert
            ref={summary}
            tabIndex={-1}
            variant="destructive"
            className="mt-5"
          >
            {state.message}
          </Alert>
        )}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {(Object.keys(profileFields) as ProfileField[]).map((field) => {
            const definition = profileFields[field];
            const error = state.errors[field];
            const required = requiredProfileFields.includes(field);
            const help = field === "phone" ? "phone-help" : undefined;
            const props = {
              id: field,
              name: field,
              autoComplete: definition.autoComplete,
              required,
              "aria-invalid": error ? (true as const) : undefined,
              "aria-describedby":
                [error && `${field}-error`, help].filter(Boolean).join(" ") ||
                undefined,
            };
            return (
              <div
                key={field}
                className={field === "address" ? "sm:col-span-2" : undefined}
              >
                <Label htmlFor={field}>
                  {definition.label}
                  {!required && (
                    <Text
                      as="span"
                      size="sm"
                      tone="muted"
                      className="ml-2 font-normal"
                    >
                      (optional)
                    </Text>
                  )}
                </Label>
                {field === "country_code" ? (
                  <Select
                    name={props.name}
                    autoComplete={props.autoComplete}
                    required={required}
                    value={country}
                    onValueChange={setCountry}
                  >
                    <SelectTrigger
                      id={props.id}
                      aria-invalid={props["aria-invalid"]}
                      aria-describedby={props["aria-describedby"]}
                      className="mt-2 w-full"
                    >
                      <SelectValue placeholder="Choose your country" />
                    </SelectTrigger>
                    <SelectContent>
                      {countries.map(({ code, name }) => (
                        <SelectItem value={code} key={code}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    {...props}
                    className="mt-2"
                    defaultValue={state.values[field]}
                    type={field === "phone" ? "tel" : "text"}
                    maxLength={definition.limit}
                  />
                )}
                {field === "phone" && (
                  <p
                    id="phone-help"
                    className="mt-2 text-sm text-muted-foreground"
                  >
                    Include country code. Example: +1 555 123 4567.
                  </p>
                )}
                {error && (
                  <p
                    id={`${field}-error`}
                    className="mt-2 text-sm font-bold text-destructive"
                  >
                    {error}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </form>
      <div className="mt-8 flex flex-wrap items-center gap-5">
        <Button
          form={formId}
          type="submit"
          variant="primary"
          disabled={pending}
        >
          {pending ? "Saving…" : submitLabel}
        </Button>
        {children}
      </div>
    </>
  );
}

export function OnboardingView({
  signOut,
  ...form
}: {
  signOut: ReactNode;
} & Omit<ComponentProps<typeof ProfileForm>, "children">) {
  return (
    <main className="py-12 sm:py-20">
      <Container width="narrow">
        <Badge tone="inverse" className="mb-5">
          About you
        </Badge>
        <Heading as="h1" size="xl">
          Let’s get to know you.
        </Heading>
        <Text className="mt-6">
          Knowing where you live helps us connect you with members nearby. Your
          details stay private.{" "}
          <Link href="/privacy" className="underline underline-offset-4">
            How we use them
          </Link>
          .
        </Text>
        <ProfileForm {...form} submitLabel="Continue →">
          {signOut}
        </ProfileForm>
      </Container>
    </main>
  );
}
