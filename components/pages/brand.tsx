import { Merriweather } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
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
  ["overview", "Overview"],
  ["sign-offs", "Sign-offs"],
  ["color", "Color"],
  ["type", "Type"],
  ["layout", "Layout"],
  ["logo", "Logo"],
  ["dos", "Do and don't"],
  ["voice", "Voice"],
  ["editorial", "Editorial"],
] as const;

type Swatch = {
  name: string;
  hex: string;
  use: string;
  className: string;
};

const coreSwatches: readonly Swatch[] = [
  {
    name: "Paper",
    hex: "#FFFDF5",
    use: "Page and graphic ground on web and public surfaces.",
    className: "bg-background",
  },
  {
    name: "White",
    hex: "#FFFFFF",
    use: "Cards on the web. Page ground in docs, PDFs and memos.",
    className: "bg-white",
  },
  {
    name: "Ink",
    hex: "#18251F",
    use: "Text, strong borders and inverse blocks. 15.6:1 on paper.",
    className: "bg-foreground",
  },
  {
    name: "Muted section",
    hex: "#FFF3D6",
    use: "Alternate section band.",
    className: "bg-muted",
  },
  {
    name: "Muted text",
    hex: "#59665E",
    use: "Secondary copy and captions. 5.9:1 on paper.",
    className: "bg-muted-foreground",
  },
  {
    name: "Border",
    hex: "#DBD7C7",
    use: "Hairlines, card edges and section rules.",
    className: "bg-border",
  },
  {
    name: "Accent tint",
    hex: "#FFE8E3",
    use: "Pale tags and hovers.",
    className: "bg-accent",
  },
];

const accentSwatches: readonly Swatch[] = [
  {
    name: "Coral",
    hex: "#FF7870",
    use: "Primary action (Join) and the ink-underline stroke. Ink text on it is 6.2:1. Never coral text.",
    className: "bg-coral",
  },
  {
    name: "Yellow",
    hex: "#FFC928",
    use: "Highlight, marker stroke, secondary action and one full-width band. Ink text on it is 10.3:1. Never yellow text.",
    className: "bg-yellow",
  },
  {
    name: "Red",
    hex: "#B53236",
    use: "Eyebrows, emphasis and link hover. H1 in docs. OK as text on paper (5.9:1).",
    className: "bg-emphasis",
  },
  {
    name: "Teal",
    hex: "#00A878",
    use: "Success and done states only. Never teal text (3.0:1).",
    className: "bg-success",
  },
  {
    name: "Blue",
    hex: "#1678EE",
    use: "Illustration and data graphics only. Not for text (4.2:1) and not for UI.",
    className: "bg-blue",
  },
  {
    name: "Navy",
    hex: "#16344A",
    use: "Inverse dark block or chart series. Paper text on navy is 12.7:1.",
    className: "bg-navy",
  },
  {
    name: "Flame orange",
    hex: "#CD551D",
    use: "Logo only. Approved by Rohan on Dec 21, 2026. Never a UI or text color.",
    className: styles.flame,
  },
];

const jobSwatches: readonly Swatch[] = [
  {
    name: "Footer text",
    hex: "#4A4F4C",
    use: "Newsletter and email footer text.",
    className: styles.footerInk,
  },
  {
    name: "Docs link",
    hex: "#1155CC",
    use: "Underlined links in docs, PDFs, memos and internal memo emails.",
    className: styles.docsLink,
  },
];

const retiredHandbook: readonly Swatch[] = [
  {
    name: "Handbook paper",
    hex: "#F8F3EB",
    use: "Retired. Use paper #FFFDF5.",
    className: styles.handbookPaper,
  },
  {
    name: "Handbook ink",
    hex: "#111111",
    use: "Retired. Use ink #18251F.",
    className: styles.handbookInk,
  },
  {
    name: "Handbook dark ink",
    hex: "#F3ECE1",
    use: "Retired dark-mode ink. Inverse text uses paper #FFFDF5.",
    className: styles.handbookDark,
  },
  {
    name: "Handbook yellow",
    hex: "#FFD60A",
    use: "Retired. Use yellow #FFC928.",
    className: styles.handbookYellow,
  },
  {
    name: "Handbook blue",
    hex: "#3A86FF",
    use: "Retired. Remove it. If a data color is essential, use blue #1678EE.",
    className: styles.handbookBlue,
  },
  {
    name: "Handbook purple",
    hex: "#8338EC",
    use: "Retired. Remove it.",
    className: styles.handbookPurple,
  },
  {
    name: "Coral chip",
    hex: "#FD978F",
    use: "Retired. Use coral #FF7870 or accent tint #FFE8E3.",
    className: styles.coralChip,
  },
  {
    name: "Sky",
    hex: "#BCD8FF",
    use: "Retired. Remove it.",
    className: styles.sky,
  },
  {
    name: "Handbook line",
    hex: "#C9C1B4",
    use: "Retired. Use border #DBD7C7.",
    className: styles.handbookLine,
  },
  {
    name: "Handbook soft",
    hex: "#F0E8DC",
    use: "Retired. Use muted section #FFF3D6.",
    className: styles.handbookSoft,
  },
  {
    name: "Drive orange",
    hex: "#E1561F",
    use: "Retired. Rohan approved #CD551D as the master orange.",
    className: styles.driveOrange,
  },
];

const retiredDecorative: readonly Swatch[] = [
  {
    name: "Blue light",
    hex: "#79B7FF",
    use: "Retired decorative color.",
    className: "bg-blue-light",
  },
  {
    name: "Purple",
    hex: "#8B4DFF",
    use: "Retired decorative color.",
    className: "bg-purple",
  },
  {
    name: "Pink",
    hex: "#ED3B91",
    use: "Retired decorative color.",
    className: "bg-pink",
  },
  {
    name: "Peach",
    hex: "#FFD5B5",
    use: "Retired decorative color.",
    className: "bg-peach",
  },
  {
    name: "Glow",
    hex: "#FFA62B",
    use: "Retired decorative color.",
    className: "bg-glow",
  },
  {
    name: "Glow soft",
    hex: "#FFD08A",
    use: "Retired decorative color.",
    className: "bg-glow-soft",
  },
  {
    name: "Ember",
    hex: "#FF5A26",
    use: "Retired decorative color.",
    className: "bg-ember",
  },
  {
    name: "Discord",
    hex: "#5865F2",
    use: "Not a brand color. Allowed only inside the official Discord logo.",
    className: "bg-discord",
  },
];

const memoStatus = [
  {
    name: "Needs you",
    fill: styles.fillNeeds,
    bar: "bg-yellow",
    fillHex: "#FFF5D4",
    barHex: "#FFC928",
    textHex: "Ink or #5C3D00",
  },
  {
    name: "Risk",
    fill: styles.fillRisk,
    bar: "bg-coral",
    fillHex: "#FFEDE5",
    barHex: "#FF7870",
    textHex: "#7A2A26",
  },
  {
    name: "Done",
    fill: styles.fillDone,
    bar: "bg-success",
    fillHex: "#E0F3E6",
    barHex: "#00A878",
    textHex: "#0A4F3A",
  },
  {
    name: "In progress",
    fill: styles.fillProgress,
    bar: "bg-navy",
    fillHex: "#EEF3F5",
    barHex: "#16344A",
    textHex: "#16344A",
  },
  {
    name: "FYI / parked",
    fill: styles.fillFyi,
    bar: "bg-border",
    fillHex: "#F3F1E8",
    barHex: "#DBD7C7",
    textHex: "#4A4F4C",
  },
] as const;

const principles = [
  {
    id: "VIS-01",
    title: "Hope, held with restraint.",
    body: "Keep the sapiensfirst.org look Rohan likes: warm paper and ink, bold condensed headlines, square corners, the real flame, real people. Simplify toward NYT-level cohesion. Energy comes from people, headlines and one strong accent, never from decoration.",
  },
  {
    id: "VIS-02",
    title: "One canvas.",
    body: "Every web and public surface uses paper #FFFDF5, ink #18251F, square 0px corners and crisp #DBD7C7 borders. The handbook site's drifted values (#F8F3EB, #111111, #FFD60A, rounded pills) are retired.",
  },
  {
    id: "VIS-03",
    title: "Paper and ink do the work.",
    body: "Use at most one primary and one supporting accent per view. Coral #FF7870 and yellow #FFC928 lead. Red #B53236 adds emphasis. No rainbow sprawl, and never yellow, coral or teal as text.",
  },
  {
    id: "VIS-04",
    title: "Two type voices, on purpose.",
    body: "Web, social and events use Barlow Condensed 800 uppercase headlines and DM Sans body. Docs, PDFs and memos use Merriweather. Public newsletters use Merriweather, Georgia, 'Times New Roman', serif.",
  },
  {
    id: "VIS-05",
    title: "Still pages.",
    body: "No drifting blobs and no looping decoration. Motion only answers the user, in 150–250ms. Always respect prefers-reduced-motion.",
  },
  {
    id: "VIS-06",
    title: "The real flame only.",
    body: "Use the approved flame, #CD551D, from the master file, or its SVG once traced. Never redraw, recolor or AI-generate it, and never use the dinosaur logo.",
  },
  {
    id: "VIS-07",
    title: "Real people, real light.",
    body: "Show diverse, everyday people doing something together, in natural light. No stock-photo polish, sterile corporate gradients, glowing brains, robots or holograms.",
  },
] as const;

const voicePrinciples = [
  {
    id: "VOX-01",
    title: "Ordinary people, joyful courage.",
    body: "Write as neighbors, parents, students and workers who choose to act, not as experts addressing institutions. Be bold and hopeful, never gloomy.",
  },
  {
    id: "VOX-02",
    title: "Human stakes, not abstractions.",
    body: "Tie every point to kids, work, democracy or people’s power to decide their own future. Name the person, place, bill or number.",
  },
  {
    id: "VOX-03",
    title: "Plain spoken rhythm.",
    body: "Write sentences a neighbor would say aloud. Short lines carry the punch: “Fight for our future.”",
  },
  {
    id: "VOX-04",
    title: "Specific actions over slogans.",
    body: "Say what to do, who to contact and how long it takes: “1 email + 4 calls · about 10 minutes.” One piece, one ask.",
  },
  {
    id: "VOX-05",
    title: "Self, Us, Now.",
    body: "Show why this matters to a person (Self), what we share and can win together (Us), and why the time is now (Now).",
  },
  {
    id: "VOX-06",
    title: "Grounded and credible.",
    body: "Every fact has a source. Be strong without insults, hype or claims we can’t support, so donors and skeptics trust us too.",
  },
] as const;

const editorialRules = [
  {
    id: "ED-01",
    title: "Lead with the point.",
    body: "Put the idea or ask first. Show the shape with headings, bold lead-ins and short lists. Cut every word the reader doesn’t need.",
  },
  {
    id: "ED-02",
    title: "Write plain US English.",
    body: "Use active voice, “you” and “we”, sentences under 25 words and paragraphs of four sentences or fewer. Avoid em dashes. The draft leaves out the serial comma in new copy and keeps quotations exact. That choice is sign-off #8 and is not approved yet. In internal docs only, flag uncertainties in all caps. External docs use plain sentence-case notes. Emails get no all-caps flags.",
  },
  {
    id: "ED-03",
    title: "Keep headlines clear.",
    body: "Write headings in sentence case, as on the live site: “Fight for our future.” Each one says the point or ask, in 10 words or fewer. Subject lines are honest and specific. No clickbait and no teaser colon headlines. A colon is fine when it names who is addressed: “Tell Becerra: freeze frontier AI.”",
  },
  {
    id: "ED-04",
    title: "Make asks concrete.",
    body: "One piece, one ask. Start with a verb and name the target: “Take action,” “Join the email list.” Show the effort when you can: “1 email + 4 calls · about 10 minutes.” Button labels are two to four words, never “Click here.” Every video ends with the standard end card, “FIGHT FOR OUR FUTURE.”",
  },
  {
    id: "ED-05",
    title: "Fit each channel.",
    body: "Email is plain-text style, with short paragraphs, descriptive link text, no raw URLs, an unsubscribe link and the mailing address. X is 280 characters. LinkedIn is 3,000. Three hashtags or fewer. Instagram is never text alone: turn a line into a quote card. Everywhere: no internal IDs, alt text on images and sources for documents shown.",
  },
  {
    id: "ED-06",
    title: "Disclose AI honestly.",
    body: "Never present fake people, quotes, events or realistic scenes as real. Any AI version of Rohan’s voice or face needs his own yes each time. Label an AI visual that could be taken as real. Proposed line, not ratified: “The words and the face are Rohan's. AI helps us edit.”",
  },
  {
    id: "ED-07",
    title: "Check before publishing.",
    body: "Run the five-point check. Nothing publishes without Rohan’s own yes. Silence is not a yes.",
  },
] as const;

const signOffs = [
  {
    n: "1",
    title: "Instagram handle",
    status: "parked",
    quote:
      "actually it's @sapiensfirsthq that's i believe the source of truth but whatever that's a later decision",
    paragraphs: [
      "The site footer currently links to @sapiensfirst.global. The Dec 21 decision memo also noted a profile named “Sapiens First” at @sapiensfirsthq (7 followers, 1 post in that memo).",
      "Options: A) Keep .global. B) Switch to hq. C) Keep .global and hold hq in reserve. Module 04 recommended A. Who controls either account is unverified.",
      "Parked for a later decision. This preview does not change the footer.",
    ],
  },
  {
    n: "2",
    title: "AI visuals",
    status: "open",
    paragraphs: [
      "Options: A) Abstract only, never realistic scenes, and label anything that could pass as real. B) No public AI images. C) Allow labeled, stylized scenes.",
      "Recommendation: A, with consented photos of real organizers by default.",
      "Any AI version of Rohan’s voice or face needs his yes each time.",
    ],
  },
  {
    n: "3",
    title: "Video tool and owner",
    status: "open",
    paragraphs: [
      "No role owns editing, and the comms hire is parked. No new subscription. ffmpeg is already on the shared computer. Which editor Visual Design prefers is unconfirmed.",
      "Options: A) Visual Design edits your phone footage with templates. B) A new video agent. C) An outside contractor.",
      "Recommendation: A. You record. Visual Design cuts a 30 to 60 second vertical video with captions and the end card. Writer checks captions. Distribution schedules. You approve one package.",
    ],
  },
  {
    n: "4",
    title: "Org resharing",
    status: "open",
    paragraphs: [
      "Cross-posts now go on your personal LinkedIn. The strategy plan has Sapiens First reshare them. On Nov 28 you parked this until graphical posting starts.",
      "Options: A) Your LinkedIn only. B) Sapiens First reshares each post after your yes. C) Instagram collab posts.",
      "Recommendation: B from Phase 3, plus C for stories and wins. Every reshare needs your yes until you approve a standing rule.",
    ],
  },
  {
    n: "5",
    title: "v2 module drafts",
    status: "open",
    paragraphs: [
      "Approve Modules 01, 02 and 03 as the voter-facing house style, and confirm the scope: revolutionary, youthful, diverse and hopeful, kept credible for donors.",
      "Recommendation: approve. The modules stay a draft until you say so in your own words.",
    ],
  },
  {
    n: "6",
    title: "Master logo and orange",
    status: "approved",
    quote: "sure",
    paragraphs: [
      "Approved on Dec 21, 2026. Master flame orange is #CD551D, plus a clean SVG master.",
      "The live 512px flame is #CD551D. The larger Drive master orange #E1561F is retired.",
      "No SVG file exists yet. Tracing one from the 512px flame is the next asset step. This page uses the flame already shipped in the site favicon.",
    ],
  },
  {
    n: "7",
    title: "Newsletter type",
    status: "approved",
    quote: "sure",
    paragraphs: [
      "Approved on Dec 21, 2026. Public newsletters use Merriweather, Georgia, 'Times New Roman', serif.",
      "Email apps strip web fonts and offer no condensed face, so the serif stack carries the look.",
    ],
  },
  {
    n: "8",
    title: "Serial comma and AI disclosure",
    status: "open",
    paragraphs: [
      "Recommendation: no serial comma in new copy. Exact quotations keep their original punctuation.",
      "Recommendation: the line “The words and the face are Rohan's. AI helps us edit.”",
      "You have not ratified that line or said where it must appear.",
    ],
  },
  {
    n: "9",
    title: "Live site changes",
    status: "open",
    paragraphs: [
      "Two Web Dev pull requests are waiting for a yes: remove blobs, loops and decorative colors from sapiensfirst.org, and move the handbook site onto this palette.",
      "Recommendation: yes. Nothing merges without your yes. This preview does not change those sites.",
    ],
  },
] as const;

const contrasts = [
  {
    generic: "Join us in advocating for responsible AI development.",
    policy:
      "To combat this, major powers must cooperate to lead the development of safe superintelligence.",
    policySource: "About",
    ours: "Fight for our future.",
    oursSource: "Home hero, live",
  },
  {
    generic: "Together, we can raise awareness about AI's impact on democracy.",
    policy: "AI will have profound impacts on our democratic institutions.",
    policySource: "About",
    ours: "We fight for revolutionary political change around technology. We start in our cities and schools, building towards state and federal action.",
    oursSource: "Home, live",
  },
  {
    generic: "Help us make a difference. Get involved today!",
    policy:
      "Additionally, we must have civil society input on AI governance, so that the power of superintelligence benefits all of humanity.",
    policySource: "About",
    ours: "Tell Becerra: freeze frontier AI.",
    oursFollow: "1 email + 4 calls · about 10 minutes.",
    oursSource: "Live",
  },
  {
    generic: "AI could threaten jobs and communities.",
    policy:
      "Cutting-edge artificial intelligence has the potential to cause mass devastation if left unchecked.",
    policySource: "About",
    ours: "Frontier systems are already being used to build the next ones. Waiting until that loop is out of human hands is too late.",
    oursSource: "Special session page, live",
  },
  {
    generic: "Your voice matters. Speak up for change.",
    policy:
      "We state them as our position, not as established research findings.",
    policySource: "Handbook, 1.1 Story",
    ours: "You now know enough to take action!",
    oursSource: "Special session page, live",
  },
  {
    generic: "Support our mission to build a better, more equitable future.",
    policy:
      "The gains from AI will be vast, and must be shared broadly across society.",
    policySource: "About",
    ours: "Technology for the common good. We imagine a world where technology serves the people, not just a rich few.",
    oursSource: "Home, live",
  },
] as const;

const banned = [
  {
    title: "Corporate and AI slop",
    body: "leverage, utilize, stakeholders, robust, seamless, delve, cutting-edge, game-changer, landscape, unlock, empower, additionally, furthermore, “in today's world”, “it's not just X, it's Y”.",
  },
  {
    title: "Generic activist and nonprofit",
    body: "raise awareness, make a difference, your voice matters, be the change, drive change, amplify voices, spark conversation, “join the movement” with no action, “together we can” with no plan.",
  },
  {
    title: "Policy wallpaper and doom",
    body: "major powers, civil society, governance frameworks, profound impacts, stakeholders across sectors. Doom: catastrophic, too late to act, the end of humanity.",
  },
] as const;

const spaceScale = [
  ["w-1", "4"],
  ["w-2", "8"],
  ["w-3", "12"],
  ["w-4", "16"],
  ["w-6", "24"],
  ["w-8", "32"],
  ["w-12", "48"],
  ["w-16", "64"],
  ["w-24", "96"],
] as const;

const imageSizes = [
  ["Instagram square / Luma cover", "1080×1080. Luma also accepts 1024×1024."],
  ["Instagram portrait", "1080×1350"],
  ["Story, reel, vertical video", "1080×1920"],
  ["X link image", "1600×900"],
  ["LinkedIn link image", "1200×627"],
  ["Open Graph / web share", "1200×630"],
  ["Newsletter width", "600"],
  ["YouTube thumbnail", "1280×720"],
] as const;

const visualPrompt = `Sapiens First, voter-facing. Hopeful, youthful, diverse, everyday organizing energy with editorial restraint.
Candid documentary photo: real, diverse, everyday people acting together in real places, natural light, true color.
Palette: paper #FFFDF5, ink #18251F; at most two accents from coral #FF7870, yellow #FFC928, red #B53236. Square corners, generous empty space, one message.
Video: clean cuts, natural movement, no loops; end on a still paper frame for the end card.
No text, letters or logos in the image; type and the real flame are added later in a template.
Avoid: glowing brains, robots, circuit boards, holograms, neon, rainbow or gradient blobs, pills, glossy 3D, fake news scenes, doom, stock smiles, watermarks.`;

const voicePrompt = `Write voter-facing copy for Sapiens First. Sound like ordinary people standing up to unchecked AI labs and billionaires with joyful courage. Name human stakes: kids, work, democracy, human agency. Use plain spoken rhythm and specific actions and numbers over slogans. Use Self, Us, Now: why it matters to a person, what we win together, why now. Stay hopeful, grounded and credible enough for donors. One piece, one ask. Never invent facts. Avoid corporate slop (leverage, utilize, stakeholders, cutting-edge), generic activist clichés (raise awareness, make a difference, your voice matters), policy-speak (major powers, civil society, governance) and doom. Models: "Fight for our future." "1 email + 4 calls · about 10 minutes." "You now know enough to take action!"`;

const editorialPrompt = `Review this Sapiens First voter-facing draft. Suggest fixes only; do not rewrite Rohan's words.
1. Lead with the point. Show the shape. Cut unneeded words.
2. Plain US English, active voice, sentences under 25 words. No em dashes. No serial comma in new copy; keep quotes exact. ALL CAPS uncertainty flags only in internal docs.
3. Headlines in sentence case, about 10 words or fewer, clear, no clickbait.
4. One concrete ask, verb first, effort shown when known. No "Click here."
5. Fit the channel: descriptive links, no raw URLs except in social posts, no internal IDs, X 280 characters, LinkedIn 3,000, three hashtags or fewer.
6. AI: no fake people, quotes or scenes; label AI visuals that could seem real; proposed line, not ratified: "The words and the face are Rohan's. AI helps us edit."
7. Every fact sourced, no personal details, nothing published without Rohan's own yes.
Return PASS or FAIL for each rule with the issue and a suggested fix.`;

const statusLabel = {
  approved: "Approved",
  open: "Open",
  parked: "Parked for later",
} as const;

const statusBar = {
  approved: "bg-success",
  open: "bg-secondary",
  parked: "bg-border",
} as const;

function Swatches({ items }: { items: readonly Swatch[] }) {
  return (
    <ul className="grid list-none grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <li key={item.name}>
          <Card tone="subtle" size="sm" className="h-full flex-row items-start">
            <span
              className={cn(
                "size-14 shrink-0 border border-border",
                item.className,
              )}
              aria-hidden="true"
            />
            <span className="min-w-0">
              <Text as="span" size="sm" className="block font-bold">
                {item.name}
              </Text>
              <Text as="span" size="sm" className="block font-bold">
                {item.hex}
              </Text>
              <Text as="span" size="caption" tone="muted" className="block">
                {item.use}
              </Text>
            </span>
          </Card>
        </li>
      ))}
    </ul>
  );
}

function PrincipleCards({
  items,
}: {
  items: readonly { id: string; title: string; body: string }[];
}) {
  return (
    <ul className="grid list-none gap-3 md:grid-cols-2">
      {items.map((item) => (
        <li key={item.id}>
          <Card tone="subtle" size="sm" className="h-full">
            <Eyebrow>{item.id}</Eyebrow>
            <Heading as="h3" size="sm">
              {item.title}
            </Heading>
            <Text size="base">{item.body}</Text>
          </Card>
        </li>
      ))}
    </ul>
  );
}

function PromptBlock({ title, body }: { title: string; body: string }) {
  return (
    <Card tone="subtle" size="sm">
      <Eyebrow>{title}</Eyebrow>
      <pre className="font-body text-sm leading-relaxed wrap-break-word whitespace-pre-wrap">
        {body}
      </pre>
    </Card>
  );
}

function Pair({ good, bad }: { good: ReactNode; bad: ReactNode }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="flex flex-col gap-3 border border-border bg-background p-4">
        <Eyebrow tone="plain">Do</Eyebrow>
        {good}
      </div>
      <div className="flex flex-col gap-3 border border-border bg-background p-4">
        <Eyebrow>Don&apos;t</Eyebrow>
        {bad}
      </div>
    </div>
  );
}

export function BrandGuide() {
  return (
    <main className={merriweather.variable}>
      <Section id="overview">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Internal review · v2 · Mon, Dec 21, 2026</Eyebrow>
            <Heading as="h1" size="lg">
              Brand guidelines
            </Heading>
            <Text size="lead">
              Keep the sapiensfirst.org look and make it calmer. One canvas, few
              colors, still pages, the real flame and real people.
            </Text>
            <Text size="base">
              This is a review preview of the voter-facing house style. It is
              not linked in the menu. Policy Voice and Donor-Facing Voice are
              deferred. Most of the guide is still a draft. Two items are
              approved: the flame orange and the newsletter type. Nothing here
              changes the live site.
            </Text>
          </div>
          <nav aria-label="On this page" className="flex flex-wrap gap-x-4">
            {toc.map(([id, label]) => (
              <Button
                key={id}
                variant="link"
                size="sm"
                asChild
                className="px-2"
              >
                <a href={`#${id}`}>{label}</a>
              </Button>
            ))}
          </nav>
        </Container>
      </Section>

      <Section id="sign-offs" tone="muted">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Page 00</Eyebrow>
            <Heading as="h2" size="md">
              Sign-offs
            </Heading>
            <Text size="base">
              You settled #6 and #7. #1 is parked. #2, #3, #4, #5, #8 and #9 are
              still open. Your words are quoted as you wrote them.
            </Text>
          </div>
          <ol className="flex list-none flex-col gap-3">
            {signOffs.map((item) => (
              <li key={item.n}>
                <Card tone="subtle" size="sm" className="flex-row gap-0 p-0">
                  <span
                    className={cn("w-1 shrink-0", statusBar[item.status])}
                    aria-hidden="true"
                  />
                  <span className="flex min-w-0 flex-1 flex-col gap-3 p-4">
                    <span className="flex flex-wrap items-center gap-3">
                      <Eyebrow tone="plain" className="mb-0">
                        #{item.n}
                      </Eyebrow>
                      <Text as="span" size="sm" className="font-bold">
                        {statusLabel[item.status]}
                      </Text>
                    </span>
                    <Heading as="h3" size="sm">
                      {item.title}
                    </Heading>
                    {"quote" in item ? (
                      <Text size="base">
                        <span className="font-bold">Rohan’s words. </span>
                        {`“${item.quote}”`}
                      </Text>
                    ) : null}
                    {item.paragraphs.map((paragraph) => (
                      <Text key={paragraph} size="base">
                        {paragraph}
                      </Text>
                    ))}
                  </span>
                </Card>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section id="color">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>VIS-02 · VIS-03</Eyebrow>
            <Heading as="h2" size="md">
              Color
            </Heading>
            <Text size="base">
              Build every surface from paper, ink, white, muted and border. At
              most one primary accent and one supporting accent per section,
              card, graphic or slide. This catalog shows the whole palette. A
              real section uses at most two accents. WCAG AA is 4.5:1 for body
              text and 3:1 for large text and meaningful graphics.
            </Text>
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Core
            </Heading>
            <Swatches items={coreSwatches} />
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Accents, each with one job
            </Heading>
            <Swatches items={accentSwatches} />
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Other specified text
            </Heading>
            <Swatches items={jobSwatches} />
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Memo status, memo only
            </Heading>
            <Text size="base" className="max-w-3xl">
              Yellow, coral and teal go on the left bar, never as text.
            </Text>
            <ul className="grid list-none gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {memoStatus.map((item) => (
                <li key={item.name}>
                  <div
                    className={cn(
                      "flex gap-3 border border-border p-4",
                      item.fill,
                    )}
                  >
                    <span
                      className={cn("w-1 shrink-0", item.bar)}
                      aria-hidden="true"
                    />
                    <span>
                      <Text as="span" size="sm" className="block font-bold">
                        {item.name}
                      </Text>
                      <Text as="span" size="caption" className="block">
                        Fill {item.fillHex}
                      </Text>
                      <Text as="span" size="caption" className="block">
                        Bar {item.barHex}
                      </Text>
                      <Text as="span" size="caption" className="block">
                        Text {item.textHex}
                      </Text>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Retired handbook values
            </Heading>
            <Swatches items={retiredHandbook} />
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Retired decorative colors
            </Heading>
            <Swatches items={retiredDecorative} />
          </div>
        </Container>
      </Section>

      <Section id="type" tone="muted">
        <Container width="wide" className="flex flex-col gap-10">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>VIS-04</Eyebrow>
            <Heading as="h2" size="md">
              Type
            </Heading>
            <Text size="base">
              Headlines are written in sentence case. The site sets web
              headlines in uppercase. Uppercase is display styling, not how the
              words are typed.
            </Text>
          </div>
          <div className="flex flex-col gap-4 border border-border bg-background p-4 sm:p-6">
            <Eyebrow>Web and public</Eyebrow>
            <Heading as="p" size="display">
              Fight for our future.
            </Heading>
            <Text size="caption" tone="muted">
              Barlow Condensed, weight 800, uppercase. Display line-height 0.88.
              Headings use line-height 1 and tracking -0.025em. The live site
              scales the size by breakpoint. Fallback: Arial Narrow, sans-serif.
            </Text>
            <Heading as="p" size="md">
              One canvas.
            </Heading>
            <Text size="base" className="max-w-3xl">
              Sapiens First sounds like ordinary people standing up to unchecked
              AI labs and billionaires with joyful courage. It names real
              stakes, asks for one concrete action and stays credible enough for
              a careful reader to trust.
            </Text>
            <Text size="caption" tone="muted">
              DM Sans for body and UI. Weights 400, 500, 700 or 800 only. Body
              is 16px, line-height 1.5. Fallback: system-ui, sans-serif.
            </Text>
            <Eyebrow>Small uppercase label</Eyebrow>
          </div>

          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Newsletter, approved
            </Heading>
            <Text size="base" className="max-w-3xl">
              Approved stack: Merriweather, Georgia, &apos;Times New
              Roman&apos;, serif. Inline styles only in a real email. Shell is
              600px. Ground is paper #FFFDF5. One coral button. At most one
              yellow band. Test at 600px and 390px.
            </Text>
            <article className={cn(styles.newsletter, "border border-border")}>
              <div className="flex items-center gap-3 border-b border-border px-4 py-4">
                <Image
                  src={flameLogo}
                  alt=""
                  width={40}
                  height={40}
                  sizes="40px"
                  className="size-10"
                />
                <p className={styles.newsWordmark}>Sapiens First</p>
              </div>
              <p className="bg-yellow px-4 py-3 font-bold">
                At most one yellow band in an issue.
              </p>
              <div className="flex flex-col gap-4 px-4 py-6">
                <p className={styles.newsEyebrow}>One ask</p>
                <p className={styles.newsTitle}>Fight for our future.</p>
                <p className={styles.newsHeading}>
                  Tell Becerra: freeze frontier AI.
                </p>
                <p className={styles.newsBody}>
                  Frontier systems are already being used to build the next
                  ones. Waiting until that loop is out of human hands is too
                  late.
                </p>
                <p className={styles.newsBody}>
                  1 email + 4 calls · about 10 minutes.
                </p>
                <a className={styles.newsLink} href="/action">
                  Read the special session page
                </a>
                <a className={styles.newsButton} href="/action">
                  Take action
                </a>
                <p className={styles.newsCaption}>
                  Captions are 14px #59665E. The eyebrow may use Arial,
                  Helvetica, sans-serif.
                </p>
                <p className={styles.newsFooter}>
                  Footer is 13px #4A4F4C, with an unsubscribe link and the
                  mailing address.
                </p>
              </div>
            </article>
            <div
              className={cn(
                styles.fallbackFace,
                "max-w-xl border border-border bg-background p-4",
              )}
            >
              This line is Georgia and Times New Roman only. That is what an
              email app shows when it strips Merriweather.
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Docs, PDFs and memos
            </Heading>
            <Text size="base" className="max-w-3xl">
              Merriweather only, on white. No sans faces and no uppercase
              headings. Links are #1155CC and underlined. Public newsletter
              links stay ink, never this blue.
            </Text>
            <article className={cn(styles.docs, "border border-border p-6")}>
              <p className={styles.docsTitle}>Docs title, 22pt bold, ink</p>
              <p className={styles.docsH1}>Heading, 16pt regular, red</p>
              <p className={styles.docsBody}>
                Body is 10.5pt with line spacing 1.15. H2 is 12pt and H3 is
                11pt, both ink. Tables are 9.5pt and captions are 9pt italic.
              </p>
              <a className={styles.docsLinkText} href="/action">
                A docs link stays #1155CC
              </a>
            </article>
          </div>
        </Container>
      </Section>

      <Section id="layout">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Spacing, corners, depth</Eyebrow>
            <Heading as="h2" size="md">
              Layout
            </Heading>
            <Text size="base">
              4px base scale. Section gaps are 48px or more on desktop and 32px
              on mobile. Content width can go to 80rem. Prefer rules over boxes,
              and whitespace over rules. Corners are 0px. Full rounding is only
              for true circles.
            </Text>
          </div>
          <ul className="flex list-none flex-wrap items-end gap-4">
            {spaceScale.map(([width, label]) => (
              <li key={label} className="flex flex-col gap-2">
                <span className={cn(width, "h-4 bg-foreground")} />
                <Text as="span" size="caption">
                  {label}px
                </Text>
              </li>
            ))}
          </ul>
          <div className="grid gap-3 md:grid-cols-2">
            <Card tone="subtle" size="sm">
              <Eyebrow tone="plain">Do</Eyebrow>
              <Heading as="h3" size="sm">
                Square corners
              </Heading>
              <Text size="base">
                1px #DBD7C7 hairlines for cards. 2px ink frames and buttons.
              </Text>
            </Card>
            <Card size="sm">
              <Eyebrow>Don&apos;t</Eyebrow>
              <Text size="base">No pills, no 2–24px radii.</Text>
              <span className="inline-block w-max rounded-full bg-yellow px-4 py-2 font-bold">
                Rounded pill
              </span>
            </Card>
          </div>
          <Card size="sm" className="max-w-md shadow-hard">
            <Eyebrow tone="plain">One hard shadow</Eyebrow>
            <Text size="base">
              Hard ink offsets are 3, 4, 6 or 12px, on at most one element per
              section. No blurred drop shadows or glows.
            </Text>
          </Card>
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="p" size="sm">
              Fight for our <span className="ink-underline">future</span>.
            </Heading>
            <Text size="base">
              The two signature devices are this coral ink-underline and a
              yellow marker highlight. At most one per view, so this page shows
              only the underline. Never the blue, purple or yellow underline
              variants.
            </Text>
          </div>
          <div className="flex flex-col gap-3">
            <Heading as="h3" size="sm">
              Image sizes
            </Heading>
            <Text size="base" className="max-w-3xl">
              One message per graphic, readable at thumbnail size. Test at 256px
              wide.
            </Text>
            <ul className="grid list-none gap-3 sm:grid-cols-2">
              {imageSizes.map(([name, size]) => (
                <li key={name}>
                  <Card tone="subtle" size="sm" className="h-full">
                    <Text as="span" size="sm" className="font-bold">
                      {name}
                    </Text>
                    <Text as="span" size="base">
                      {size}
                    </Text>
                  </Card>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section id="logo" tone="muted">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>VIS-06 · Approved #CD551D</Eyebrow>
            <Heading as="h2" size="md">
              Logo
            </Heading>
            <Text size="base">
              Use the real flame only. Never redraw, recolor, outline, rotate,
              skew, crop, add effects or AI-generate it. Never use the dinosaur
              logo. Scale it proportionally. Clear space is one quarter of the
              flame height on every side.
            </Text>
          </div>
          <figure className="flex flex-col gap-3">
            <div className="w-max border border-border bg-background p-6">
              <Image
                src={flameLogo}
                alt="Sapiens First flame logo"
                width={96}
                height={96}
                sizes="96px"
                className="size-24"
              />
            </div>
            <figcaption>
              <Text size="caption" tone="muted">
                Clear space around a 96px flame is 24px. Place the flame on
                paper #FFFDF5 or white.
              </Text>
            </figcaption>
          </figure>
          <div className="flex flex-wrap items-end gap-8">
            <figure className="flex flex-col gap-2">
              <Image
                src={flameLogo}
                alt=""
                width={24}
                height={24}
                sizes="24px"
                className="size-6"
              />
              <figcaption>
                <Text size="caption" tone="muted">
                  24px minimum on screen
                </Text>
              </figcaption>
            </figure>
            <figure className="flex flex-col gap-2">
              <Image
                src={flameLogo}
                alt=""
                width={16}
                height={16}
                sizes="16px"
                className="size-4"
              />
              <figcaption>
                <Text size="caption" tone="muted">
                  16px favicon only
                </Text>
              </figcaption>
            </figure>
            <figure className="flex flex-col gap-2">
              <div className="border border-border bg-white p-4">
                <Image
                  src={flameLogo}
                  alt=""
                  width={64}
                  height={64}
                  sizes="64px"
                  className="size-16"
                />
              </div>
              <figcaption>
                <Text size="caption" tone="muted">
                  On white
                </Text>
              </figcaption>
            </figure>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <figure className="flex flex-col gap-3 bg-inverse p-4">
              <div className="w-max bg-background p-4">
                <Image
                  src={flameLogo}
                  alt=""
                  width={64}
                  height={64}
                  sizes="64px"
                  className="size-16"
                />
              </div>
              <figcaption>
                <Text size="caption" className="text-inverse-foreground">
                  Do. On ink or navy, put the flame on a paper or white panel.
                  Do not recolor it. Flame on ink is 3.7:1.
                </Text>
              </figcaption>
            </figure>
            <figure className="flex flex-col gap-3 bg-inverse p-4">
              <Image
                src={flameLogo}
                alt="Flame placed directly on ink, which is incorrect"
                width={64}
                height={64}
                sizes="64px"
                className="size-16"
              />
              <figcaption>
                <Text size="caption" className="text-inverse-foreground">
                  Don&apos;t. No flame sitting directly on ink, navy or a photo.
                </Text>
              </figcaption>
            </figure>
            <figure className="flex flex-col gap-3 border border-border bg-background p-4">
              <Image
                src={flameLogo}
                alt="Flame logo stretched wider than it is tall"
                width={160}
                height={64}
                sizes="160px"
                className="h-16 w-40 object-fill"
              />
              <figcaption>
                <Text size="caption" tone="muted">
                  Don&apos;t stretch, crop or rotate it.
                </Text>
              </figcaption>
            </figure>
            <div className="flex flex-col gap-3 border border-border bg-background p-4">
              <Text size="base" className="font-bold">
                Don&apos;t redraw or recolor.
              </Text>
              <Text size="base">
                Don&apos;t trace a new shape, shift it off #CD551D or generate a
                flame. The dinosaur logo is retired. A clean SVG master is
                approved and not traced yet.
              </Text>
            </div>
          </div>
          <Text size="base" className="max-w-3xl">
            Docs first-page header, not yet confirmed: flame about 0.45in at the
            top left, “Sapiens First” beside it in Merriweather Bold 12pt
            #18251F. Later pages use a 9pt gray text header. On web and graphics
            the wordmark is Barlow Condensed 800 or DM Sans 700, in ink, beside
            or above the flame.
          </Text>
        </Container>
      </Section>

      <Section id="dos">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Good vs. bad</Eyebrow>
            <Heading as="h2" size="md">
              Do and don&apos;t
            </Heading>
          </div>
          <PrincipleCards items={principles} />
          <Pair
            good={
              <>
                <Heading as="h3" size="sm">
                  Paper and square cards
                </Heading>
                <Text size="base">
                  Handbook page on #FFFDF5, ink text, square cards.
                </Text>
              </>
            }
            bad={
              <>
                <div className={cn(styles.handbookPaper, "p-4")}>
                  <Text size="base">
                    Handbook page on #F8F3EB with a #FFD60A pill.
                  </Text>
                  <span
                    className={cn(
                      styles.handbookYellow,
                      "mt-3 inline-block rounded-full px-4 py-2 font-bold",
                    )}
                  >
                    Pill
                  </span>
                </div>
              </>
            }
          />
          <Pair
            good={
              <>
                <Heading as="h3" size="sm">
                  One coral Join
                </Heading>
                <span className={buttonVariants({ variant: "primary" })}>
                  Join
                </span>
              </>
            }
            bad={
              <>
                <Text size="base">
                  Yellow, blue, purple and pink blocks in one section.
                </Text>
                <span className="grid grid-cols-4 gap-2" aria-hidden="true">
                  <span className="h-10 bg-yellow" />
                  <span className="h-10 bg-blue" />
                  <span className="h-10 bg-purple" />
                  <span className="h-10 bg-pink" />
                </span>
              </>
            }
          />
          <Pair
            good={
              <>
                <p className={styles.fallbackFace}>
                  Newsletter in Georgia, ink underlined links, one square coral
                  button.
                </p>
                <a className={styles.newsLink} href="/action">
                  Read the special session page
                </a>
                <a className={styles.newsButton} href="/action">
                  Take action
                </a>
              </>
            }
            bad={
              <>
                <Text
                  size="base"
                  className="font-display font-extrabold uppercase"
                >
                  Newsletter set in Barlow
                </Text>
                <a href="/action" className="text-blue underline">
                  A blue link
                </a>
                <span className="inline-block w-max rounded-full bg-coral px-4 py-2 font-bold">
                  Rounded button
                </span>
              </>
            }
          />
          <Pair
            good={
              <>
                <Text size="base">
                  A hero fades in once. Buttons respond to hover and press, in
                  150–250ms, ease-out. Entrance reveals stay at or under 400ms.
                  At most one moving element per viewport.
                </Text>
                <span className={buttonVariants({ variant: "primary" })}>
                  Join
                </span>
              </>
            }
            bad={
              <>
                <Text size="base">
                  Six drifting blobs and twinkling, pulsing loops. Retired loops
                  include turn, twinkle, breathe, burst, ripple, float, ember,
                  pulse, flap, cross and shoot.
                </Text>
                <Text size="base">
                  The shared site backdrop still moves. Taking it off the live
                  site is sign-off #9. This preview does not remove it.
                  prefers-reduced-motion must still disable motion, and the
                  content stays visible without it.
                </Text>
              </>
            }
          />
          <Pair
            good={
              <>
                <Text size="base">
                  Candid young organizers planning on a campus. Real people in
                  real places, natural light, true color. Faces and hands over
                  distant crowds.
                </Text>
              </>
            }
            bad={
              <>
                <Text size="base">
                  Glowing brain, robot handshake, grim figure in the dark. Also
                  out: circuit boards, holograms, sterile gradients, stock
                  smiles, fake news scenes and watermarks.
                </Text>
              </>
            }
          />
          <div className="grid gap-3 md:grid-cols-2">
            <Card tone="subtle" size="sm">
              <Eyebrow tone="plain">Fixed</Eyebrow>
              <Text size="base">
                The real flame and the video end card. Paper, ink, square
                corners and at most two accents. Barlow Condensed and DM Sans on
                graphics and video. Real people, true facts, AA contrast and
                captions on video.
              </Text>
            </Card>
            <Card tone="subtle" size="sm">
              <Eyebrow>Free</Eyebrow>
              <Text size="base">
                Voice, story, angle, format, layout, local photos and chapter
                identity. If a piece keeps every fixed item, it is on brand.
              </Text>
            </Card>
          </div>
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="h3" size="sm">
              Five-point visual check
            </Heading>
            <ol className="flex list-decimal flex-col gap-2 pl-5">
              <li>
                <Text size="base">
                  Canvas. Paper #FFFDF5, ink #18251F, square corners, no drifted
                  handbook values.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Color. No more than two accents, none retired, and text meets
                  AA contrast.
                </Text>
              </li>
              <li>
                <Text size="base">Type. The right voice for the surface.</Text>
              </li>
              <li>
                <Text size="base">
                  Motion and logo. Nothing moves on its own. The real flame is
                  unaltered.
                </Text>
              </li>
              <li>
                <Text size="base">
                  People. Real, diverse, hopeful and readable at thumbnail size.
                </Text>
              </li>
            </ol>
          </div>
          <PromptBlock title="Visual prompt" body={visualPrompt} />
        </Container>
      </Section>

      <Section id="voice" tone="muted">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Module 02 · Draft</Eyebrow>
            <Heading as="h2" size="md">
              Voice
            </Heading>
            <Text size="base">
              Sapiens First sounds like ordinary people standing up to unchecked
              AI labs and billionaires with joyful courage. It names real
              stakes, asks for one concrete action and stays credible enough for
              a careful reader to trust.
            </Text>
            <Text size="base">
              Column (b) quotes live pages captured Dec 21, 2026. Columns (a)
              and (c) were written for this guide, except lines marked live.
              Generic lines could come from any cause. Policy-speak talks about
              governments, institutions and “humanity” in the abstract. The
              Sapiens First lines talk to people, name who we stand up to or ask
              to act and point to something doable.
            </Text>
          </div>
          <PrincipleCards items={voicePrinciples} />
          <div className="flex flex-col gap-4">
            {contrasts.map((row) => (
              <article key={row.generic} className="grid gap-3 md:grid-cols-3">
                <Card tone="subtle" size="sm">
                  <Eyebrow tone="muted">Generic nonprofit</Eyebrow>
                  <Text size="base">{`“${row.generic}”`}</Text>
                </Card>
                <Card tone="subtle" size="sm">
                  <Eyebrow tone="muted">Policy-speak</Eyebrow>
                  <Text size="base">{`“${row.policy}”`}</Text>
                  <Text size="caption" tone="muted">
                    {row.policySource}
                  </Text>
                </Card>
                <Card size="sm">
                  <Eyebrow>Sapiens First</Eyebrow>
                  <Text size="base">{`“${row.ours}”`}</Text>
                  {"oursFollow" in row ? (
                    <Text size="base">{`“${row.oursFollow}”`}</Text>
                  ) : null}
                  <Text size="caption" tone="muted">
                    {row.oursSource}
                  </Text>
                </Card>
              </article>
            ))}
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {banned.map((group) => (
              <Card key={group.title} tone="subtle" size="sm">
                <Heading as="h3" size="sm">
                  {group.title}
                </Heading>
                <Text size="base">
                  Swap in a person, a place, a number or an action. Out:{" "}
                  {group.body}
                </Text>
              </Card>
            ))}
          </div>
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="h3" size="sm">
              Five-point voice check
            </Heading>
            <ol className="flex list-decimal flex-col gap-2 pl-5">
              <li>
                <Text size="base">
                  Ours. It could only come from Sapiens First.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Human stakes. It names kids, work, democracy or human agency
                  in plain words.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Concrete ask. One specific action, with the effort if known.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Hopeful courage. Bold and hopeful, with no doom and no
                  policy-speak.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Credible. Every fact has a source, nothing is invented and
                  nothing insults.
                </Text>
              </li>
            </ol>
          </div>
          <PromptBlock title="Voice prompt" body={voicePrompt} />
        </Container>
      </Section>

      <Section id="editorial">
        <Container width="wide" className="flex flex-col gap-8">
          <div className="flex max-w-3xl flex-col gap-4">
            <Eyebrow>Module 03 · Draft</Eyebrow>
            <Heading as="h2" size="md">
              Editorial
            </Heading>
            <Text size="base">
              Seven rules for how Sapiens First sets down its words. Samples
              below use live lines. The serial comma and the AI disclosure line
              are still sign-off #8.
            </Text>
          </div>
          <PrincipleCards items={editorialRules} />
          <div className="grid gap-3 md:grid-cols-2">
            <Card tone="subtle" size="sm">
              <Eyebrow tone="plain">Do</Eyebrow>
              <Heading as="h3" size="sm">
                Fight for our future.
              </Heading>
              <Text size="base">Tell Becerra: freeze frontier AI.</Text>
              <Text size="base">1 email + 4 calls · about 10 minutes.</Text>
              <Text size="caption" tone="muted">
                Sentence case. A colon may name the person. Dates read Mon, Dec
                21, 2026. Times read 7:00 PM PT.
              </Text>
              <Text size="caption" tone="muted">
                Proposed, not approved: “local groups, state campaigns and
                federal action.”
              </Text>
            </Card>
            <Card size="sm">
              <Eyebrow>Don&apos;t</Eyebrow>
              <Text size="base">AI safety: the truth nobody tells you</Text>
              <Text size="base">Click here</Text>
              <Text size="caption" tone="muted">
                No teaser colon, no “Click here” and no numeric-only dates such
                as 12/21/26.
              </Text>
            </Card>
          </div>
          <div className="flex flex-col gap-4">
            <Heading as="h3" size="sm">
              Calls to action
            </Heading>
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="primary" asChild>
                <Link href="/action">Take action</Link>
              </Button>
              <span className={buttonVariants({ variant: "outline" })}>
                Join the email list
              </span>
            </div>
            <Text size="base">1 email + 4 calls · about 10 minutes.</Text>
            <Text size="caption" tone="muted" className="max-w-3xl">
              “Take action” opens the live special-session page. “Join the email
              list” is a label sample, two to four words. One piece, one ask.
            </Text>
          </div>
          <figure className="flex max-w-md flex-col items-center gap-4 border border-border bg-background px-6 py-10 text-center">
            <Image
              src={flameLogo}
              alt=""
              width={64}
              height={64}
              sizes="64px"
              className="size-16"
            />
            <Heading as="p" size="md">
              Fight for our future.
            </Heading>
            <Text size="base">sapiensfirst.org</Text>
            <figcaption>
              <Text size="caption" tone="muted">
                Video end card. Paper, flame, Barlow Condensed 800, held 2
                seconds. It enters with one quick coral wipe, then holds still.
              </Text>
            </figcaption>
          </figure>
          <Card tone="subtle" size="sm" className="max-w-3xl">
            <Heading as="h3" size="sm">
              Channel notes
            </Heading>
            <Text size="base">
              Newsletter, Phase 2: one email, one ask, written as a person.
              LinkedIn: short, your voice, never two posts within 24 hours. X: a
              hook plus 3 to 5 replies under 280 characters, with the Substack
              link only last. Instagram: visual first, never text alone. Luma
              and Discord: real logos, times with a time zone and your yes
              first.
            </Text>
          </Card>
          <div className="flex max-w-3xl flex-col gap-3">
            <Heading as="h3" size="sm">
              Five-point editorial check
            </Heading>
            <ol className="flex list-decimal flex-col gap-2 pl-5">
              <li>
                <Text size="base">
                  Skim. Headings and bold text alone tell the story.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Mechanics. Plain English, sentence-case headlines, no serial
                  comma in new copy, dates clear and times labeled PT. The
                  serial comma is still open.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Ask. One concrete ask, verb first, effort shown when known.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Facts and privacy. Every fact has a source, links work on a
                  phone, no personal details and anonymous donors stay
                  anonymous.
                </Text>
              </li>
              <li>
                <Text size="base">
                  Lint and approval. memo-lint reaches 0 FAIL, required
                  spot-checks are done and Rohan has said yes.
                </Text>
              </li>
            </ol>
          </div>
          <PromptBlock title="Editorial prompt" body={editorialPrompt} />
        </Container>
      </Section>
    </main>
  );
}
