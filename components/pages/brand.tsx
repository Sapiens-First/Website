import { Merriweather } from "next/font/google";
import Image from "next/image";
import type { ReactNode } from "react";
import flameLogo from "@/public/favicons/android-chrome-512x512.png";
import { Heading } from "@/components/shared/heading";
import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-merriweather",
  display: "swap",
});

const toc = [
  ["sixty", "Brand in 60 seconds"],
  ["look", "Look"],
  ["sound", "Sound"],
  ["make", "Make something"],
  ["downloads", "Downloads and AI prompts"],
] as const;

export const postPrompt = `Make a public-facing Sapiens First post. Simplest register: a neighbor, joyful courage, one ask, one fact.
Look: paper #FFFDF5, ink #18251F, square corners. At most one emphasis color, coral #FF7870 or yellow #FFC928. Headlines in Barlow Condensed, extra bold, uppercase. Body in DM Sans. The real flame is #CD551D. Never redraw it.
Models: "Fight for our future." "Tell Becerra: freeze frontier AI." "1 email + 4 calls · about 10 minutes."
Do not generate an image yet. Whether generated images may show realistic people, stay abstract, or stay off the post is open. Do not choose, and do not treat this pause as the choice. Use type, or a photo of people who agreed.
Do not apply a motion length, a serial comma rule, or an AI disclosure sentence. Those are open decisions too.
Avoid: leverage, utilize, stakeholders, cutting-edge, raise awareness, make a difference, your voice matters, catastrophic, too late, the end of humanity. No glowing brains, robots, holograms, blobs, or pills.`;

export const docPrompt = `Set a Sapiens First doc, PDF, or memo in Merriweather. The title is ink #18251F, 22pt bold. Section headings are red #B53236, 16pt regular. The title is not red. White page. Links are #1155CC and underlined. No sans-serif faces. No uppercase headings.`;

export const checkPrompt = `Check this Sapiens First draft. Answer yes or no. Do not rewrite someone's words. Suggest a fix only.
1. Canvas. Paper, ink, square corners, the accent cap for that surface, the real flame if a logo is there, and nothing looping on its own.
2. People. A real photo of people who agreed, or type only. Do not treat a generated scene as allowed.
3. Voice. The right register. Plain words. None of the avoid-list language, including "too late."
4. Ask. One action, verb first, with the effort if it is known.
5. Facts. Every claim has a source. Nothing invented. Nothing personal about someone who did not agree.
Do not fail a serial comma, a missing AI disclosure sentence, or a motion timing. Those choices are open.`;

const avoid = [
  [
    "Corporate",
    "leverage, utilize, stakeholders, robust, seamless, delve, cutting-edge, game-changer, unlock, empower",
  ],
  [
    "Generic",
    "raise awareness, make a difference, your voice matters, be the change, together we can",
  ],
  ["Doom", "catastrophic, too late, the end of humanity"],
] as const;

export function Swatch({
  name,
  hex,
  note,
  className,
}: {
  name: string;
  hex: string;
  note: string;
  className: string;
}) {
  return (
    <Card tone="subtle" size="sm" className="flex-row items-center">
      <span
        className={cn("size-14 shrink-0 border border-border", className)}
        aria-hidden="true"
      />
      <span className="min-w-0">
        <Text as="span" size="sm" className="block font-bold">
          {name}
        </Text>
        <Text as="span" size="sm" className="block">
          {hex}
        </Text>
        <Text as="span" size="caption" tone="muted" className="block">
          {note}
        </Text>
      </span>
    </Card>
  );
}

function Rules({ items }: { items: readonly string[] }) {
  return (
    <ol className="flex list-decimal flex-col gap-2 pl-5">
      {items.map((item) => (
        <li key={item}>
          <Text as="span" size="base">
            {item}
          </Text>
        </li>
      ))}
    </ol>
  );
}

function Pair({ good, bad }: { good: string; bad: string }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Card tone="subtle" size="sm">
        <Eyebrow tone="plain">Do</Eyebrow>
        <Text size="base">{good}</Text>
      </Card>
      <Card tone="subtle" size="sm">
        <Eyebrow>Don&apos;t</Eyebrow>
        <Text size="base">{bad}</Text>
      </Card>
    </div>
  );
}

function LookBlock({
  id,
  kicker,
  title,
  visual,
  rules,
  good,
  bad,
  extra,
}: {
  id: string;
  kicker: string;
  title: string;
  visual: ReactNode;
  rules: readonly string[];
  good: string;
  bad: string;
  extra?: ReactNode;
}) {
  return (
    <article id={id} className="flex scroll-mt-32 flex-col gap-4">
      <Eyebrow tone="muted">{kicker}</Eyebrow>
      <Heading as="h3" size="sm">
        {title}
      </Heading>
      {visual}
      <Rules items={rules} />
      <Pair good={good} bad={bad} />
      {extra}
    </article>
  );
}

function Recipe({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <article id={id} className="flex scroll-mt-32 flex-col gap-3">
      <Heading as="h3" size="sm">
        {title}
      </Heading>
      {children}
    </article>
  );
}

function Prompt({ title, body }: { title: string; body: string }) {
  return (
    <Card tone="subtle" size="sm">
      <Eyebrow>{title}</Eyebrow>
      <pre className="font-body text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
        {body}
      </pre>
    </Card>
  );
}

export function BrandGuide() {
  return (
    <main className={merriweather.variable}>
      <Section id="contents" spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-6">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>House style</Eyebrow>
            <Heading as="h1" size="lg">
              Brand guidelines
            </Heading>
            <Text size="lead">
              A calm paper page, and a neighbor who is ready to act.
            </Text>
          </div>
          <nav aria-label="Table of contents">
            <ol className="flex list-none flex-col border-t border-border">
              {toc.map(([id, label], index) => (
                <li key={id} className="border-b border-border">
                  <a
                    href={`#${id}`}
                    className={cn(
                      buttonVariants({ variant: "link", size: "sm" }),
                      "h-auto w-full justify-start py-3 text-left",
                    )}
                  >
                    {index + 1}. {label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </Container>
      </Section>

      <Section id="sixty" spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-8">
          <Heading as="h2" size="md">
            Brand in 60 seconds
          </Heading>
          <div className="grid gap-3 md:grid-cols-3">
            <Card size="sm">
              <Eyebrow>1. Look</Eyebrow>
              <Text size="base">
                Paper, ink, coral, and yellow. Square corners. The real flame
                only.
              </Text>
            </Card>
            <Card size="sm">
              <Eyebrow>2. Sound</Eyebrow>
              <Text size="base">
                Public-facing is the simplest: one person, one ask, one fact.
              </Text>
            </Card>
            <Card size="sm">
              <Eyebrow>3. Check</Eyebrow>
              <Text size="base">
                Five questions, then stop. Four choices below are still open.
                They are not rules.
              </Text>
            </Card>
          </div>
          <div className="flex flex-col gap-3">
            <Heading as="h3" size="sm">
              Three registers
            </Heading>
            <Text size="base">
              Pick one register for the piece. Do not mix them.
            </Text>
            <div className="grid gap-3 md:grid-cols-3">
              <Card tone="subtle" size="sm">
                <Eyebrow>Public-facing</Eyebrow>
                <Text size="base">
                  The simplest. Posts, pages, and newsletters.
                </Text>
              </Card>
              <Card tone="subtle" size="sm">
                <Eyebrow>Donor-facing</Eyebrow>
                <Text size="base">
                  Pretty simple, with more metrics and impact.
                </Text>
              </Card>
              <Card tone="subtle" size="sm">
                <Eyebrow>Expository</Eyebrow>
                <Text size="base">This guide and internal docs.</Text>
              </Card>
            </div>
          </div>
          <Button variant="primary" asChild>
            <a href="#instagram">Make an Instagram post</a>
          </Button>
        </Container>
      </Section>

      <Section
        id="look"
        spacing="compact"
        className="scroll-mt-32"
        tone="muted"
      >
        <Container width="content" className="flex flex-col gap-12">
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="h2" size="md">
              Look
            </Heading>
            <Text size="base">
              One canvas. Few colors. Still pages. Energy comes from people, a
              headline, and one accent.
            </Text>
          </div>

          <LookBlock
            id="color"
            kicker="Color"
            title="Paper, ink, coral, yellow"
            visual={
              <ul className="grid list-none gap-3 sm:grid-cols-2">
                <li>
                  <Swatch
                    name="Paper"
                    hex="#FFFDF5"
                    note="The page and the graphic."
                    className="bg-background"
                  />
                </li>
                <li>
                  <Swatch
                    name="Ink"
                    hex="#18251F"
                    note="Text and strong borders."
                    className="bg-foreground"
                  />
                </li>
                <li>
                  <Swatch
                    name="Coral"
                    hex="#FF7870"
                    note="The primary action. Ink sits on it."
                    className="bg-coral"
                  />
                </li>
                <li>
                  <Swatch
                    name="Yellow"
                    hex="#FFC928"
                    note="The highlight. Ink sits on it."
                    className="bg-yellow"
                  />
                </li>
              </ul>
            }
            rules={[
              "Build the surface from paper and ink.",
              "Coral is the primary action. Yellow is the highlight. Use at most one primary and one supporting accent in a view.",
              "Never set text in coral, yellow, or teal.",
            ]}
            good="An ink headline and one coral Join button."
            bad="Yellow, blue, purple, and pink blocks in one section."
            extra={
              <div className="flex flex-col gap-3">
                <Heading as="h4" size="title">
                  Special uses
                </Heading>
                <Text size="base">
                  Red #B53236 is for emphasis, eyebrows, and link hover. In a
                  doc or a newsletter it colors section headings only, never the
                  title. Type shows that split.
                </Text>
                <Text size="base">
                  Teal #00A878 is success only. Blue #1678EE is for a chart or
                  an illustration, not for UI and not for text. Navy #16344A is
                  a dark block or a chart series. Flame #CD551D is the logo
                  only.
                </Text>
                <Text size="base">
                  White #FFFFFF, muted #FFF3D6, border #DBD7C7, and muted text
                  #59665E are structure, not extra accents.
                </Text>
              </div>
            }
          />

          <LookBlock
            id="type"
            kicker="Type"
            title="Two voices, on purpose"
            visual={
              <Card tone="subtle" size="sm" className="gap-4">
                <div>
                  <Eyebrow tone="muted">Web and social</Eyebrow>
                  <Heading as="p" size="sm">
                    Fight for our future.
                  </Heading>
                  <Text size="base">Tell Becerra: freeze frontier AI.</Text>
                </div>
                <div className={styles.docs}>
                  <Eyebrow tone="muted">Title, ink</Eyebrow>
                  <p className={styles.docsTitle}>Freeze frontier AI</p>
                  <Eyebrow>Section heading, red</Eyebrow>
                  <p className={styles.docsH1}>What to do</p>
                </div>
              </Card>
            }
            rules={[
              "Web, social, and events: Barlow Condensed 800 for headlines, DM Sans for body. Write the headline in sentence case. The design sets it in uppercase.",
              "Public newsletters: Merriweather, Georgia, Times New Roman, serif.",
              "Docs, PDFs, memos, and newsletters: the title is ink. Section headings are red. Red is not the title.",
            ]}
            good="A newsletter in Georgia, with ink underlined links and one square coral button."
            bad="A newsletter in Barlow Condensed, with blue links and rounded buttons."
          />

          <LookBlock
            id="motion"
            kicker="Motion"
            title="Still until someone acts"
            visual={
              <Card tone="subtle" size="sm" className="items-start">
                <Text size="base">The page does not move on its own.</Text>
                <span
                  className={buttonVariants({ variant: "primary", size: "sm" })}
                >
                  Join
                </span>
              </Card>
            }
            rules={[
              "Motion answers the user. No drifting blobs, and no looping decoration.",
              "Respect prefers-reduced-motion. The content stays visible with motion off.",
            ]}
            good="A button responds when someone uses it. A page may reveal once."
            bad="Drifting blobs, twinkling, or a loop that runs on its own."
            extra={
              <Text size="base">
                How long a move may last is an open decision, not a rule. See
                Downloads.
              </Text>
            }
          />

          <LookBlock
            id="logo"
            kicker="Logo"
            title="The real flame"
            visual={
              <div className="w-max border border-border bg-background p-6">
                <Image
                  src={flameLogo}
                  alt="Sapiens First flame"
                  width={96}
                  height={96}
                  sizes="96px"
                  className="size-24"
                />
              </div>
            }
            rules={[
              "Use the real flame, #CD551D. Never redraw, recolor, or generate it.",
              "Never use the dinosaur logo.",
              "Leave clear space of at least one quarter of the flame height. On a photo or a dark ground, set the flame on a paper or white panel.",
            ]}
            good="The real flame on paper, with clear space around it."
            bad="A redrawn, recolored, or stretched flame."
          />

          <LookBlock
            id="photos"
            kicker="Photos"
            title="Real people, real light"
            visual={
              <Card className="w-full max-w-sm gap-3">
                <Eyebrow>Photograph</Eyebrow>
                <Text size="base">
                  Diverse, everyday people doing something together, in
                  daylight. Not a generated scene.
                </Text>
              </Card>
            }
            rules={[
              "Show diverse, everyday people doing something together, in natural light.",
              "Use a photograph only of people who agreed to be shown.",
              "One message, readable when the image is small. No stock-photo polish.",
            ]}
            good="Organizers planning together on a campus, in daylight."
            bad="A glowing brain, a robot handshake, or a grim figure in the dark."
            extra={
              <Text size="base">
                Generated images are a separate choice, and it is open. See
                Downloads. Do not fill that gap from this rule.
              </Text>
            }
          />
        </Container>
      </Section>

      <Section id="sound" spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="h2" size="md">
              Sound
            </Heading>
            <Text size="base">
              The lines below are public-facing, the simplest register. The
              three registers are defined in Brand in 60 seconds.
            </Text>
          </div>
          <ol className="flex list-decimal flex-col gap-4 pl-5">
            {[
              "Ordinary people, joyful courage. Write as neighbors, parents, students, and workers. Be bold and hopeful, never gloomy.",
              "Human stakes, and one ask. Name a person, a place, a bill, or a number. Start the ask with a verb. A button is two to four words, never Click here. Show the effort when you know it.",
              "Plain words, point first. A sentence a neighbor would say aloud. Use a period instead of an em dash. Headlines are sentence case, about ten words, and they say the point or the ask.",
              "Self, us, now. Why it matters to one person, what we can win together, and why now.",
              "Credible. Every fact has a source. Be strong without insults, hype, or a claim we cannot support.",
            ].map((item) => (
              <li key={item}>
                <Text as="span" size="base">
                  {item}
                </Text>
              </li>
            ))}
          </ol>
          <div className="flex flex-col gap-3">
            <Heading as="h3" size="sm">
              Before and after
            </Heading>
            <Pair
              good="Fight for our future."
              bad="Join us in advocating for responsible AI development."
            />
            <Pair
              good="Tell Becerra: freeze frontier AI. 1 email + 4 calls · about 10 minutes."
              bad="Help us make a difference. Get involved today!"
            />
            <Pair
              good="Technology for the common good. We imagine a world where technology serves the people, not just a rich few."
              bad="Support our mission to build a better, more equitable future."
            />
          </div>
          <div className="flex flex-col gap-3">
            <Heading as="h3" size="sm">
              Words to avoid
            </Heading>
            <ul className="grid list-none gap-3 md:grid-cols-3">
              {avoid.map(([name, words]) => (
                <li key={name}>
                  <Card tone="subtle" size="sm">
                    <Eyebrow>{name}</Eyebrow>
                    <Text size="base">{words}</Text>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section
        id="make"
        spacing="compact"
        className="scroll-mt-32"
        tone="muted"
      >
        <Container width="content" className="flex flex-col gap-12">
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="h2" size="md">
              Make something
            </Heading>
            <Text size="base">
              On social, use three hashtags or fewer. One piece, one ask.
            </Text>
          </div>

          <Recipe id="newsletter" title="Newsletter">
            <div
              className={cn(
                styles.newsletter,
                "flex flex-col gap-2 border border-border p-4",
              )}
            >
              <p className={styles.newsWordmark}>Sapiens First</p>
              <Eyebrow tone="muted">Title, ink</Eyebrow>
              <p className={styles.newsTitle}>Fight for our future.</p>
              <Eyebrow>Section heading, red</Eyebrow>
              <p className={styles.newsHeading}>One thing to do</p>
              <p className={styles.newsBody}>
                Tell Becerra: freeze frontier AI. 1 email + 4 calls · about 10
                minutes.
              </p>
              <p className="mt-4">
                <span className={buttonVariants({ variant: "primary" })}>
                  Take action
                </span>
              </p>
            </div>
            <Rules
              items={[
                "One email, one ask, written as a person.",
                "Use the serif stack and the title colors from Type.",
                "One coral button with ink text. Ink underlined links, never blue. At most one yellow band. Footer has the unsubscribe link and the mailing address.",
              ]}
            />
          </Recipe>

          <Recipe id="instagram" title="Instagram">
            <Card className="aspect-square w-full max-w-sm justify-between gap-4 bg-background">
              <Image
                src={flameLogo}
                alt=""
                width={40}
                height={40}
                sizes="40px"
                className="size-10"
              />
              <Heading as="p" size="sm">
                Fight for our future.
              </Heading>
              <Text size="base">Tell Becerra: freeze frontier AI.</Text>
              <Text size="sm">1 email + 4 calls · about 10 minutes.</Text>
              <span
                className={cn(buttonVariants({ variant: "primary" }), "w-max")}
              >
                Take action
              </span>
            </Card>
            <Rules
              items={[
                "Square 1080×1080, portrait 1080×1350, or story and reel 1080×1920. Paper, ink, and one emphasis color.",
                "Never a caption with no image. Use a type card like the one above, or a photo of people who agreed. Do not add a generated image until Downloads settles that choice. The pause is not itself the decision.",
                "Caption the one ask, and write alt text in one sentence. A reel ends on a still paper frame: the flame, FIGHT FOR OUR FUTURE, and sapiensfirst.org.",
              ]}
            />
          </Recipe>

          <Recipe id="linkedin" title="LinkedIn">
            <Rules
              items={[
                "Keep it short, in Rohan's voice. Public-facing unless the note is for donors, which stays pretty simple and adds a metric and the impact.",
                "Up to 3,000 characters. Link image 1200×627 if you attach one.",
                "Do not post again within 24 hours.",
              ]}
            />
          </Recipe>

          <Recipe id="event" title="Event">
            <Rules
              items={[
                "Cover 1080×1080. Paper, ink, one emphasis color, and the real flame.",
                "Name the place, and label the time with its zone: 7:00 PM PT. Add ET when people are in more than one zone.",
                "One way to join. Write the date in full, such as December 21, 2026.",
              ]}
            />
          </Recipe>

          <Recipe id="doc" title="Doc">
            <div
              className={cn(
                styles.docs,
                "flex flex-col gap-2 border border-border p-4",
              )}
            >
              <Eyebrow tone="muted">Title, ink</Eyebrow>
              <p className={styles.docsTitle}>Freeze frontier AI</p>
              <Eyebrow>Section heading, red</Eyebrow>
              <p className={styles.docsH1}>What to do</p>
              <p className={styles.docsBody}>
                Tell Becerra: freeze frontier AI.
              </p>
            </div>
            <Rules
              items={[
                "Merriweather on a white page. Letter size, about 1 inch margins.",
                "Use the title and heading colors from Type.",
                "Links are #1155CC and underlined. No sans-serif, and no uppercase headings.",
              ]}
            />
          </Recipe>

          <article id="check" className="flex scroll-mt-32 flex-col gap-4">
            <Heading as="h3" size="sm">
              Five questions before you publish
            </Heading>
            <Text size="base">
              This is the only pre-publish check. Answer yes to all five.
            </Text>
            <Rules
              items={[
                "Canvas. Paper, ink, square corners, the accent cap for that surface, and the real flame if you use a logo.",
                "People. Real, agreed, and readable small. If you needed a generated image, you stopped, because that choice is open.",
                "Voice. The register you picked, plain words, and none of the words to avoid.",
                "Ask. One action, a verb first, and the effort if you know it.",
                "Facts. Every claim has a source. Nothing invented, and nothing personal about someone who did not agree.",
              ]}
            />
            <Text size="base">
              Publishing still waits for Rohan&apos;s own yes. Silence is not a
              yes.
            </Text>
          </article>
        </Container>
      </Section>

      <Section id="downloads" spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-8">
          <Heading as="h2" size="md">
            Downloads and AI prompts
          </Heading>
          <div id="open" className="flex scroll-mt-32 flex-col gap-4">
            <Heading as="h3" size="sm">
              Open decisions
            </Heading>
            <Text size="base">
              These are not rules. Do not apply them until they are settled.
              Each one had two written versions. The guide does not pick a
              winner.
            </Text>
            <Card tone="subtle" size="sm">
              <Eyebrow>Generated images. Open.</Eyebrow>
              <Text size="base">
                Settled beside it: never present a generated person, quote,
                event, or realistic scene as real. A generated version of
                Rohan&apos;s voice or face needs his yes each time.
              </Text>
              <Text size="base">
                Open: one prompt asks for realistic people in real places.
                Another recommendation is abstract images only. Neither is
                signed off. Do not treat either as the rule. Until then, do not
                ship a generated image, and do not treat that pause as the
                decision.
              </Text>
            </Card>
            <Card tone="subtle" size="sm">
              <Eyebrow>Motion length. Open.</Eyebrow>
              <Text size="base">
                One source caps a move at 250ms. Another allows an entrance up
                to 400ms. The guide does not choose between 250ms and 400ms.
                Still pages, and motion that answers the user, stay as written
                under Look.
              </Text>
            </Card>
            <Card tone="subtle" size="sm">
              <Eyebrow>Serial comma. Open.</Eyebrow>
              <Text size="base">
                Leaving the serial comma out of new copy is a proposal, not a
                rule. Keep quotations exact either way.
              </Text>
            </Card>
            <Card tone="subtle" size="sm">
              <Eyebrow>AI disclosure line. Open.</Eyebrow>
              <Text size="base">
                This sentence is not a required line: &quot;The words and the
                face are Rohan&apos;s. AI helps us edit.&quot;
              </Text>
            </Card>
          </div>
          <Button variant="outline" asChild>
            <a href="/favicons/android-chrome-512x512.png" download>
              Download the flame, 512px PNG
            </a>
          </Button>
          <div className="flex flex-col gap-3">
            <Prompt title="Prompt: make a public post" body={postPrompt} />
            <Prompt title="Prompt: set a doc" body={docPrompt} />
            <Prompt title="Prompt: check a draft" body={checkPrompt} />
          </div>
          <Text size="caption" tone="muted">
            Exact values, retired colors, rule codes, and agent notes are on the{" "}
            <a
              href="/brand/reference"
              className="text-link underline decoration-2 underline-offset-4"
            >
              reference page
            </a>
            .
          </Text>
        </Container>
      </Section>
    </main>
  );
}
