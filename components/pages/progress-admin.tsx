"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Heading } from "@/components/shared/heading";
import { Text } from "@/components/shared/text";
import {
  saveProgressGoal,
  saveProgressPublic,
  type GoalState,
} from "@/app/(site)/action/progress/actions";

export function ProgressAdminForm({
  startGoal,
  step,
  published,
}: {
  startGoal: number;
  step: number;
  published: boolean;
}) {
  const [goalState, goalAction, goalPending] = useActionState(
    saveProgressGoal,
    {
      message: "",
    } satisfies GoalState,
  );
  const [publicState, publicAction, publicPending] = useActionState(
    saveProgressPublic,
    { message: "" } satisfies GoalState,
  );

  return (
    <Card>
      <Heading as="h2" size="sm">
        Admin settings
      </Heading>
      <Text size="sm" tone="muted">
        These controls stay on this page after it is public. Only admins can
        change them.
      </Text>
      <form action={goalAction} className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel htmlFor="startGoal">Starting target</FieldLabel>
          <Input
            id="startGoal"
            name="startGoal"
            type="number"
            min={1}
            defaultValue={startGoal}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="step">Step size</FieldLabel>
          <Input
            id="step"
            name="step"
            type="number"
            min={1}
            defaultValue={step}
            required
          />
        </Field>
        <div className="md:col-span-2">
          <Button type="submit" disabled={goalPending}>
            Save goal
          </Button>
        </div>
        {goalState.message ? (
          <Text role="status" className="md:col-span-2">
            {goalState.message}
          </Text>
        ) : null}
      </form>
      <form action={publicAction} className="flex flex-col gap-3">
        <input
          type="hidden"
          name="public"
          value={published ? "false" : "true"}
        />
        <Text size="sm" tone="muted">
          Convex aggregate reads are {published ? "public" : "admin-only"}. Flip
          this first, then set progressPublic in lib/flags.ts to publish the
          page.
        </Text>
        <Button type="submit" variant="outline" disabled={publicPending}>
          {published ? "Make aggregates admin-only" : "Allow public aggregates"}
        </Button>
        {publicState.message ? (
          <Text role="status">{publicState.message}</Text>
        ) : null}
      </form>
    </Card>
  );
}
