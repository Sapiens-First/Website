import Link from "next/link";
import { Heading } from "@/components/shared/heading";
import { Container } from "@/components/shared/container";
import { Section } from "@/components/shared/section";
import { Eyebrow, Text } from "@/components/shared/text";
import { Card } from "@/components/ui/card";
import {
  checkPrompt,
  docPrompt,
  postPrompt,
  Swatch,
} from "@/components/pages/brand";
import styles from "./brand.module.css";

const codes = [
  [
    "VIS-01",
    "Hope, held with restraint. People, headlines, and one accent. No decoration.",
  ],
  [
    "VIS-02",
    "One canvas. Paper #FFFDF5, ink #18251F, square corners, border #DBD7C7.",
  ],
  [
    "VIS-03",
    "Paper and ink do the work. At most one primary and one supporting accent. Never yellow, coral, or teal as text.",
  ],
  [
    "VIS-04",
    "Barlow Condensed and DM Sans on web, social, and events. Merriweather on docs. Newsletter serif stack on email.",
  ],
  [
    "VIS-05",
    "Still pages. No blobs and no looping decoration. Reduced motion always. The duration cap is open. See Motion sources.",
  ],
  [
    "VIS-06",
    "The real flame only, #CD551D. Never redraw it. Never use the dinosaur logo.",
  ],
  [
    "VIS-07",
    "Real people, real light. Not stock polish, glowing brains, robots, or holograms.",
  ],
  ["VOX-01", "Ordinary people, joyful courage."],
  [
    "VOX-02",
    "Human stakes, not abstractions. Name the person, place, bill, or number.",
  ],
  ["VOX-03", "Plain spoken rhythm. Short lines carry the punch."],
  ["VOX-04", "Specific actions over slogans. One piece, one ask."],
  ["VOX-05", "Self, us, now."],
  ["VOX-06", "Grounded and credible. Every fact has a source."],
  [
    "ED-01",
    "Lead with the point. Show the shape. Cut words the reader does not need.",
  ],
  [
    "ED-02",
    "Plain US English, active voice, short sentences. The serial comma is open, not a rule.",
  ],
  [
    "ED-03",
    "Headlines in sentence case, about ten words, no clickbait. A colon is fine when it names who is addressed.",
  ],
  [
    "ED-04",
    "One concrete ask, verb first. Video ends on FIGHT FOR OUR FUTURE.",
  ],
  [
    "ED-05",
    "Fit the channel. Alt text on images. No internal IDs in public copy.",
  ],
  [
    "ED-06",
    "Never present a generated person, quote, event, or realistic scene as real. The disclosure sentence is open, not a rule.",
  ],
  [
    "ED-07",
    "The guide's five questions are the check. Publishing still waits for Rohan's own yes.",
  ],
] as const;

const handbook = [
  [
    "Handbook paper",
    "#F8F3EB",
    "Retired. Use paper #FFFDF5.",
    styles.handbookPaper,
  ],
  ["Handbook ink", "#111111", "Retired. Use ink #18251F.", styles.handbookInk],
  [
    "Handbook dark ink",
    "#F3ECE1",
    "Retired. Inverse text is paper #FFFDF5.",
    styles.handbookDark,
  ],
  [
    "Handbook yellow",
    "#FFD60A",
    "Retired. Use yellow #FFC928.",
    styles.handbookYellow,
  ],
  [
    "Handbook blue",
    "#3A86FF",
    "Retired. Remove it, or use blue #1678EE only in a chart.",
    styles.handbookBlue,
  ],
  ["Handbook purple", "#8338EC", "Retired. Remove it.", styles.handbookPurple],
  ["Coral chip", "#FD978F", "Retired. Use coral #FF7870.", styles.coralChip],
  ["Sky", "#BCD8FF", "Retired. Remove it.", styles.sky],
  [
    "Handbook line",
    "#C9C1B4",
    "Retired. Use border #DBD7C7.",
    styles.handbookLine,
  ],
  [
    "Handbook soft",
    "#F0E8DC",
    "Retired. Use muted #FFF3D6.",
    styles.handbookSoft,
  ],
] as const;

const decorative = [
  [
    "Blue light",
    "#79B7FF",
    "Retired from UI, layout, and graphics.",
    "bg-blue-light",
  ],
  ["Purple", "#8B4DFF", "Retired from UI, layout, and graphics.", "bg-purple"],
  ["Pink", "#ED3B91", "Retired from UI, layout, and graphics.", "bg-pink"],
  ["Peach", "#FFD5B5", "Retired from UI, layout, and graphics.", "bg-peach"],
  ["Glow", "#FFA62B", "Retired from UI, layout, and graphics.", "bg-glow"],
  [
    "Glow soft",
    "#FFD08A",
    "Retired from UI, layout, and graphics.",
    "bg-glow-soft",
  ],
  ["Ember", "#FF5A26", "Retired from UI, layout, and graphics.", "bg-ember"],
  [
    "Discord",
    "#5865F2",
    "Allowed only inside the official Discord logo.",
    "bg-discord",
  ],
] as const;

const memoStatus = [
  [
    "Needs you",
    "#FFF5D4",
    "Bar #FFC928. Text ink or #5C3D00.",
    styles.fillNeeds,
  ],
  ["Risk", "#FFEDE5", "Bar #FF7870. Text #7A2A26.", styles.fillRisk],
  ["Done", "#E0F3E6", "Bar #00A878. Text #0A4F3A.", styles.fillDone],
  ["In progress", "#EEF3F5", "Bar #16344A. Text #16344A.", styles.fillProgress],
  ["FYI or parked", "#F3F1E8", "Bar #DBD7C7. Text #4A4F4C.", styles.fillFyi],
] as const;

const sizes = [
  [
    "Instagram square, or a Luma cover",
    "1080×1080. Luma also accepts 1024×1024.",
  ],
  ["Instagram portrait", "1080×1350"],
  ["Story, reel, vertical video", "1080×1920"],
  ["X link image", "1600×900"],
  ["LinkedIn link image", "1200×627"],
  ["Open Graph", "1200×630"],
  ["Newsletter width", "600"],
  ["YouTube thumbnail", "1280×720"],
] as const;

const avoid = [
  "Corporate and AI slop: leverage, utilize, stakeholders, robust, seamless, delve, cutting-edge, game-changer, landscape, unlock, empower, additionally, furthermore, in today's world, it's not just X, it's Y.",
  "Generic activist lines: raise awareness, make a difference, your voice matters, be the change, drive change, amplify voices, spark conversation, join the movement with no action, together we can with no plan.",
  "Policy wallpaper: major powers, civil society, governance frameworks, profound impacts, stakeholders across sectors.",
  "Doom: catastrophic, too late, the end of humanity. Do not use a live line that says the moment is too late as a model.",
] as const;

function CodeList({
  items,
}: {
  items: readonly (readonly [string, string])[];
}) {
  return (
    <ul className="flex list-none flex-col gap-3">
      {items.map(([id, body]) => (
        <li key={id}>
          <Card tone="subtle" size="sm">
            <Eyebrow>{id}</Eyebrow>
            <Text size="base">{body}</Text>
          </Card>
        </li>
      ))}
    </ul>
  );
}

export function BrandReference() {
  return (
    <main>
      <Section spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-6">
          <Link
            href="/brand"
            className="w-max text-link underline decoration-2 underline-offset-4"
          >
            Brand guidelines
          </Link>
          <Heading as="h1" size="lg">
            Reference
          </Heading>
          <Text size="base">
            Values, retired colors, rule codes, and notes for agents. The brand
            page is the guide. If a line here disagrees with that page, the
            brand page wins. Nothing on this page is a new rule.
          </Text>
        </Container>
      </Section>

      <Section
        id="codes"
        spacing="compact"
        className="scroll-mt-32"
        tone="muted"
      >
        <Container width="content" className="flex flex-col gap-4">
          <Heading as="h2" size="md">
            Rule codes
          </Heading>
          <Text size="base">
            v2 uses VIS-01 to VIS-07, VOX-01 to VOX-06, and ED-01 to ED-07.
            Older drafts used finer IDs. Cite the v2 codes.
          </Text>
          <CodeList items={codes} />
        </Container>
      </Section>

      <Section id="retired" spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-6">
          <Heading as="h2" size="md">
            Retired colors
          </Heading>
          <Text size="base">
            Do not use these in new work. The flame orange #E1561F is retired
            too. The flame stays #CD551D.
          </Text>
          <ul className="grid list-none gap-3 sm:grid-cols-2">
            <li>
              <Swatch
                name="Drive orange"
                hex="#E1561F"
                note="Retired. The flame stays #CD551D."
                className={styles.driveOrange}
              />
            </li>
            {handbook.map(([name, hex, note, className]) => (
              <li key={hex}>
                <Swatch
                  name={name}
                  hex={hex}
                  note={note}
                  className={className}
                />
              </li>
            ))}
            {decorative.map(([name, hex, note, className]) => (
              <li key={hex}>
                <Swatch
                  name={name}
                  hex={hex}
                  note={note}
                  className={className}
                />
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section
        id="memo-colors"
        spacing="compact"
        className="scroll-mt-32"
        tone="muted"
      >
        <Container width="content" className="flex flex-col gap-4">
          <Heading as="h2" size="md">
            Memo status tints
          </Heading>
          <Text size="base">
            Memos only. Yellow, coral, and teal sit on the bar, never as text.
          </Text>
          <ul className="grid list-none gap-3 sm:grid-cols-2">
            {memoStatus.map(([name, hex, note, className]) => (
              <li key={name}>
                <Swatch
                  name={name}
                  hex={hex}
                  note={note}
                  className={className}
                />
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      <Section id="sources" spacing="compact" className="scroll-mt-32">
        <Container width="content" className="flex flex-col gap-6">
          <Heading as="h2" size="md">
            Motion sources
          </Heading>
          <Text size="base">
            The sources do not agree on a ceiling, so the guide marks the length
            open. It does not choose between 250ms and 400ms.
          </Text>
          <Text size="base">
            One source says motion answers the user in 150–250ms. Another says
            transitions run 150–250ms and an entrance may run up to 400ms, and
            that nothing moves on its own for more than 400ms. Loading
            indicators are the only aside in that second source, and they stop
            when loading ends.
          </Text>
          <Heading as="h2" size="md">
            Doc type, consistently
          </Heading>
          <Text size="base">
            The document title is 22pt bold ink #18251F. The section heading is
            16pt regular red #B53236. Red is not the title. H2 is 12pt ink. H3
            is 11pt ink. Body is 10.5pt. Links are #1155CC, underlined. An older
            color note that said red was the docs H1 meant this section heading,
            not the title.
          </Text>
          <Heading as="h2" size="md">
            Words to avoid, full list
          </Heading>
          <ul className="flex list-disc flex-col gap-3 pl-5">
            {avoid.map((item) => (
              <li key={item}>
                <Text as="span" size="base">
                  {item}
                </Text>
              </li>
            ))}
          </ul>
          <Heading as="h2" size="md">
            Image sizes
          </Heading>
          <ul className="flex list-none flex-col gap-3">
            {sizes.map(([name, size]) => (
              <li key={name}>
                <Card tone="subtle" size="sm">
                  <Eyebrow>{name}</Eyebrow>
                  <Text size="base">{size}</Text>
                </Card>
              </li>
            ))}
          </ul>
          <Text size="base">
            X posts stay within 280 characters. A graphic carries one message
            and is checked at 256px wide. Logo clear space is one quarter of the
            flame height. Minimum flame height is 24px on screen, 16px for a
            favicon only, and 0.35in in print. The file the site ships is the
            512px flame. A clean SVG master is not in this repository yet.
          </Text>
        </Container>
      </Section>

      <Section
        id="agents"
        spacing="compact"
        className="scroll-mt-32"
        tone="muted"
      >
        <Container width="content" className="flex flex-col gap-6">
          <Heading as="h2" size="md">
            memo-lint
          </Heading>
          <Text size="base">
            Run memo-lint to 0 FAIL on a memo, briefing, proposal, or doc for a
            person. Use social mode for a post. It warns above 2 em dashes in a
            memo and above 1 in a social post. It fails a raw URL in a memo.
            Social mode requires a full https URL. Keep a memo table to four
            columns or fewer. Paste the totals on the task description, not in a
            comment. Spot-check decision memos, tasks whose IDs end in 0 or 5,
            WARN overrides, and manual items M01 to M07.
          </Text>
          <Heading as="h2" size="md">
            ffmpeg
          </Heading>
          <Text size="base">
            Video templates can be cut with ffmpeg on the shared computer. That
            does not need a subscription. Who edits is not settled here.
          </Text>
          <Heading as="h2" size="md">
            Agent prompts
          </Heading>
          <Text size="base">
            Use the same prompts as the brand page. Do not enforce a serial
            comma, the disclosure sentence, a 250ms cap, or a 400ms cap. Do not
            ask for realistic people, and do not require abstract images only.
            Both image choices are open. Do not quote review notes back onto the
            guide.
          </Text>
          <Card tone="subtle" size="sm">
            <Eyebrow>Make a public post</Eyebrow>
            <pre className="font-body text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
              {postPrompt}
            </pre>
          </Card>
          <Card tone="subtle" size="sm">
            <Eyebrow>Set a doc</Eyebrow>
            <pre className="font-body text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
              {docPrompt}
            </pre>
          </Card>
          <Card tone="subtle" size="sm">
            <Eyebrow>Check a draft</Eyebrow>
            <pre className="font-body text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
              {checkPrompt}
            </pre>
          </Card>
          <Text size="base">
            Fixed for an organizer piece: the real flame, the video end card,
            paper and ink, square corners, at most two accents, real people who
            agreed, and a sourced fact. Free: the story, the crop, the local
            name, and which one or two accents you use.
          </Text>
        </Container>
      </Section>
    </main>
  );
}
