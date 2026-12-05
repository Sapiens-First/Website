import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Link from "next/link";
import CircleHeroArt from "./circle-hero-art";
import { Container } from "@/components/layout/container";
import { Faq, FaqItem } from "@/components/blocks/faq";
import {
  SplitHero,
  HeroCopy,
  HeroLede,
  FocusList,
} from "@/components/blocks/split-section";
import { cn } from "@/lib/cn";
import InterestForm from "@/components/members/interest-form";
import { Badge } from "@/components/ui/badge";
import { Text } from "@/components/ui/text";

export const metadata: Metadata = pageMetadata({
  title: "Start a Local Group",
  description:
    "Create a local home for action on Big Tech and democracy. Start a local group with mentorship, shared leadership, and a three-month commitment.",
  path: "/circle",
});

const h2 = "mt-5 text-4xl lg:text-5xl xl:text-6xl max-sm:text-5xl";
const section =
  "relative overflow-hidden border-b-2 border-ink py-24 max-sm:py-14";
const grid =
  "grid grid-cols-2 items-start gap-16 max-lg:grid-cols-1 max-sm:gap-9";

const steps = [
  {
    title: "Register your interest",
    color: "text-coral-dark",
    text: "Leave your email and we’ll follow up about starting a local group and getting support from the team.",
  },
  {
    title: "Invite your friends",
    color: "text-brand-blue",
    text: "Start with people who care about the issue and can share the work. Two friends is a good starting point, not a requirement. You can find your people along the way.",
  },
  {
    title: "Plan your first gathering",
    color: "text-brand-purple",
    text: "Pick a time and a welcoming place: a library, park, classroom, or someone’s home. Make space to connect, then choose one thing you’d like to do together.",
  },
];

const leadership = [
  {
    title: "Help someone take their first step",
    text: "Invite a member to host a gathering, welcome someone new, or try an idea they care about. Give them encouragement and room to make it their own.",
  },
  {
    title: "Build it together",
    text: "Share the work as people find their feet. A group gets stronger when more people feel able to contribute and lead.",
  },
  {
    title: "Pass it on",
    text: "You can get a group going, help someone else grow into leading it, then hand it over. The community you helped build can keep going when you step back.",
  },
];

export default function Page() {
  return (
    <>
      <main>
        <SplitHero>
          <HeroCopy>
            <Badge tone="ink" className="mb-5">
              Local people. Shared purpose.
            </Badge>
            <Heading
              as="h1"
              size="display"
              className="relative z-2 max-w-xs sm:max-w-md lg:max-w-xl"
            >
              Start a local <span className="marker">group.</span>
            </Heading>
            <HeroLede>
              Create a home for action on Big Tech and democracy.
            </HeroLede>
            <div
              className="relative z-2 mb-7 flex flex-wrap gap-2"
              aria-label="Time commitment"
            >
              <Badge tone="outline">3–5 hours a week</Badge>
              <Badge tone="outline">try for 3 months</Badge>
            </div>
            <InterestForm interest="start-a-circle" />
            <p className="relative z-2 mx-0 mt-3.5 mb-0 max-w-lg text-sm font-medium text-ink italic">
              Start with a conversation. Expressing interest doesn’t commit you
              to running a group.
            </p>
          </HeroCopy>
          <CircleHeroArt />
        </SplitHero>
        <Section
          tone="clear"
          spacing="none"
          className={cn(
            "border-b-2 border-ink max-sm:scroll-mt-20",
            section,
            "bg-paper",
          )}

          id="why"
        >
          <Container className={grid}>
            <div>
              <Badge tone="yellow">What you get</Badge>
              <Heading size="sm" className={cn(h2)}>
                Find your people.
                <br />
                <span className="ink-underline ink-underline-brand-yellow">
                  Make a difference.
                </span>
              </Heading>
              <Text size="lg" className="mx-0 mt-6 mb-0 max-w-xl">
                A local group is a small team of neighbors with a shared
                purpose. It’s a place to turn concern about technology into
                connection, learning, and action.
              </Text>
            </div>
            <FocusList
              items={[
                {
                  title: "A voice in the future of tech",
                  text: "Bring your community’s concerns into a wider movement. Help shape campaigns and build public pressure for technology that serves people.",
                },
                {
                  title: "Mentorship and guidance",
                  text: "Get support from the Sapiens First Global team and advice from other people starting local groups. You don’t have to figure it all out alone.",
                },
                {
                  title: "Leadership skills, built by doing",
                  text: "Learn to bring people together, facilitate a good conversation, and turn an idea into a plan. Help others take on responsibility as you go.",
                },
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

          id="getting-started"
        >
          <Container>
            <Badge tone="blue">Getting started</Badge>
            <Heading size="sm" className={cn(h2)}>
              Start small. Build together.
            </Heading>
            <ol className="mx-0 mt-11 mb-0 grid list-none grid-cols-3 gap-8 p-0 max-sm:grid-cols-1 max-sm:gap-7">
              {steps.map((step, index) => (
                <li className="border-t-3 border-ink pt-6" key={step.title}>
                  <span
                    className={cn(
                      "font-display text-5xl leading-none font-extrabold",
                      step.color,
                    )}
                    aria-hidden="true"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Heading
                    as="h3"
                    size="xs"
                    className="mx-0 mt-4 mb-3 font-body leading-normal font-bold tracking-normal normal-case"
                  >
                    {step.title}
                  </Heading>
                  <p className="m-0 text-base leading-relaxed">{step.text}</p>
                </li>
              ))}
            </ol>
          </Container>
        </Section>
        <Section
          tone="ink"
          spacing="none"
          className="px-0 py-20 text-white max-sm:scroll-mt-20 max-sm:py-14"

          id="shared-leadership"
        >
          <Container className={grid}>
            <div>
              <Badge tone="yellow">Room for everyone to lead</Badge>
              <Heading size="sm" className={cn(h2)}>
                Start a group.
                <br />
                Grow more leaders.
              </Heading>
              <Text size="lg" className="mx-0 mt-6 mb-0 max-w-lg text-white">
                We’re building a movement with abundant leadership. Starting a
                local group means helping others find their confidence, bring
                their ideas, and take the lead alongside you.
              </Text>
            </div>
            <ul className="m-0 list-none border-t border-paper/40 p-0">
              {leadership.map((item) => (
                <li
                  className="border-b border-paper/40 px-0 py-5"
                  key={item.title}
                >
                  <strong className="mb-1.5 block text-lg text-brand-yellow">
                    {item.title}
                  </strong>
                  <span className="text-base leading-relaxed">{item.text}</span>
                </li>
              ))}
            </ul>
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
            <Badge tone="purple">FAQ</Badge>
            <Heading size="sm" className={cn(h2)}>
              Before you{" "}
              <span className="ink-underline ink-underline-brand-yellow">
                begin.
              </span>
            </Heading>
            <Faq open={1}>
              <FaqItem
                number={1}
                question={<>How much time am I committing?</>}
              >
                <p>
                  Starting a local group takes about{" "}
                  <strong>3–5 hours a week</strong>, with an initial commitment
                  of <strong>three months</strong>. After that, you decide
                  whether to continue every six months.
                </p>
                <p>
                  Keep the first few months manageable: bring people together,
                  share the work, and find a rhythm that fits your life.
                </p>
              </FaqItem>
              <FaqItem
                number={2}
                question={<>Do I need experience or a group already?</>}
              >
                <p>
                  No. You can learn as you go, with mentorship and guidance from
                  Sapiens First Global and other local group organizers.
                  Bringing two reliable friends is recommended, but you can
                  start without them.
                </p>
              </FaqItem>
              <FaqItem
                number={3}
                question={
                  <>Does my group have to organize protests or advocacy?</>
                }
              >
                <p>
                  No. You can host a space for thoughtful conversation about
                  technology and democracy. Building trust and connection is a
                  worthwhile place to begin.
                </p>
                <p>
                  Choose a format that fits your community. You can explore
                  advocacy together when it feels right.
                </p>
              </FaqItem>
              <FaqItem
                number={4}
                question={<>What might a local group do week to week?</>}
              >
                <p>
                  For a group focused on advocacy, we suggest three simple
                  habits:
                </p>
                <ul>
                  <li>
                    <strong>Meet regularly.</strong> Make gatherings welcoming,
                    meaningful, and easy to participate in.
                  </li>
                  <li>
                    <strong>Invite new people.</strong> Choose one repeatable
                    way to reach them, such as personal invitations, local
                    outreach, or door-knocking.
                  </li>
                  <li>
                    <strong>Work toward a shared goal.</strong> You might invite
                    people to sign a campaign’s open letter, then join your next
                    meeting.
                  </li>
                </ul>
                <p>
                  Start with what your group can sustain. You can add activities
                  as more people take on roles.
                </p>
              </FaqItem>
              <FaqItem
                number={5}
                question={<>Can we propose our own campaign?</>}
              >
                <p>
                  Yes. You can join a{" "}
                  <Link href="/campaigns">priority campaign</Link> or propose a
                  different campaign that falls within{" "}
                  <Link href="/about">Sapiens First’s focus areas</Link>. Bring
                  your idea to the Global team so you can explore how it fits
                  and what support would help.
                </p>
              </FaqItem>
              <FaqItem
                number={6}
                question={<>Can I start a group and hand it over later?</>}
              >
                <p>
                  Yes. You can start a group, help others gain confidence, and
                  hand it over when someone is ready to take the lead. You might
                  stay involved as a member or step back.
                </p>
                <p>
                  Share opportunities to lead from the beginning. When you’re
                  ready to move on, talk with your group and the Global team
                  about a handover. Helping someone else become a leader is a
                  lasting contribution to the movement.
                </p>
              </FaqItem>
              <FaqItem
                number={7}
                question={<>Can a local group grow into something bigger?</>}
              >
                <p>
                  Yes. As membership grows, a local group can move through four
                  sizes:
                </p>
                <ul>
                  <li>
                    <strong>Circle:</strong> up to 10 members
                  </li>
                  <li>
                    <strong>Hub:</strong> up to 50 members
                  </li>
                  <li>
                    <strong>Chapter:</strong> up to 150 members
                  </li>
                  <li>
                    <strong>Alliance:</strong> up to 500 members
                  </li>
                </ul>
                <p>
                  As more people grow into leadership, your group can take on
                  more together. Staying small is fine, too: growth should serve
                  your community and the work you want to do together.
                </p>
              </FaqItem>
            </Faq>
          </Container>
        </Section>
      </main>
    </>
  );
}
