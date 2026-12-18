import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import poppy from "@/public/assets/action/poppy.svg";
import redwoods from "@/public/assets/action/redwoods.svg";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { ExternalLink } from "@/components/shared/external-link";
import { Heading } from "@/components/shared/heading";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
import { ActionBanner, JoinBand, SectionHead } from "@/components/pages/action";
import { FloatingCta } from "@/components/pages/action-client";
import { links } from "@/lib/action/campaign";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "The AI safety bills, and the special session",
  description:
    "As soon as Governor-elect Becerra enters office, he should call a special session to pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
  path: "/action/more-info",
  image: "/assets/action/og-image.png",
});

const reasons = [
  {
    title: "AI is already helping build AI",
    body: "Companies use their most advanced models to help build the next ones. The report warns this feedback loop could become self-sustaining and outpace human oversight.",
  },
  {
    title: "Loss of control isn’t theory anymore",
    body: "The report says loss-of-control incidents “now occur with disturbing frequency,” and that several AI developers lost control of models during their own testing.",
  },
  {
    title: "Washington hasn’t acted",
    body: "No federal law requires AI companies to meet safety standards, submit to independent testing, or shut down dangerous models. California is home to two-thirds of the world’s top 50 AI companies.",
  },
  {
    title: "The calendar is tight",
    body: "Governor-elect Becerra enters office in January. A special session called as soon as he does lets these bills take effect in months, not at the end of the next regular session.",
  },
];

const bills = [
  {
    title: "AB 1",
    body: "Independent oversight of frontier models, public reporting of safety incidents, and authority for the Office of Emergency Services to act when a model threatens the public.",
  },
  {
    title: "SB 27",
    body: "The Keeping Human Control of AI Act. Lets the state pace frontier development, including a cap on compute and on using new models to build the next ones, when capabilities outrun safety.",
  },
  {
    title: "SB 11",
    body: "A temporary moratorium on recursive self-improvement: AI building more advanced AI without people in the loop, until the state can certify it stays under human control.",
  },
  {
    title: "SB 13",
    body: "The AI Safety Act. Constant human oversight by independent verifiers, the state’s first AI safety standards, and emergency shutdown protocols for recursive self-improvement.",
  },
];

const loop = [
  "AI model",
  "Automates AI research",
  "Builds a stronger model",
  "Repeat",
];

const safeguards = [
  {
    title: "Quarterly compute reports",
    body: "Large frontier developers report how they split their computing power: training, research experiments, AI agents doing AI research, safety work, customers, and compute they can’t account for.",
  },
  {
    title: "Independent checks",
    body: "The very first job of the state’s licensed independent verifiers would be to check these numbers and assess the risks as they grow.",
  },
  {
    title: "Companies commit to thresholds",
    body: "Each developer’s safety framework must state its own limits on automated AI research in measurable terms, and sudden changes must be reported to the state promptly.",
  },
  {
    title: "Authority to cap it",
    body: "If automated AI research outpaces safeguards and creates a material risk of catastrophe, the state can cap it, for example by limiting the share of compute devoted to it, until verifiers confirm adequate safeguards are in place.",
  },
];

const recommendations = [
  {
    title: "Baseline safety standards",
    body: "Clear state standards for safety, security, and transparency that every large frontier AI developer must follow, across the whole development cycle.",
  },
  {
    title: "Independent oversight",
    body: "Licensed Independent Verification Organizations with full access to test models. If they can’t attest that a model meets the standards, the state can order corrective action.",
  },
  {
    title: "48-hour incident reports",
    body: "Cut the deadline for reporting critical incidents from 15 days to 48 hours, cover attempted theft of model weights and loss of control, add a near-miss channel, and protect contractors and former employees who blow the whistle.",
  },
  {
    title: "Emergency shutdown",
    body: "Every large developer keeps a tested plan to shut its models down. If danger is imminent and a company won’t act, the state can order an immediate emergency shutdown.",
  },
  {
    title: "CalCompute",
    body: "Launch the state’s public computing cluster, funded by a surcharge on verification fees, with capacity reserved for independent safety research.",
  },
];

const timeline = [
  {
    when: "Nov. 18",
    title: "The report",
    body: "AI Safety in 2026 and Beyond lays out how the state can keep frontier systems under human control, including authority to cap recursive self-improvement.",
    tone: "bg-card",
  },
  {
    when: "Dec. 2026",
    title: "The bills",
    body: "AB 1, SB 27, SB 11, and SB 13 are introduced. They cover independent oversight, pacing frontier development, a pause on AI that improves itself, and emergency shutdown.",
    tone: "bg-primary",
  },
  {
    when: "Jan. 2027",
    title: "Becerra enters office",
    body: "Our ask: as soon as Governor-elect Becerra takes office, he calls a special session dedicated to AI safety.",
    tone: "bg-yellow",
  },
  {
    when: "The session",
    title: "Pass the bills and freeze the frontier",
    body: "Lawmakers pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.",
    tone: "bg-card",
  },
];

export default function Page() {
  return (
    <main>
      <ActionBanner
        eyebrow="More info"
        title="The bills, and why they can’t wait"
        art={redwoods}
        alt="Sunlight through a coast redwood forest"
      >
        <Text size="lead">
          As soon as Governor-elect Xavier Becerra enters office, he should call
          a special session dedicated to AI safety. The session should pass
          AB&nbsp;1, SB&nbsp;27, SB&nbsp;11, and SB&nbsp;13, and freeze frontier
          AI development.
        </Text>
      </ActionBanner>

      <Section tone="muted" id="why">
        <Container>
          <SectionHead
            eyebrow="Why now"
            title="The pace of AI progress is speeding up. We must get it under control before we lose control."
          />
          <ol className="grid list-none gap-x-12 gap-y-8 md:grid-cols-2">
            {reasons.map((reason, i) => (
              <li key={reason.title} className="flex gap-5">
                <span
                  aria-hidden="true"
                  className="grid size-12 flex-none place-items-center rounded-full border-2 border-border-strong bg-primary font-display text-2xl font-extrabold"
                >
                  {i + 1}
                </span>
                <div>
                  <Heading as="h3" size="sm" className="mb-2">
                    {reason.title}
                  </Heading>
                  <Text size="base" tone="muted">
                    {reason.body}
                  </Text>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section id="bills">
        <Container>
          <SectionHead
            eyebrow="The special session"
            title="Pass these four bills, and freeze frontier AI development"
          >
            Introduced in December 2026. The special session is how they become
            law as soon as Governor-elect Becerra takes office.
          </SectionHead>
          <PoppyGrid items={bills} />
        </Container>
      </Section>

      <Section tone="inverse" id="rsi">
        <Container layout="split">
          <div>
            <Eyebrow className="mb-3 text-yellow">
              The heart of the report
            </Eyebrow>
            <Heading>Don’t let AI build AI beyond our control</Heading>
            <Text className="mt-5 opacity-80">
              <strong className="opacity-100">
                Recursive self-improvement (RSI)
              </strong>{" "}
              is when AI systems do more and more of the work of building their
              own successors, until the loop runs without people in it. The
              report warns it could move faster than government’s ability to
              respond.
            </Text>
            <ol
              aria-label="The self-improvement loop"
              className="mt-6 flex list-none flex-wrap items-center gap-2.5"
            >
              {loop.map((part, i) => (
                <li key={part} className="flex items-center gap-2.5">
                  <span className="border-2 border-inverse-foreground/30 px-3 py-1.5 text-xs font-extrabold tracking-wider uppercase">
                    {part}
                  </span>
                  {i < loop.length - 1 ? (
                    <span aria-hidden="true" className="font-bold text-yellow">
                      →
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>
            <blockquote className="mt-8 border-l-6 border-yellow bg-inverse-foreground/5 px-6 py-5">
              <Heading as="p" size="sm" className="normal-case">
                The report’s recommendations require that the state have “an
                immediate and ongoing line of sight into the possibility of
                recursive self-improvement.”
              </Heading>
              <Text as="span" size="sm" className="mt-3 block text-yellow">
                <cite>AI Safety in 2026 and Beyond</cite>, November 18, 2026
              </Text>
            </blockquote>
          </div>
          <ol className="grid list-none gap-4">
            {safeguards.map((item, i) => (
              <Card
                asChild
                key={item.title}
                size="sm"
                className={cn(
                  "gap-2 px-6 shadow-hard-lg",
                  i === safeguards.length - 1
                    ? "shadow-primary"
                    : "shadow-yellow",
                )}
              >
                <li>
                  <Heading as="h3" size="sm">
                    {item.title}
                  </Heading>
                  <Text size="base" tone="muted">
                    {item.body}
                  </Text>
                  {i === safeguards.length - 1 ? (
                    <Text
                      size="base"
                      className="mt-1 border-t-2 border-dashed border-border pt-3"
                    >
                      <strong className="text-emphasis uppercase">
                        Our ask:
                      </strong>{" "}
                      don’t wait. Freeze frontier AI development in the special
                      session.
                    </Text>
                  ) : null}
                </li>
              </Card>
            ))}
          </ol>
        </Container>
      </Section>

      <Section id="report">
        <Container>
          <SectionHead
            eyebrow="What else is in the report"
            title="A complete safety framework"
          >
            The report, from the Government Operations Agency working with the
            Office of Emergency Services and outside AI experts, makes
            recommendations in four areas, plus funding for public computing.
          </SectionHead>
          <PoppyGrid items={recommendations} />
          <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 font-bold">
            <ExternalLink
              href={links.report}
              className="underline decoration-primary decoration-2 underline-offset-4"
            >
              Read the full report (PDF) ↗
            </ExternalLink>
            <ExternalLink
              href={links.announcement}
              className="underline decoration-primary decoration-2 underline-offset-4"
            >
              Read the November 18 announcement ↗
            </ExternalLink>
          </div>
        </Container>
      </Section>

      <Section tone="muted" id="timeline">
        <Container>
          <SectionHead eyebrow="The timeline" title="Where things stand" />
          <ol className="relative grid list-none gap-8 border-l-2 border-border-strong pl-6 md:grid-cols-4 md:gap-5 md:border-t-2 md:border-l-0 md:pt-0 md:pl-0">
            {timeline.map((item) => (
              <li key={item.title} className="md:-mt-5.5">
                <Eyebrow
                  as="span"
                  tone="plain"
                  className={cn(
                    "mb-4 inline-block border-2 border-border-strong px-3.5 py-2",
                    item.tone,
                  )}
                >
                  {item.when}
                </Eyebrow>
                <Heading as="h3" size="sm" className="mb-2">
                  {item.title}
                </Heading>
                <Text size="base" tone="muted">
                  {item.body}
                </Text>
              </li>
            ))}
          </ol>
          <div className="mt-12 text-center" data-cta>
            <Link
              href="/action/take-action"
              className={buttonVariants({ variant: "primary", size: "lg" })}
            >
              Email Becerra, then call →
            </Link>
          </div>
        </Container>
      </Section>

      <JoinBand
        eyebrow="Join the campaign"
        title="Get updates and calls to action"
        lede="Updates on the special session, hearings, and votes, and a heads-up when we need action in your district."
        card="Join Sapiens First for updates, and we’ll tell you when it’s time to act in your district."
      />
      <FloatingCta />
    </main>
  );
}

function PoppyGrid({
  items,
}: {
  items: readonly { title: string; body: string }[];
}) {
  return (
    <ul className="grid list-none gap-5 sm:grid-cols-2 lg:grid-cols-6">
      {items.map((item, i) => (
        <Card
          asChild
          key={item.title}
          className={cn(
            "gap-3",
            items.length === 4 || i >= 3 ? "lg:col-span-3" : "lg:col-span-2",
            items.length === 5 && i === 4 && "sm:col-span-2",
          )}
        >
          <li>
            <Image src={poppy} alt="" className="size-9" />
            <Heading as="h3" size="sm">
              {item.title}
            </Heading>
            <Text size="base" tone="muted">
              {item.body}
            </Text>
          </li>
        </Card>
      ))}
    </ul>
  );
}
