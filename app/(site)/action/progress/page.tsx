import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchMutation, fetchQuery } from "convex/nextjs";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/shared/container";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
import { ProgressAdminForm } from "@/components/pages/progress-admin";
import { ProgressBoard } from "@/components/pages/progress-client";
import { api } from "@/convex/_generated/api";
import { emptySummary, progressPath } from "@/lib/action/progress";
import { anonymous, signedIn } from "@/lib/convex";
import { progressPublic } from "@/lib/flags";
import { pageMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = progressPublic
  ? pageMetadata({
      title: "Special session campaign progress",
      description:
        "See how confirmed calls are reaching California Assembly and Senate districts in the special session campaign.",
      path: progressPath,
    })
  : { robots: { index: false, follow: false } };

export default async function Page() {
  const session = await signedIn();
  const auth = session.token ? session : anonymous;
  let access: { allowed: boolean; admin: boolean; public: boolean } | null =
    null;
  let accessFailed = false;
  try {
    access = await fetchQuery(api.progress.access, {}, auth);
  } catch {
    accessFailed = true;
  }
  if (!progressPublic && accessFailed && !session.token) notFound();
  if (!progressPublic && !accessFailed && !access?.admin) notFound();
  if (progressPublic && access && !access.allowed) notFound();

  let summary = emptySummary();
  let unavailable = accessFailed;
  try {
    if (!accessFailed) {
      await fetchMutation(api.progress.prepare, {}, auth);
      summary = await fetchQuery(api.progress.summary, {}, auth);
    }
  } catch {
    unavailable = true;
  }

  return (
    <main>
      <Section spacing="compact">
        <Container>
          <Eyebrow className="mb-4">California special session</Eyebrow>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Heading as="h1" size="xl">
              Campaign progress
            </Heading>
            {progressPublic ? null : <Badge tone="inverse">Admin only</Badge>}
          </div>
          <Text size="lead" className="max-w-3xl">
            Confirmed calls are counted toward a goal that steps up as the
            campaign grows. Button taps stay separate. District maps use the
            2021 Assembly and Senate lines.
          </Text>
        </Container>
      </Section>
      <Section>
        <Container className="flex flex-col gap-10">
          {unavailable ? (
            <Text>
              Progress is not available right now. The maps and goal will load
              when the campaign data can be reached.
            </Text>
          ) : (
            <>
              <ProgressBoard summary={summary} admin={!!access?.admin} />
              {access?.admin ? (
                <ProgressAdminForm
                  startGoal={summary.goal.startGoal}
                  step={summary.goal.step}
                  published={summary.public}
                />
              ) : null}
            </>
          )}
        </Container>
      </Section>
    </main>
  );
}
