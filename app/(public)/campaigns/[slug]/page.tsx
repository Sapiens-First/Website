import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { campaigns, type CampaignId } from "@/lib/campaigns";
import { pageMetadata } from "@/lib/site";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import CampaignActionHero from "@/components/campaigns/campaign-action-hero";

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(campaigns).map((slug) => ({ slug }));
}
function getCampaign(slug: string) {
  if (!Object.hasOwn(campaigns, slug)) notFound();
  return campaigns[slug as CampaignId];
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const campaign = getCampaign(slug);
  return pageMetadata({
    title: campaign.title,
    description: campaign.description,
    path: `/campaigns/${slug}`,
  });
}
const heading =
  "mt-5 mb-6 font-display text-4xl leading-none font-extrabold tracking-tight uppercase sm:text-5xl lg:text-6xl";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = getCampaign(slug);
  return (
    <main>
      <CampaignActionHero
        campaignId={slug as CampaignId}
        headline={campaign.headline}
        description={campaign.description}
      />
      <Section>
        <Container>
          <Badge tone="yellow">What we are calling for</Badge>
          <Heading size="sm" className={heading}>
            Make it happen.
          </Heading>
          <p className="max-w-3xl text-lg leading-relaxed">{campaign.intro}</p>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {campaign.points.map((point, index) => (
              <article className="border-t-8 border-ink pt-6" key={point.title}>
                <span className="font-display text-3xl font-extrabold text-coral-dark">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <Heading
                  as="h3"
                  size="sm"
                  className="mt-4 mb-4 text-3xl tracking-normal"
                >
                  {point.title}
                </Heading>
                <p className="text-lg leading-relaxed">{point.text}</p>
              </article>
            ))}
          </div>
        </Container>
      </Section>
      <Section
        tone="soft"
        spacing="none"
        className="scroll-mt-24 py-12 sm:py-16"
        id="the-call"
      >
        <Container className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <div>
            <Badge tone="yellow">The public letter</Badge>
            <Heading size="sm" className={heading}>
              Our open letter.
            </Heading>
          </div>
          <article className="max-w-[65ch] border-2 border-ink bg-white p-6 sm:p-10">
            {campaign.letter.map((paragraph, index) => (
              <p
                className={
                  index === campaign.letter.length - 1
                    ? "m-0 text-xl leading-relaxed font-bold text-coral-dark"
                    : "mb-6 text-lg leading-[1.7]"
                }
                key={paragraph}
              >
                {paragraph}
              </p>
            ))}
            <Button asChild variant="primary" className="mt-8">
              <Link href="#sign">Add my signature ↑</Link>
            </Button>
          </article>
        </Container>
      </Section>
    </main>
  );
}
