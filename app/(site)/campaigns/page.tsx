import { Section } from "@/components/shared/section";
import Link from "next/link";
import type { Metadata } from "next";
import { PageHero, PageTitle } from "@/components/shared/split-section";
import { pageMetadata } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/shared/container";
import { CampaignAccordion } from "@/components/pages/campaign";
import { campaigns } from "@/lib/campaigns";

export const metadata: Metadata = pageMetadata({
  title: "Campaigns for AI Accountability",
  description:
    "Explore Sapiens First’s campaigns for AI accountability, civil liberties and shared prosperity, including a Citizens’ Dividend.",
  path: "/campaigns",
});

const bodyLarge =
  "mb-5 max-w-4xl text-left text-lg leading-normal font-medium last:mb-0 xl:text-xl";

export default function Page() {
  return (
    <>
      <PageHero className="px-0 py-20 max-md:py-20 max-sm:pt-14 max-sm:pb-12">
        <Container>
          <Badge className="mb-6.5" tone="coral">
            Take action
          </Badge>
          <PageTitle className="m-0 max-w-xl leading-display">
            Our{" "}
            <span className="ink-underline ink-underline-brand-blue">
              Campaigns.
            </span>
          </PageTitle>
        </Container>
      </PageHero>
      <main>
        <Section tone="clear" spacing="compact" className="relative">
          <Container>
            <p className={bodyLarge}>
              Our long-term goal is to build movement power. Having intermediary
              objectives helps structure activities, allowing us to build
              leaders and expand movement participation.
            </p>
            <p className={bodyLarge}>
              These campaigns are drawn from our{" "}
              <Button
                asChild
                variant="link"
                className="text-[length:inherit] tracking-normal normal-case"
              >
                <Link href="/policy">policies</Link>
              </Button>
              . They are intended to be achievable, so that we have momentum in
              the movement. Therefore, they are chosen to be either incremental
              or symbolic.
            </p>
            <p className={bodyLarge}>
              Campaigns also help us win the support of institutions, like
              politicians, other advocacy organizations, and the media. This,
              however, is secondary to the objective of getting lots of people
              involved in the fight for democracy.
            </p>
          </Container>
        </Section>

        <Section
          tone="clear"
          className="relative"

          id="campaigns"
        >
          <Container>
            <div className="mb-4 text-left font-display text-4xl leading-none font-extrabold tracking-tight uppercase lg:text-5xl xl:text-6xl">
              Current Campaigns
            </div>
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
