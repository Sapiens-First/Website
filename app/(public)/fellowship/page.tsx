import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { Container } from "@/components/layout/container";
import { Faq, FaqItem } from "@/components/blocks/faq";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  SplitHero,
  HeroCopy,
  HeroLede,
  HeroCollage,
  FocusList,
} from "@/components/blocks/split-section";
import InterestForm from "@/components/members/interest-form";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";
import { Bird, Doodle, FunLayer, Moon, Star } from "@/components/ui/doodles";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "AI Advocacy Fellowship",
  description:
    "Become a Sapiens First Fellow — hands-on experience, mentorship, and a key role in our movement to build political power over AI.",
  path: "/fellowship",
});

const h2 = "mt-5 text-4xl lg:text-5xl xl:text-6xl max-sm:text-5xl";
const section =
  "relative overflow-hidden border-b-2 border-ink py-24 max-sm:py-14";
const artTag =
  "absolute border-2 border-ink bg-white px-3.25 py-2.5 text-xs font-black uppercase";

const facts = [
  { value: "Rolling", label: "Program dates", color: "text-coral" },
  { value: "12 weeks", label: "Program length", color: "text-brand-yellow" },
  { value: "3–5 hrs", label: "Time per week", color: "text-brand-blue-light" },
  { value: "Ongoing", label: "Applications", color: "text-brand-purple" },
];
const factBorders = [
  "border-r-2 max-lg:border-b-2 max-sm:border-r-0",
  "border-r-2 max-lg:border-r-0 max-lg:border-b-2",
  "border-r-2 max-lg:border-r-0 max-sm:border-b-2",
  "",
];
const roles = [
  {
    title: "Community Organizing",
    description:
      "You enjoy talking to new people, are a great listener, and care deeply about community. You're great at making people feel empowered, with the goal of them joining the movement.",
    activities: [
      "Designing events for people",
      "Door-to-door conversations with people",
      "Creating curriculum and documentation for volunteers to train up",
    ],
    note: "Community Fellows help grow and support local groups forming across the country.",
  },
  {
    title: "Campaign Automations",
    description:
      "You enjoy building scalable systems and automations to empower communities. You're a fast learner and excellent at incorporating AI to assist you in the process, with the goal of streamlining our supporter and membership onboarding and retention processes.",
    activities: [
      "Rigging up an open-source CRM to our membership sign-up page",
      "Creating an email automation protocol for sign-ups, event attendees, and supporters",
      "Automating member onboarding on Discord",
    ],
  },
  {
    title: "Digital Marketing",
    description:
      "You enjoy communicating big ideas clearly and learning what inspires people to take action. You will test messaging and branding, with the goal of expanding our digital reach.",
    activities: [
      "Refining our brand marketing strategy",
      "Designing and executing our digital marketing strategy",
      "Designing materials like business cards, banners, and lawn signs",
    ],
  },
  {
    title: "Policy & Coalitions",
    description:
      "You enjoy diving deep into policy and AI safety. You're good at putting yourself in other people's shoes. You enjoy building relationships, with the goal of building coalitional support for Sapiens First's campaigns nationally.",
    activities: [
      "Crafting achievable campaign objectives",
      "Collaborating with other movements like YDSA and the Sunrise Movement",
      "Reaching out and building relationships with mainstream orgs like the ACLU",
    ],
  },
];
const roleColors = [
  "before:bg-coral",
  "before:bg-brand-blue",
  "before:bg-brand-purple",
  "before:bg-brand-pink",
];

export default function Page() {
  return (
    <>
      <main>
        <SplitHero>
          <HeroCopy>
            <Badge tone="ink" className="mb-5">
              Fellowship · Rolling Cohorts
            </Badge>
            <Heading
              as="h1"
              size="display"
              className="relative z-2 max-w-xs sm:max-w-md lg:max-w-xl"
            >
              Become a <span className="marker">Fellow.</span>
            </Heading>
            <HeroLede>
              As a Fellow, you&apos;ll get hands-on experience, mentorship, and
              play a key role in our movement.
            </HeroLede>
            <div className="relative z-2 mb-7 flex flex-wrap gap-2">
              <Badge tone="outline">Rolling admissions</Badge>
              <Badge tone="outline">12 weeks</Badge>
              <Badge tone="outline">3–5 hrs / week</Badge>
              <Badge tone="outline">Volunteer</Badge>
            </div>
            <InterestForm interest="fellowship" />
            <HeroLede className="text-ink italic">
              You&apos;ll work directly with the founder and a growing team of
              Fellows from across the country.
            </HeroLede>
          </HeroCopy>
          <HeroCollage
            posters={[
              <>
                Join the
                <br />
                fellowship
              </>,
              <>
                Be the
                <br />
                change
              </>,
            ]}
          />
        </SplitHero>
        <Section
          tone="clear"
          spacing="none"
          className={"border-b-2 border-ink bg-ink p-0 max-sm:scroll-mt-20"}
        >
          <div className="grid grid-cols-4 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {facts.map((fact, index) => (
              <div
                className={cn(
                  "flex min-h-48 flex-col justify-between border-white/18 px-6 py-7 text-white max-sm:min-h-0 max-sm:px-5 max-sm:py-6",
                  factBorders[index],
                )}
                key={fact.label}
              >
                <strong
                  className={cn(
                    "font-display text-3xl leading-none font-extrabold uppercase max-sm:text-4xl xl:text-4xl",
                    fact.color,
                  )}
                >
                  {fact.value}
                </strong>
                <span className="text-base font-bold tracking-wide text-white uppercase">
                  {fact.label}
                </span>
              </div>
            ))}
          </div>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            section,
            "bg-white",
          )}

          id="about"
        >
          <Container className="grid grid-cols-2 items-start gap-16 max-lg:grid-cols-1">
            <div>
              <Badge tone="coral">About</Badge>
              <Heading size="sm" className={cn(h2)}>
                We imagine tech that serves the{" "}
                <span className="ink-underline ink-underline-brand-blue">
                  common good.
                </span>
              </Heading>
              <Text size="lg" className="mx-0 mt-6 mb-0 max-w-md">
                Our mission is to achieve revolutionary political change for
                technology before the arrival of superintelligence.
              </Text>
              <Button asChild variant="link" className="mt-4">
                <Link href="/learn">Learn more →</Link>
              </Button>
            </div>
            <div className="relative min-h-100 overflow-hidden border-2 border-ink bg-paper max-lg:min-h-80">
              <div className="absolute top-1/2 left-1/2 size-55 -translate-1/2 rounded-full bg-coral shadow-[14px_-12px_0_var(--color-brand-yellow),-14px_14px_0_var(--color-brand-blue)]"></div>
              <div className={cn(artTag, "top-[10%] left-[6%] -rotate-3")}>
                Political change
              </div>
              <div className={cn(artTag, "top-[20%] right-[6%] rotate-3")}>
                AI safety
              </div>
              <div className={cn(artTag, "bottom-[12%] left-[10%] rotate-2")}>
                Democracy
              </div>
            </div>
          </Container>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            section,
            "bg-paper",
          )}

          id="about-you"
        >
          <FunLayer>
            <Doodle className="top-[8%] left-[5%] -rotate-8 text-ink">
              <Bird />
            </Doodle>
            <Doodle className="top-[16%] left-[13%] scale-70 rotate-6 text-ink">
              <Bird />
            </Doodle>
            <Doodle className="right-[6%] bottom-[12%] w-14 text-brand-yellow">
              <Moon size={56} />
            </Doodle>
          </FunLayer>
          <Container className="grid grid-cols-2 items-start gap-16 max-lg:grid-cols-1">
            <div>
              <Badge tone="yellow">About you</Badge>
              <Heading size="sm" className={cn(h2)}>
                We&apos;re looking for people who{" "}
                <span className="ink-underline ink-underline-brand-yellow">
                  care deeply.
                </span>
              </Heading>
              <p className="mt-6 font-semibold text-ink italic">
                We look for enthusiasm, dedication, and a desire to grow.
              </p>
            </div>
            <FocusList
              items={[
                { title: "Care deeply about technology and society" },
                {
                  title: "Are inspired by activism as a tool for social change",
                },
                { title: "Can work consistently for 3-5 hours a week" },
              ]}
            />
          </Container>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            section,
            "bg-white",
          )}

          id="roles"
        >
          <Container>
            <Badge tone="coral">Roles</Badge>
            <Heading size="sm" className={cn(h2)}>
              Four{" "}
              <span className="ink-underline ink-underline-brand-purple">
                workstreams,
              </span>{" "}
              one movement.
            </Heading>
            <Text size="lg" className="mt-6 max-w-lg">
              We are currently looking for people to work on four primary
              workstreams.
            </Text>
            <Accordion
              type="multiple"
              defaultValue={[roles[0].title]}
              className="mt-11 border-t-2 border-ink"
            >
              {roles.map((role, index) => (
                <AccordionItem
                  className="relative border-b-2 border-ink"
                  key={role.title}
                  value={role.title}
                >
                  <AccordionTrigger
                    icon={
                      <span
                        className="absolute top-7 right-5.5 grid size-5.5 place-items-center border-2 border-ink text-sm font-black after:content-['+'] group-aria-expanded/accordion-trigger:after:content-['–'] max-sm:top-5.5 max-sm:right-4.5"
                        aria-hidden="true"
                      />
                    }
                    className={cn(
                      "relative flex-wrap items-baseline justify-between gap-x-6 gap-y-4 pt-6 pr-11 pb-6 pl-5 max-sm:pt-5 max-sm:pr-10 max-sm:pb-5 max-sm:pl-4",
                      "before:absolute before:inset-y-0 before:left-0 before:w-2 before:content-['']",
                      roleColors[index % roleColors.length],
                    )}
                  >
                    <span className="pl-3.5 font-display text-2xl font-extrabold tracking-normal uppercase max-sm:pl-2.5 max-sm:text-xl xl:text-4xl">
                      {role.title}
                    </span>
                    <span className="border-2 border-ink px-2 py-1 text-xs font-black tracking-wider whitespace-nowrap uppercase">
                      Remote-friendly
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pt-0 pr-5 pb-8 pl-11 max-sm:pr-4 max-sm:pb-6 max-sm:pl-8">
                    <p className="max-w-3xl text-base leading-normal font-medium">
                      {role.description}
                    </p>
                    <span className="mx-0 mt-5 mb-2.5 block text-xs font-black tracking-widest text-coral-dark uppercase">
                      Example activities
                    </span>
                    <ul className="m-0 flex list-none flex-col gap-2 p-0">
                      {role.activities.map((activity) => (
                        <li
                          className="relative pl-4 text-base leading-normal font-semibold before:absolute before:left-0 before:text-ink before:opacity-50 before:content-['–']"
                          key={activity}
                        >
                          {activity}
                        </li>
                      ))}
                    </ul>
                    {role.note && (
                      <p className="mt-4 max-w-3xl font-semibold text-ink italic">
                        {role.note}
                      </p>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Container>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            section,
            "bg-paper",
          )}

          id="benefits"
        >
          <FunLayer>
            <Doodle className="top-[20%] right-[10%] rotate-8 text-ink">
              <Bird />
            </Doodle>
            <Doodle className="right-[4%] bottom-[16%] w-3.5 -rotate-10 text-coral">
              <Star size={14} />
            </Doodle>
          </FunLayer>
          <Container className="grid grid-cols-2 items-start gap-16 max-lg:grid-cols-1">
            <div>
              <Badge tone="coral">Benefits</Badge>
              <Heading size="sm" className={cn(h2)}>
                What you{" "}
                <span className="ink-underline ink-underline-brand-blue">
                  receive.
                </span>
              </Heading>
            </div>
            <div>
              <Text size="lg" className="mx-0 mt-6 mb-0 max-w-xl">
                This is a volunteer program, but we provide support (travel,
                meals) for in-person activities, and will reimburse
                organizational expenses. Strong fellows may be invited to extend
                after the initial term.
              </Text>
            </div>
          </Container>
        </Section>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            section,
            "bg-white",
          )}

          id="faq"
        >
          <Container>
            <Badge tone="coral">FAQ</Badge>
            <Heading size="sm" className={cn(h2)}>
              Questions,{" "}
              <span className="ink-underline ink-underline-brand-purple">
                answered.
              </span>
            </Heading>
            <Faq open={1}>
              <FaqItem number={1} question={<>What is the Fellowship?</>}>
                <p>
                  Each Fellow will own a priority project, and sync with a team
                  working on a similar project. There&apos;ll also be
                  programming to connect, learn about social change, politics,
                  and hang out.
                </p>
              </FaqItem>
              <FaqItem number={2} question={<>Why join the Fellowship?</>}>
                <ul>
                  <li>
                    Be a founding member of the movement to save the future of
                    humanity
                  </li>
                  <li>
                    Build skills like strategic analysis, project planning, and
                    leadership
                  </li>
                  <li>Make professional connections in AI safety / policy</li>
                  <li>Have fun!</li>
                </ul>
              </FaqItem>
              <FaqItem
                number={3}
                question={<>What does the process look like?</>}
              >
                <ol>
                  <li>
                    Express interest at{" "}
                    <Button asChild variant="link">
                      <Link href="#signup">sapiensfirst.org/fellowship</Link>
                    </Button>
                  </li>
                  <li>
                    Meet with the Executive Director to discuss your interests
                  </li>
                  <li>
                    Receive an initial priority project. Accept by signing the
                    Fellowship agreement.
                  </li>
                  <li>Join the Discord and get started!</li>
                </ol>
              </FaqItem>
              <FaqItem
                number={4}
                question={
                  <>
                    What does the program look like week by week, month by
                    month?
                  </>
                }
              >
                <div className="mb-3.5">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Activity</TableHead>
                        <TableHead>Content</TableHead>
                        <TableHead>Timing</TableHead>
                        <TableHead>Priority</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell>Department Sync</TableCell>
                        <TableCell>
                          {
                            "Synchronous meeting or written memo sharing progress & reflections on your project"
                          }
                        </TableCell>
                        <TableCell>Weekly or biweekly (45 min)</TableCell>
                        <TableCell>Required</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>1-1s with Rohan</TableCell>
                        <TableCell>
                          Chat about the movement, strategy, or future project
                          direction
                        </TableCell>
                        <TableCell>Weekly or biweekly (30 min)</TableCell>
                        <TableCell>Required</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>General Meetings</TableCell>
                        <TableCell>
                          Discussions with Fellows about social change,
                          leadership, and your current work.
                        </TableCell>
                        <TableCell>Tuesdays, 6:30–7:30pm PT</TableCell>
                        <TableCell>Optional</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell>Socials in SF / Oakland</TableCell>
                        <TableCell>Bowling, karaoke, or pizza</TableCell>
                        <TableCell>Monthly or spontaneous</TableCell>
                        <TableCell>Optional</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
                <p>By week, the program will roughly be:</p>
                <ul>
                  <li>
                    <strong>Weeks 1–2:</strong> Research, strategy, create
                    success metrics
                  </li>
                  <li>
                    <strong>Weeks 3–5:</strong> Design &amp; build a prototype
                  </li>
                  <li>
                    <strong>Weeks 6–9:</strong> Iterate and evolve the prototype
                  </li>
                  <li>
                    <strong>Weeks 10–12:</strong> Document and present
                  </li>
                </ul>
              </FaqItem>
            </Faq>
          </Container>
        </Section>
      </main>
    </>
  );
}
