"use client";

import { Card } from "@/components/ui/card";
import { Heading } from "@/components/shared/heading";
import { type ComponentProps, useActionState } from "react";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { acceptAgreement } from "@/app/(site)/agreement/actions";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import {
  AGREEMENT_VERSION,
  commitments,
  RED_LINES_URL,
  REPORT_EMAIL,
  VALUES_URL,
} from "@/lib/members/profile";
import { Text } from "@/components/shared/text";

export function AgreementView({
  next,
  action,
}: {
  next: string;
  action?: ComponentProps<typeof AgreementForm>["action"];
}) {
  return (
    <main className="py-12 sm:py-20">
      <Container width="content">
        <Badge tone="inverse" className="mb-5">
          Member agreement
        </Badge>
        <Heading as="h1" size="xl">
          Our shared{" "}
          <span className="ink-underline ink-underline-yellow">
            commitments.
          </span>
        </Heading>
        <Text className="mt-6 max-w-2xl">
          Sapiens First is a peaceful, people-first movement. These commitments
          come from our core values, and every member makes them.
        </Text>
        <AgreementForm next={next} action={action} />
      </Container>
    </main>
  );
}

type Action = (
  previous: { error: string | null },
  form: FormData,
) => Promise<{ error: string | null }>;

function AgreementForm({
  next,
  action = acceptAgreement,
}: {
  next: string;
  action?: Action;
}) {
  const [state, formAction, pending] = useActionState(action, { error: null });
  return (
    <form action={formAction} className="mt-10">
      <input type="hidden" name="next" value={next} />
      <input type="hidden" name="version" value={AGREEMENT_VERSION} />
      <Heading size="sm">As a member of Sapiens First, I agree to:</Heading>
      <ol className="mt-5 grid gap-3 sm:grid-cols-2">
        {commitments.map(({ title, body }, index) => (
          <Card asChild size="sm" key={title} className="flex-row sm:p-5">
            <li>
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center border-2 border-border-strong bg-primary font-display text-lg font-extrabold"
              >
                {index + 1}
              </span>
              <div>
                <Heading as="strong" size="sm" className="block">
                  {title}
                </Heading>
                <Text size="base" className="mt-1">
                  {body}
                </Text>
              </div>
            </li>
          </Card>
        ))}
      </ol>
      <aside className="mt-5 border-l-4 border-border-strong bg-muted p-4 text-sm leading-relaxed sm:p-5">
        I understand that if I cross these lines I may be asked to leave an
        event, step down from a role, or stop acting in Sapiens First’s name.
        Concerns can be reported to{" "}
        <a href={`mailto:${REPORT_EMAIL}`} className="font-bold underline">
          {REPORT_EMAIL}
        </a>
        .
      </aside>
      <Text size="sm" className="mt-4">
        Read more in our handbook:{" "}
        <a
          href={VALUES_URL}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          core values
        </a>{" "}
        and{" "}
        <a
          href={RED_LINES_URL}
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-4"
        >
          red lines
        </a>
        .
      </Text>
      <FieldLabel className="mt-8 flex cursor-pointer items-start gap-4 border-2 border-border-strong bg-card p-4 text-base has-checked:bg-yellow sm:p-5">
        <Checkbox
          name="agree"
          value="yes"
          required
          disabled={pending}
          aria-describedby={state.error ? "agreement-error" : undefined}
          className="mt-0.5 size-6"
        />
        I agree to the Sapiens First member agreement.
      </FieldLabel>
      {state.error && (
        <Alert
          id="agreement-error"
          variant="destructive"
          className="mt-3 font-bold"
        >
          {state.error}
        </Alert>
      )}
      <Button
        type="submit"
        variant="primary"
        disabled={pending}
        className="mt-6 min-h-14 px-8 text-base"
      >
        {pending ? "Saving…" : "Agree and continue →"}
      </Button>
    </form>
  );
}
