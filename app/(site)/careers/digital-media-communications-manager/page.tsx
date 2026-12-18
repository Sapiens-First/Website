import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { ExternalLink } from "@/components/shared/external-link";
import { Heading } from "@/components/shared/heading";
import { Text } from "@/components/shared/text";
import { cn } from "@/lib/cn";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Digital Media & Communications Manager (Contract)",
  description:
    "Sapiens First has more to say than our team can film, edit and pitch by hand. You’ll build the media engine that changes that, and own how the movement looks, sounds and grows.",
  path: "/careers/digital-media-communications-manager",
});

const copyLink = "text-link underline underline-offset-4 hover:text-link-hover";

const hiringSteps: { title: string; detail?: string }[] = [
  { title: "Application", detail: "10 min" },
  { title: "One-way video interview", detail: "5–6 min" },
  { title: "Call with the Executive Director", detail: "30 min" },
  {
    title: "Paid work trial",
    detail: "About 3 hours · $70 total (time and AI tool costs)",
  },
  { title: "Panel interview" },
  { title: "Offer" },
];

function ApplyPlaceholder() {
  return (
    <div className="flex flex-col items-start gap-2">
      <Button
        className="disabled:cursor-not-allowed"
        disabled
        size="lg"
        variant="primary"
      >
        Apply here →
      </Button>
      <Text size="sm" tone="muted">
        The application form link is pending.
      </Text>
    </div>
  );
}

function HiringSteps() {
  return (
    <ol
      aria-labelledby="hiring-process"
      className="mt-8 flex list-none flex-col md:grid md:grid-cols-3 md:gap-y-14 xl:mt-10 xl:grid-cols-6 xl:gap-y-0"
      role="list"
    >
      {hiringSteps.map((step, index) => {
        const last = index === hiringSteps.length - 1;
        return (
          <li
            className={cn(
              "relative flex items-start gap-4 md:flex-col md:items-center md:gap-3 md:px-2 md:pb-0 md:text-center",
              !last && "pb-8",
            )}
            key={step.title}
            role="listitem"
          >
            <span
              aria-hidden="true"
              className={cn(
                "relative z-1 grid size-13 shrink-0 place-items-center rounded-full border-2 border-border-strong",
                index === 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-card text-foreground",
              )}
            >
              <Text as="span" className="leading-none font-bold">
                {index + 1}
              </Text>
            </span>
            <div className="min-w-0 flex-1 pt-1 md:w-full md:flex-none md:pt-0">
              <Heading as="h3" size="title">
                {step.title}
              </Heading>
              {step.detail ? (
                <Text className="mt-1 text-pretty" size="sm" tone="muted">
                  {step.detail}
                </Text>
              ) : null}
            </div>
            {last ? null : (
              <span
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute top-12.5 bottom-0 left-6.5 z-0 box-content w-0 -translate-x-1/2 border-y-0 border-r-0 border-l-2 border-dashed border-border-strong/45",
                  "md:top-6.5 md:bottom-auto md:left-1/2 md:h-0 md:w-full md:translate-x-0 md:-translate-y-1/2 md:border-x-0 md:border-t-2 md:border-b-0",
                  index % 3 === 2 && "md:hidden xl:block",
                )}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export default function Page() {
  return (
    <Container
      as="main"
      className="pt-16 pb-24 max-sm:pt-10 max-sm:pb-16"
      width="site"
    >
      <div className="mx-auto max-w-3xl">
        <Button asChild className="mb-8" size="sm" variant="link">
          <Link href="/careers">
            <span aria-hidden="true">←</span>
            All careers
          </Link>
        </Button>
        <header className="border-b border-border pb-10">
          <Heading as="h1" className="relative z-2" size="lg">
            Digital Media & Communications Manager (Contract)
          </Heading>
          <Text className="mt-5 font-bold">
            Remote · India · 40 hours/week · 3 months · ₹60,000–₹80,000/month
          </Text>
          <Text className="mt-6">
            Sapiens First has more to say than our team can film, edit and pitch
            by hand. You’ll build the media engine that changes that, and own
            how the movement looks, sounds and grows.
          </Text>
          <div className="mt-8">
            <ApplyPlaceholder />
          </div>
        </header>
        <div className="mt-14 flex flex-col gap-14">
          <section aria-labelledby="about-sapiens-first">
            <Heading className="mb-5" id="about-sapiens-first" size="md">
              About Sapiens First
            </Heading>
            <div className="flex flex-col gap-4">
              <Text>
                We’re building political power to ensure technology serves the
                common good. We organize people, train leaders, run campaigns,
                and build media and movement infrastructure.
              </Text>
              <Text>
                We work like a political campaign and a startup: a small team,
                fast iteration, and direct communication. Our approach draws
                from{" "}
                <ExternalLink
                  className={copyLink}
                  href="https://www.holacracy.org/"
                >
                  Holacracy
                </ExternalLink>{" "}
                and the{" "}
                <ExternalLink
                  className={copyLink}
                  href="https://jobs.netflix.com/culture"
                >
                  Netflix culture memo
                </ExternalLink>
                : clear roles, distributed authority, freedom with
                responsibility, candor, and continuous improvement. This suits
                people who are self-directed and comfortable with ambiguity.
              </Text>
            </div>
          </section>
          <section aria-labelledby="about-the-role">
            <Heading className="mb-5" id="about-the-role" size="md">
              About the role
            </Heading>
            <div className="flex flex-col gap-4">
              <Text>
                You’ll own Sapiens First’s brand identity, creative vision and
                digital marketing, working directly with the Executive Director.
                We take an AI-first approach (see{" "}
                <ExternalLink
                  className={copyLink}
                  href="https://block.xyz/inside/from-hierarchy-to-intelligence"
                >
                  “From Hierarchy to Intelligence”
                </ExternalLink>
                ): the job is to build systems that produce great work at scale,
                not to make every piece by hand.
              </Text>
              <Text>In your first 90 days, you will:</Text>
              <ol
                className="flex list-decimal flex-col gap-4 pl-5 marker:font-bold marker:text-emphasis"
                role="list"
              >
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">
                      Build our Media Studio:
                    </strong>{" "}
                    fully automate the creation of videos, mainly of our
                    Executive Director and also of local leaders in the Sapiens
                    First community.
                  </Text>
                </li>
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">Promote our programs:</strong>{" "}
                    find the moments to drive people into Membership, Leadership
                    Development and Advocacy.
                  </Text>
                </li>
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">
                      Sharpen our earned media:
                    </strong>{" "}
                    improve how we pitch, respond and measure press for our
                    campaigns, including non-violent direct action.
                  </Text>
                </li>
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">
                      Build media partnerships:
                    </strong>{" "}
                    find creators, outlets and organizations whose audiences can
                    speed up our recruitment.
                  </Text>
                </li>
              </ol>
            </div>
          </section>
          <section aria-labelledby="about-you">
            <Heading className="mb-5" id="about-you" size="md">
              About you
            </Heading>
            <div className="flex flex-col gap-4">
              <ul
                className="flex list-disc flex-col gap-3 pl-5 marker:text-emphasis"
                role="list"
              >
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">
                      Creative track record:
                    </strong>{" "}
                    You’ve made videos or campaigns people actually watched, and
                    can show them.
                  </Text>
                </li>
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">Channel growth:</strong>{" "}
                    You’ve grown a media channel and can tell us the numbers and
                    what moved them.
                  </Text>
                </li>
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">AI video fluency:</strong> You
                    can take a video from script to published post with AI
                    tools, and you think in workflows and automations.
                  </Text>
                </li>
                <li role="listitem">
                  <Text as="span">
                    <strong className="font-bold">
                      Initiative and mission alignment:
                    </strong>{" "}
                    You notice problems, make sound decisions, and care about
                    our work.
                  </Text>
                </li>
              </ul>
              <Text>
                We value what you’ve made and grown over degrees or years of
                experience. If you match most of this but not all, apply anyway.
              </Text>
            </div>
          </section>
          <section aria-labelledby="terms">
            <Heading className="mb-5" id="terms" size="md">
              Terms
            </Heading>
            <ul
              className="flex list-disc flex-col gap-3 pl-5 marker:text-emphasis"
              role="list"
            >
              <li role="listitem">
                <Text as="span">
                  <strong className="font-bold">Contract:</strong> 3 months at
                  40 hours/week, starting January 15, 2027.
                </Text>
              </li>
              <li role="listitem">
                <Text as="span">
                  <strong className="font-bold">Pay:</strong>{" "}
                  ₹60,000–₹80,000/month (approx. $625–$833 USD).
                </Text>
              </li>
              <li role="listitem">
                <Text as="span">
                  <strong className="font-bold">Schedule:</strong> Mostly
                  flexible and asynchronous, with team meetings from
                  8:30–11:00am Pacific on weekdays (10:00pm–12:30am IST in
                  winter, 9:00–11:30pm IST from March).
                </Text>
              </li>
              <li role="listitem">
                <Text as="span">
                  <strong className="font-bold">Growth:</strong> A successful
                  contract can lead to a longer role with growing ownership of
                  brand, media and growth.
                </Text>
              </li>
            </ul>
          </section>
        </div>
      </div>
      <section aria-labelledby="hiring-process" className="mt-16">
        <Heading className="mx-auto max-w-3xl" id="hiring-process" size="md">
          Hiring process
        </Heading>
        <HiringSteps />
        <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-6">
          <Text>
            We review applications on a rolling basis and may not be able to
            reply to every one. If you need an accommodation, email{" "}
            <a className={copyLink} href="mailto:hr@sapiensfirst.org">
              hr@sapiensfirst.org
            </a>
            .
          </Text>
          <ApplyPlaceholder />
        </div>
      </section>
    </Container>
  );
}
