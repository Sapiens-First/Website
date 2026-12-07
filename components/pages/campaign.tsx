"use client";

import { Card } from "@/components/ui/card";
import Link from "next/link";
import { Fragment, useState, useActionState } from "react";
import { Text } from "@/components/shared/text";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import { Container } from "@/components/shared/container";
import { Badge } from "@/components/ui/badge";
import { campaigns, type CampaignId } from "@/lib/campaigns";
import { saveCampaignSignature } from "@/app/(site)/campaigns/actions";
import { Alert } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

type Campaign = {
  id: string;
  title: string;
  objective: string;
  summary: string;
  metrics: readonly string[];
};

const tabColors = [
  "col-start-1 border-t-primary",
  "col-start-2 border-t-purple",
  "col-start-3 border-t-blue",
  "col-start-4 border-t-yellow",
];

export function CampaignAccordion({ campaigns }: { campaigns: Campaign[] }) {
  const [panelId, setPanelId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const activeId = open ? panelId : null;
  const panel = campaigns.find((campaign) => campaign.id === panelId);
  const panelPosition = panelId ?? campaigns.at(-1)?.id;

  function select(id: string) {
    setOpen(activeId !== id);
    setPanelId(id);
  }

  return (
    <div className="mx-auto mt-7 grid max-w-none grid-cols-4 gap-x-2.5 gap-y-0 max-lg:flex max-lg:flex-col max-lg:gap-2.5 max-md:max-w-full">
      {campaigns.map((campaign, index) => (
        <Fragment key={campaign.id}>
          <Card
            asChild
            className={cn(
              "group row-start-1 w-full cursor-pointer flex-row items-center justify-center gap-3.5 border-t-8 px-6 py-5 text-left transition-colors duration-200 hover:bg-background focus-visible:-outline-offset-2 focus-visible:outline-primary/40 max-md:px-5",
              tabColors[index],
              index > 0 && (index === 1 ? "delay-150" : "delay-300"),
              activeId === campaign.id &&
                "border-b-card hover:bg-card max-lg:border-b-border-strong",
            )}
          >
            <button
              type="button"
              aria-expanded={activeId === campaign.id}
              aria-controls="campaign-shared-panel"
              onClick={() => select(campaign.id)}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="mb-2 font-display text-3xl leading-none font-extrabold tracking-normal uppercase xl:text-4xl">
                  {campaign.title}
                </span>
                <span className="text-lg font-medium">
                  {campaign.objective}
                </span>
              </span>
              <ChevronDownIcon
                aria-hidden="true"
                className="size-5 shrink-0 transition-transform duration-300 group-aria-expanded:rotate-180"
              />
            </button>
          </Card>
          {panelPosition === campaign.id && (
            <div
              className={cn(
                "col-span-full row-start-2 grid border-2 border-t-0 border-border-strong bg-card transition-[grid-template-rows,opacity] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] max-lg:border-t-2",
                activeId
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
              id="campaign-shared-panel"
            >
              <div className="min-h-0 overflow-hidden">
                {panel && (
                  <div
                    className="px-7 py-6 transition-opacity duration-150 max-md:p-5 starting:opacity-0"
                    key={panel.id}
                  >
                    <Text className="mx-0 mt-0 mb-4">{panel.summary}</Text>
                    <span className="mb-2 block font-body text-sm tracking-widest text-emphasis uppercase">
                      Metrics
                    </span>
                    <ul className="flex list-none flex-col gap-1.5">
                      {panel.metrics.map((metric) => (
                        <li
                          className="relative pl-4 text-lg leading-normal font-medium text-foreground before:absolute before:left-0 before:text-primary before:opacity-60 before:content-['–']"
                          key={metric}
                        >
                          {metric}
                        </li>
                      ))}
                    </ul>
                    <Button asChild variant="link" className="mt-5">
                      <Link href={`/campaigns/${panel.id}`}>
                        Explore the campaign →
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </Fragment>
      ))}
    </div>
  );
}

export function CampaignActionHero({
  campaignId,
  headline,
  description,
}: {
  campaignId: CampaignId;
  headline: string;
  description: string;
}) {
  const { title, demand } = campaigns[campaignId];
  return (
    <Section tone="clear" spacing="none" className="py-5 sm:py-10">
      <Container layout="split">
        <div className="lg:pt-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:block">
            <Button asChild variant="link" className="lg:mb-5">
              <Link href="/campaigns">← All campaigns</Link>
            </Button>
            <div>
              <Badge tone="accent">{title}</Badge>
            </div>
          </div>
          <Heading
            as="h1"

            className="max-w-xl leading-none xl:text-7xl"
          >
            {headline}
          </Heading>
          <Text size="base" className="mt-4 max-w-lg sm:text-lg">
            {description}
          </Text>
          <div className="mt-4 flex flex-wrap items-center gap-3 sm:gap-5">
            <Button asChild variant="primary" className="text-xs sm:text-sm">
              <Link href="#sign">Sign the letter ↓</Link>
            </Button>
            <Button
              asChild
              variant="link"
              className="text-xs tracking-normal normal-case sm:text-sm"
            >
              <Link href="#the-call">Read the letter ↓</Link>
            </Button>
          </div>
          <Text
            size="sm"
            className="mt-6 hidden max-w-sm border-t-2 border-border-strong pt-4 lg:block"
          >
            Your voice belongs in the debate. Add your support for the call, or
            read the full letter below.
          </Text>
        </div>
        <CampaignSignatureForm
          campaignId={campaignId}
          title={title}
          demand={demand}
        />
      </Container>
    </Section>
  );
}

function CampaignSignatureForm({
  campaignId,
  title,
  demand,
}: {
  campaignId: CampaignId;
  title: string;
  demand: string;
}) {
  const [state, action, sending] = useActionState(saveCampaignSignature, {
    message: "",
  });
  const signature = state.signed;
  return (
    <div
      id="sign"
      className="border-2 border-border-strong bg-card p-5 shadow-hard-lg sm:p-7"
    >
      <Heading size="md" className="mb-3">
        {signature ? "You’ve signed this campaign ✓" : "Sign the open letter."}
      </Heading>
      <p className="mb-5 leading-relaxed">{demand}</p>
      {signature ? (
        <div role="status">
          <Heading as="h3" size="title">
            Your support is recorded.
          </Heading>
          <Text size="sm" className="mt-3">
            For contact preferences or deletion requests, email{" "}
            <a className="underline" href="mailto:ops@sapiensfirst.org">
              ops@sapiensfirst.org
            </a>
            .
          </Text>
        </div>
      ) : (
        <form action={action} aria-busy={sending}>
          <input type="hidden" name="campaignId" value={campaignId} />
          <div className="mb-4 grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor={`${campaignId}-email`}>
                Email address *
              </FieldLabel>
              <Input
                id={`${campaignId}-email`}
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
              />
            </Field>
            {(
              [
                ["name", "Name", 120, "name"],
                ["zip", "ZIP / postal code", 20, "postal-code"],
                ["phone", "Phone", 30, "tel"],
              ] as const
            ).map(([field, label, maxLength, autoComplete]) => (
              <Field key={field}>
                <FieldLabel htmlFor={`${campaignId}-${field}`}>
                  {label}
                </FieldLabel>
                <Input
                  id={`${campaignId}-${field}`}
                  name={field}
                  type={field === "phone" ? "tel" : "text"}
                  maxLength={maxLength}
                  autoComplete={autoComplete}
                />
              </Field>
            ))}
          </div>
          <Field orientation="horizontal" className="items-start">
            <Checkbox
              id={`${campaignId}-agreed`}
              name="agreed"
              required
              className="mt-0.5"
            />
            <FieldLabel
              htmlFor={`${campaignId}-agreed`}
              className="text-sm font-normal"
            >
              I support the {title} call above and agree to have my signature
              recorded by Sapiens First. *
            </FieldLabel>
          </Field>
          <Field orientation="horizontal" className="mt-3 items-start">
            <Checkbox
              id={`${campaignId}-updates`}
              name="updates"
              className="mt-0.5"
            />
            <FieldLabel
              htmlFor={`${campaignId}-updates`}
              className="text-sm font-normal"
            >
              Email me updates and ways to take action for this campaign.
              (Optional)
            </FieldLabel>
          </Field>
          <Button
            className="mt-4 min-h-12 w-full"
            variant="primary"
            type="submit"
            disabled={sending}
          >
            {sending ? "Recording your signature…" : "Add my signature →"}
          </Button>
          <Text size="sm" className="mt-4">
            Your signature and contact details are private supporter records. We
            won’t publish your name or send your details to officials through
            this form.{" "}
            <Link className="underline" href="/privacy">
              How we use your information
            </Link>
            .
          </Text>
          {state.message && (
            <Alert variant="destructive" className="mt-4 font-bold">
              {state.message}
            </Alert>
          )}
        </form>
      )}
    </div>
  );
}
