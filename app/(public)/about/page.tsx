import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import CycleNodes from "./cycle-nodes";
import { HeroFlock } from "./hero-flock";
import { FocusConverge } from "./focus-converge";
import { PlanSteps } from "./plan-steps";
import { CycleSpark } from "./cycle-spark";
import { FounderStack } from "./founder-stack";
import { Button } from "@/components/ui/button";
import {
  HeroCollage,
  HeroCopy,
  HeroLede,
  SplitHero,
} from "@/components/blocks/split-section";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Container } from "@/components/layout/container";
import Image from "next/image";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "Learn about Sapiens First — who we are, what we do, and the values that guide our fight for humanity's future.",
  path: "/about",
});

const h2 = "text-4xl lg:text-5xl xl:text-6xl max-sm:text-5xl";
const aboutSection = "border-b-2 border-ink bg-white px-0 py-24 max-sm:py-14";
const aboutGrid = "grid grid-cols-2 items-start gap-16 max-lg:grid-cols-1";
const aboutArt =
  "relative min-h-100 overflow-hidden border-2 border-ink bg-paper max-lg:min-h-80";
const focusAreas = [
  {
    title: "Protect Humanity",
    border: "border-brand-yellow",
    text: "Cutting-edge artificial intelligence has the potential to cause mass devastation if left unchecked. To combat this, major powers must cooperate to lead the development of safe superintelligence. Frontier AI must be developed transparently, and we should have the best scientists working to ensure AI remains under human control. Additionally, we must have civil society input on AI governance, so that the power of superintelligence benefits all of humanity.",
  },
  {
    title: "Strengthen Democracy",
    border: "border-brand-blue",
    text: "AI will have profound impacts on our democratic institutions. Done wrong, AI could empower authoritarians to violate our civil liberties; corrupt politicians through rampant wealth inequality; sully public discourse with deepfakes, addictive technology, and sensationalist media. We believe that instead, AI should enhance democratic institutions, and empower ordinary citizens to have greater participation in public life.",
  },
  {
    title: "Build a Shared Future",
    border: "border-brand-purple",
    text: "The gains from AI will be vast, and must be shared broadly across society. Currently, wealth gains from AI have concentrated in the hands of the rich few. We believe that it should be instead used to uplift all people in society through redistribution and a reinvestment in public institutions. We also believe that AI should reduce dysfunction in government, and should be used to accelerate advances in science and technology.",
  },
];

const socials = [
  {
    label: "X / Twitter",
    href: "https://x.com/rohantohab",
    path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.259 5.63 5.905-5.63zm-1.161 17.52h1.833L7.084 4.126H5.117z",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/therohanprasad/",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
];

export default function Page() {
  return (
    <>
      <main>
        <SplitHero>
          <HeroCopy>
            <Badge tone="ink" className="mb-5">
              About Sapiens First
            </Badge>
            <Heading
              as="h1"
              size="display"
              className="relative z-2 max-w-xs sm:max-w-md lg:max-w-xl"
            >
              Building the{" "}
              <span className="inline-block -rotate-2 bg-brand-yellow px-[0.08em] leading-none whitespace-nowrap">
                pro-human
              </span>{" "}
              movement.
            </Heading>
            <HeroLede>
              We build political power to make sure artificial intelligence
              benefits the common good.
            </HeroLede>
            <a
              className="relative z-2 mt-4 inline-block w-max border-b-2 border-ink pb-0.5 font-body text-xs font-black tracking-widest uppercase"
              href="#vision"
            >
              Read more →
            </a>
            <HeroLede className="text-ink italic">
              Non-profit · Founded 2026 · Volunteer-powered
            </HeroLede>
          </HeroCopy>
          <HeroCollage>
            <HeroFlock />
          </HeroCollage>
        </SplitHero>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            aboutSection,
          )}

          id="vision"
        >
          <Container className={aboutGrid}>
            <div>
              <Badge tone="coral">Vision</Badge>
              <Heading size="sm" className={cn(h2, "mt-5")}>
                We imagine tech for the{" "}
                <span className="ink-underline ink-underline-brand-blue">
                  common good.
                </span>
              </Heading>
              <Text size="lg" className="mx-0 mt-6 mb-0 max-w-md">
                AI will reshape democracy, prosperity, and security. We&apos;re
                building the political power to make sure it reshapes them for
                the better.
              </Text>
              <Button asChild variant="link" className="mt-4">
                <Link href="/policy">Read our Recommendations →</Link>
              </Button>
            </div>
            <FocusConverge />
          </Container>
          <Container>
            <Accordion
              type="single"
              collapsible
              className="mt-11 border-y-2 border-ink"
              id="focus-areas"
            >
              <AccordionItem value="focus">
                <AccordionTrigger
                  className="gap-6 py-6 font-display text-2xl leading-tight font-extrabold uppercase focus-visible:outline-offset-4 focus-visible:outline-brand-blue xl:text-3xl"
                  icon={
                    <span
                      aria-hidden="true"
                      className="after:content-['+'] group-aria-expanded/accordion-trigger:after:content-['−']"
                    />
                  }
                >
                  Our focus areas
                </AccordionTrigger>
                <AccordionContent>
                  {focusAreas.map((area) => (
                    <article
                      className={cn(
                        "mt-0 mb-7 border-l-6 pt-0 pr-0 pb-0 pl-5",
                        area.border,
                      )}
                      key={area.title}
                    >
                      <Heading
                        as="h3"
                        size="sm"
                        className="mb-3.5 leading-tight tracking-normal xl:text-3xl"
                      >
                        {area.title}
                      </Heading>
                      <p className="max-w-4xl text-base leading-normal">
                        {area.text}
                      </p>
                    </article>
                  ))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </Container>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className="border-b-2 border-ink bg-brand-blue-soft py-25 max-sm:scroll-mt-20 max-sm:py-16"

          id="roadmap"
        >
          <Container>
            <Badge tone="blue">Our Plan</Badge>
            <Heading size="sm" className={cn(h2, "mt-4.5")}>
              City by city,{" "}
              <span className="ink-underline ink-underline-brand-blue">
                state by state.
              </span>
            </Heading>
            <Text size="lg" className="mt-6 max-w-3xl">
              We start local groups in our cities and schools, win state
              campaigns, and build toward federal action.
            </Text>
            <PlanSteps />
          </Container>
        </Section>
        <Section
          tone="white"
          spacing="none"
          className="px-0 py-24 max-sm:scroll-mt-20 max-sm:py-16"

          id="strategy"
        >
          <Container>
            <Badge tone="purple">Strategy</Badge>
            <Heading size="sm" className={cn(h2, "mt-5")}>
              We build{" "}
              <span className="ink-underline ink-underline-brand-purple">
                movement power.
              </span>
            </Heading>
            <Text size="lg" className="mt-8 max-w-3xl">
              We believe power comes from the bottom-up. We build movement power
              through a cycle of civic engagement.
            </Text>
            <div
              className="relative mx-auto mt-12 mb-3 aspect-380/330 w-full max-w-md max-sm:mt-10 max-sm:mb-2 max-sm:max-w-xs"
              role="group"
              aria-label="Act, Recruit, Train cycle"
            >
              <svg
                className="absolute inset-0 h-full w-full overflow-visible [&_path]:fill-none [&_path]:stroke-ink [&_path]:stroke-3"
                viewBox="0 0 380 330"
                preserveAspectRatio="xMidYMid meet"
                aria-hidden="true"
              >
                <defs>
                  <marker
                    id="cycle-arrowhead"
                    markerWidth="9"
                    markerHeight="9"
                    refX="6.5"
                    refY="3.5"
                    orient="auto"
                  >
                    <path d="M0,0 L7,3.5 L0,7 Z" fill="var(--color-ink)"></path>
                  </marker>
                </defs>
                <path
                  d="M230 118 C258 142 282 174 294 210"
                  markerEnd="url(#cycle-arrowhead)"
                ></path>
                <path
                  d="M246 262 C210 282 168 282 132 262"
                  markerEnd="url(#cycle-arrowhead)"
                ></path>
                <path
                  d="M88 210 C100 174 124 142 152 118"
                  markerEnd="url(#cycle-arrowhead)"
                ></path>
              </svg>
              <div className="absolute top-[62%] left-1/2 z-2 -translate-1/2 -rotate-2 border-2 border-ink bg-white px-4 py-2.5 text-center font-display text-base leading-tight font-extrabold tracking-wider whitespace-nowrap uppercase shadow-[5px_5px_0_var(--color-ink)] max-sm:px-3 max-sm:py-2 max-sm:text-sm">
                Movement
                <br />
                power
              </div>
              <CycleSpark />
              <CycleNodes />
            </div>
            <Button asChild variant="link" className="mt-8 ml-auto block w-max">
              <Link href="/learn">Read the Guide →</Link>
            </Button>
          </Container>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            aboutSection,
          )}

          id="founder"
        >
          <Container className={aboutGrid}>
            <FounderStack className="aspect-4/5 w-[min(100%,320px)] justify-self-center max-sm:aspect-square">
              <div className={cn(aboutArt, "h-full min-h-0 max-lg:min-h-0")}>
                <Image
                  className="object-cover object-[50%_32%]"
                  src="/assets/rohan-prasad.jpg"
                  alt="Rohan Prasad, founder of Sapiens First"
                  fill
                  sizes="(max-width: 340px) calc(100vw - 24px), 320px"
                />
              </div>
            </FounderStack>
            <div>
              <Badge tone="yellow">Founder</Badge>
              <Heading size="sm" className={cn(h2, "mt-5")}>
                Rohan Prasad{" "}
                <span className="ink-underline ink-underline-brand-yellow after:w-[min(100%,3.5em)]">
                  Executive Director.
                </span>
              </Heading>
              <Text size="lg" className="mx-0 mt-6 mb-0 max-w-md">
                Rohan founded Sapiens First because he realized no one was doing
                anything about the AI Crisis. Previously, Rohan worked at an AI
                safety research organization, was an English teacher in Taiwan,
                and did animal rights activism. He likes to{" "}
                <a
                  href="https://www.rohanprasad.org"
                  target="_blank"
                  rel="noopener"
                  className="underline"
                >
                  blog
                </a>
                , play guitar, and run barefoot.
              </Text>
              <div className="mt-6 flex gap-2.5">
                {socials.map((social) => (
                  <a
                    className="inline-flex size-10.5 items-center justify-center border-2 border-ink bg-white text-ink transition-[background-color,color,translate] duration-150 hover:-translate-y-0.5 hover:bg-coral hover:text-ink"
                    href={social.href}
                    target="_blank"
                    rel="noopener"
                    aria-label={social.label}
                    key={social.label}
                  >
                    <svg
                      className="block size-4.5"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path d={social.path}></path>
                    </svg>
                  </a>
                ))}
              </div>
            </div>
          </Container>
        </Section>
      </main>
    </>
  );
}
