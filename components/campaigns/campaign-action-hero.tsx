import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { campaigns, type CampaignId } from "@/lib/campaigns";
import CampaignSignatureForm from "./campaign-signature-form";

export default function CampaignActionHero({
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
    <Section spacing="none" className="py-5 sm:py-10">
      <Container className="grid items-start gap-7 px-5 sm:gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
        <div className="lg:pt-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 lg:block">
            <Button asChild variant="link" className="lg:mb-5">
              <Link href="/campaigns">← All campaigns</Link>
            </Button>
            <div>
              <Badge tone="coral">{title}</Badge>
            </div>
          </div>
          <Heading
            as="h1"
            size="sm"
            className="max-w-xl text-4xl leading-[0.98] sm:text-6xl xl:text-7xl"
          >
            {headline}
          </Heading>
          <p className="mt-4 max-w-lg text-base leading-relaxed sm:text-lg">
            {description}
          </p>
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
          <p className="mt-6 hidden max-w-sm border-t-2 border-ink pt-4 text-sm leading-relaxed lg:block">
            Your voice belongs in the debate. Add your support for the call, or
            read the full letter below.
          </p>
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
