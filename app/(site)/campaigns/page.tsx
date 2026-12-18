import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero, PageTitle } from "@/components/shared/split-section";
import { campaignsPublic, pageMetadata, policyPublished } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/shared/container";
import { Text } from "@/components/shared/text";
import { CampaignAccordion } from "@/components/pages/campaign";
import { campaigns } from "@/lib/campaigns";

export const metadata: Metadata = campaignsPublic
  ? pageMetadata({
      title: "Campaigns for AI Accountability",
      description:
        "Explore Sapiens First’s campaigns for AI accountability, civil liberties and shared prosperity, including a Citizens’ Dividend.",
      path: "/campaigns",
    })
  : { robots: { index: false, follow: false } };

export default function Page() {
  if (!campaignsPublic) notFound();
  return (
    <>
      <PageHero className="px-0 py-20 max-md:py-20 max-sm:pt-14 max-sm:pb-12">
        <Container>
          <Badge className="mb-6.5" tone="accent">
            Take action
          </Badge>
          <PageTitle className="m-0 max-w-xl leading-display">
            Our{" "}
            <span className="ink-underline ink-underline-blue">Campaigns.</span>
          </PageTitle>
        </Container>
      </PageHero>
      <main>
        <Section spacing="compact">
          <Container className="space-y-5">
            <Text className="max-w-4xl">
              Our long-term goal is to build movement power. Having intermediary
              objectives helps structure activities, allowing us to build
              leaders and expand movement participation.
            </Text>
            <Text className="max-w-4xl">
              These campaigns are drawn from our{" "}
              {policyPublished ? (
                <Button
                  asChild
                  variant="link"
                  className="text-[length:inherit] tracking-normal normal-case"
                >
                  <Link href="/policy">policies.</Link>
                </Button>
              ) : (
                "policies."
              )}{" "}
              They are intended to be achievable, so that we have momentum in
              the movement. Therefore, they are chosen to be either incremental
              or symbolic.
            </Text>
            <Text className="max-w-4xl">
              Campaigns also help us win the support of institutions, like
              politicians, other advocacy organizations, and the media. This,
              however, is secondary to the objective of getting lots of people
              involved in the fight for democracy.
            </Text>
          </Container>
        </Section>

        <Section id="campaigns">
          <Container>
            <Heading className="mb-4">Current Campaigns</Heading>
            <CampaignAccordion
              campaigns={Object.entries(campaigns).map(([id, campaign]) => ({
                id,
                ...campaign,
              }))}
            />
          </Container>
        </Section>
      </main>
    </>
  );
}
