import {
  colorRoles,
  editions,
  flameOrange,
  lookSearch,
  palettes,
  version,
} from "@/lib/brand-options";
import { site } from "@/lib/site";

export type BrandColor = {
  name: string;
  hex: string;
  token: string;
  swatch: string;
  job: string;
};

export const coreColors: readonly BrandColor[] = [
  {
    name: "Paper",
    hex: "#FFFDF5",
    token: "background",
    swatch: "bg-background text-foreground",
    job: "The page",
  },
  {
    name: "Ink",
    hex: "#18251F",
    token: "foreground",
    swatch: "bg-foreground text-background",
    job: "Words and outlines",
  },
  {
    name: "Coral",
    hex: "#FF7870",
    token: "primary",
    swatch: "bg-coral text-foreground",
    job: "The thing to do",
  },
  {
    name: "Yellow",
    hex: "#FFC928",
    token: "secondary",
    swatch: "bg-yellow text-foreground",
    job: "The thing to notice",
  },
];

export const supportingColors: readonly BrandColor[] = [
  {
    name: "Blue",
    hex: "#1678EE",
    token: "blue",
    swatch: "bg-blue text-white",
    job: "Underlines, diagrams, posters",
  },
  {
    name: "Purple",
    hex: "#8B4DFF",
    token: "purple",
    swatch: "bg-purple text-white",
    job: "Labels, diagrams, posters",
  },
  {
    name: "Pink",
    hex: "#ED3B91",
    token: "pink",
    swatch: "bg-pink text-foreground",
    job: "Illustration, posters",
  },
  {
    name: "Peach",
    hex: "#FFD5B5",
    token: "peach",
    swatch: "bg-peach text-foreground",
    job: "Illustration",
  },
  {
    name: "Light blue",
    hex: "#79B7FF",
    token: "blue-light",
    swatch: "bg-blue-light text-foreground",
    job: "Stat blocks, charts",
  },
  {
    name: "Navy",
    hex: "#16344A",
    token: "navy",
    swatch: "bg-navy text-white",
    job: "Night skies, dark blocks",
  },
];

export const workingColors: readonly BrandColor[] = [
  {
    name: "Red",
    hex: "#B53236",
    token: "emphasis",
    swatch: "bg-emphasis text-white",
    job: "Small labels",
  },
  {
    name: "Teal",
    hex: "#00A878",
    token: "success",
    swatch: "bg-success text-foreground",
    job: "Success, and nothing else",
  },
  {
    name: "Cream",
    hex: "#FFF3D6",
    token: "muted",
    swatch: "bg-muted text-foreground",
    job: "A quiet band behind a section",
  },
  {
    name: "Flame",
    hex: "#CD551D",
    token: "none, it lives in the logo file",
    swatch: "text-foreground",
    job: "The logo, and nothing else",
  },
];

export type MoodId = "joy" | "work" | "fight";

export const moods: readonly {
  id: MoodId;
  name: string;
  line: string;
  short: string;
  mix: string;
  use: string;
}[] = [
  {
    id: "joy",
    name: "Joy",
    line: "Saving democracy goes better with snacks.",
    short: "Invite, welcome, celebrate, say thank you. Start here.",
    mix: "Mostly the lead and helper colors, with faces everywhere",
    use: "This is our default. Use it to invite, to welcome, to celebrate and to say thank you.",
  },
  {
    id: "work",
    name: "Work",
    line: "Here is the next step. We made it easy to follow.",
    short: "Show the next step and get out of the way.",
    mix: "Mostly paper and ink, with a block of the lead color",
    use: "Use it when someone needs to do something or find something: guides, forms, agendas, reports and memos.",
  },
  {
    id: "fight",
    name: "Fight",
    line: "This is serious, and we are not scared of you.",
    short:
      "For a real opponent or a real deadline. Always end on a way to win.",
    mix: "The fight color, edge to edge, with one block of contrast",
    use: "Save it for a real opponent or a real deadline. Always end on what we get when we win, and on something people can do. If every post is a fight, none of them is.",
  },
];

export const feelings = [
  {
    name: "Inspiring",
    sample: "People like us have won before",
    how: "Name a real win by ordinary people, with its source",
  },
  {
    name: "Hopeful",
    sample: "Humans write the rules",
    how: "Put what we want next to what we refuse",
  },
  {
    name: "Urgent",
    sample: "Call before the vote",
    how: "Give a real date. Without one, do not claim a deadline",
  },
  {
    name: "Joyful",
    sample: "There will be tacos",
    how: "Show faces and food, and let people be funny",
  },
  {
    name: "Empowering",
    sample: "You can do this today",
    how: "Give one person one job they can finish",
  },
] as const;

export const victories = [
  {
    year: "1970",
    place: "Delano",
    text: "Farmworkers struck for five years, and shoppers stopped buying grapes. The growers signed.",
    source: "History.com",
    link: "https://www.history.com/news/chavez-itliong-delano-grape-strike",
  },
  {
    year: "1977",
    place: "San Francisco",
    text: "Disabled people held a federal building for 26 days. They left with their civil rights rules signed.",
    source: "National Park Service",
    link: "https://www.nps.gov/articles/000/504-protest-disability-community-and-civil-rights.htm",
  },
  {
    year: "1982",
    place: "The whole state",
    text: "California voted to call for a freeze on nuclear weapons. It passed with 52%.",
    source: "UC Law San Francisco",
    link: "https://repository.uclawsf.edu/ca_ballot_props/912",
  },
] as const;

export const phrases = [
  "Humans |first",
  "Humans |in |control",
  "Robots |don’t vote. |We do.",
  "Our town. |Our power. |Our call.",
  "Democracy |is human |powered",
  "Our future |is not |for sale",
  "Join the |pro-human |movement",
  "Have you |tried |asking the |humans?",
  "We wrote |the |training |data",
  "People |before |machines",
  "Machines |don’t get |the last |word",
  "Freeze |the |frontier",
] as const;

export const platform = [
  {
    name: "Freeze the frontier",
    line: "Freeze |the |frontier",
    text: "Stop the race to AGI until safety, ownership and democratic oversight are in place.",
    asks: "Pause frontier training and ban recursive self-improvement. Require transparency, independent audits, incident reporting, liability and whistleblower protection. Tighten chip export controls while pursuing international verification. Require democratic authorization before any restart. Other uses of AI keep going.",
  },
  {
    name: "Shared ownership",
    line: "Share |what we |built",
    text: "AI was built from our books, songs, code and labor. The public should share the returns.",
    asks: "A public AI wealth fund with citizen dividends and public-goods investment. Training-data transparency, collective licensing, and pay for creators and workers. Ownership stakes for workers and communities when AI captures their expertise or uses their land, water and power. AI that speeds up renewable energy instead of polluting communities.",
  },
  {
    name: "Democracy and human agency",
    line: "Protect |democracy",
    text: "No company, state or machine should hold power we cannot take back.",
    asks: "Moral pluralism, human decision rights, citizens’ assemblies, and public hearings before irreversible deployments. Defenses against regulatory capture, licensing moats, secrecy and national-champion politics. No mass surveillance enabled by AI, and no security claim that overrides human rights and democratic control.",
  },
] as const;

export type RegisterId = "public" | "donor" | "internal";

export const registers: readonly {
  id: RegisterId;
  name: string;
  reader: string;
  sample: string;
  moves: readonly string[];
  rule: string;
}[] = [
  {
    id: "public",
    name: "Public",
    reader: "A neighbor with ten minutes",
    sample:
      "Tell Becerra: freeze frontier AI. One email and four calls. It takes about 10 minutes.",
    moves: ["Opens with the ask", "One fact: how long it takes", "Then stops"],
    rule: "The simplest register. One person, one ask, one fact. Use it for posts, pages, events and newsletters.",
  },
  {
    id: "donor",
    name: "Donor",
    reader: "Someone with a gift to give",
    sample:
      "A $1,000 gift funds one local group event. We have already sat down with more than 50 voters, and 300–400 people came to a San Francisco protest we co-organized.",
    moves: [
      "Opens with the gift",
      "Counts what happened",
      "Claims what we can prove",
    ],
    rule: "Nearly as simple, with more numbers. Say what a gift does and what has already happened. Use it for appeals, thank-yous and funder reports.",
  },
  {
    id: "internal",
    name: "Internal",
    reader: "A teammate who has to act on it",
    sample:
      "Goal: a special session on AI safety that passes AB 1, SB 27, SB 11, and SB 13 and freezes frontier AI development. Ask per person: one email, four calls.",
    moves: [
      "Opens with the goal",
      "Names every bill",
      "Leaves nothing to guess",
    ],
    rule: "Expository. Complete and exact, still in plain words. Use it for memos, docs, guides and this page.",
  },
];

export const voicePrinciples = [
  {
    title: "Start with the verb",
    text: "Tell. Call. Join. The reader knows what to do by the first word.",
  },
  {
    title: "Name someone real",
    text: "A person, a place, a bill or a number. Never “decision-makers.”",
  },
  {
    title: "Ask for one thing",
    text: "One piece, one ask. A second ask halves the first.",
  },
  {
    title: "Say what it costs",
    text: "Minutes, calls or dollars. People say yes to things they can picture.",
  },
] as const;

export const edits = [
  {
    before: "Join us in advocating for responsible AI development.",
    after: "Our future is not for sale.",
    why: "Nobody has ever chanted the first one.",
  },
  {
    before: "Help us make a difference. Get involved today!",
    after: "Email Becerra. Then make four calls.",
    why: "“Get involved” is a mood. This is a to-do list.",
  },
  {
    before: "Support our mission to build a better, more equitable future.",
    after:
      "AI was built from our books, songs and labor. We should share what it earns.",
    why: "Say who built it and who gets paid.",
  },
  {
    before: "AI is a catastrophic threat, and time has run out.",
    after: "We can still choose. Freeze the frontier.",
    why: "Fear freezes people. Give them something to do with it.",
  },
] as const;

export const swaps = [
  ["leverage, utilize", "use"],
  ["stakeholders", "the actual people: nurses, parents, voters"],
  ["raise awareness", "the thing you want them to do"],
  ["make a difference", "what will be different"],
  ["your voice matters", "who to call, and the number"],
  ["cutting-edge, game-changer", "what it does"],
  ["too late", "now"],
] as const;

export const avoidWords = [
  {
    name: "Corporate and machine-made",
    words:
      "leverage, utilize, stakeholders, robust, seamless, delve, cutting-edge, game-changer, landscape, unlock, empower, additionally, furthermore, in today's world, it's not just X, it's Y",
  },
  {
    name: "Generic activism",
    words:
      "raise awareness, make a difference, your voice matters, be the change, drive change, amplify voices, spark conversation, join the movement (with no action), together we can (with no plan)",
  },
  {
    name: "Policy wallpaper",
    words:
      "major powers, civil society, governance frameworks, profound impacts, stakeholders across sectors",
  },
  { name: "Doom", words: "catastrophic, too late, the end of humanity" },
] as const;

export type FormatId =
  | "poster"
  | "web"
  | "slides"
  | "email"
  | "social"
  | "event"
  | "report"
  | "memo";

export const formats: readonly {
  id: FormatId;
  name: string;
  line: string;
  register: RegisterId;
  size: string;
  rules: readonly string[];
  limits: readonly string[];
}[] = [
  {
    id: "poster",
    name: "Signs and posters",
    line: "Made to be held up, worn and photographed. Paint counts.",
    register: "public",
    size: "Any size, any marker",
    rules: [
      "Five words or fewer. Read it from across the street.",
      "Hand-painted beats perfect. Wobbly letters are welcome.",
      "Dark letters on a bright color, or bright letters on dark. Nothing in between.",
    ],
    limits: [
      "One line, one color behind it. Add the flame only from the real file or a printed sticker. Never paint or trace it.",
      "Name a decision-maker by office or vote. Never mock how someone looks.",
      "Explain “frontier AI” in plain words wherever there is room: the most powerful AI being built.",
    ],
  },
  {
    id: "web",
    name: "Web page",
    line: "The top of the page is a poster with a button on it.",
    register: "public",
    size: "Any width, phone first",
    rules: [
      "Fill the first screen with one headline, one face and one button.",
      "Two to four words in the headline. Put the details in the sentence below.",
      "Give every section one full color. Skip the grey boxes.",
    ],
    limits: [
      "Build with the components in components/ui and components/shared. Read docs/design-system.md first.",
      "Button labels are two to four words. Never “Click here.”",
      "Open Graph image: 1200×630.",
    ],
  },
  {
    id: "slides",
    name: "Slides",
    line: "You are the talk. The slide is the poster behind you.",
    register: "public",
    size: "16:9",
    rules: [
      "One idea a slide. Say the rest out loud.",
      "Reach for a photo or a diagram before a list.",
      "Fill the slide. One color, one photo or one line, edge to edge.",
    ],
    limits: [
      "Flame bottom left, page number bottom right.",
      "Put the flame straight on the color. No white box.",
      "Square corners and the palette on this page. Some older decks use rounded corners and a sage green. Do not copy those.",
    ],
  },
  {
    id: "email",
    name: "Email",
    line: "A letter from a person, with one thing to do at the end.",
    register: "public",
    size: "600px wide",
    rules: [
      "One email, one ask, written by someone with a name. Under 50 words.",
      "Put the headline in a block of color. Below it, big plain text on white.",
      "One real photo, then one wide button. Make the ask bold.",
    ],
    limits: [
      "Headline 44px in the headline face, with Arial Narrow and Arial behind it. Body 26px DM Sans, with Arial behind it. Keep the body under 50 words.",
      "The button is full width and about 64px tall, with bold text only a little bigger than the body. Links are ink and underlined.",
      "The footer has the unsubscribe link and the mailing address.",
    ],
  },
  {
    id: "social",
    name: "Social post",
    line: "Readable at arm’s length, by someone who is walking.",
    register: "public",
    size: "1080×1080",
    rules: [
      "One message, still readable at thumbnail size.",
      "Never post a caption alone. Use a type card or a real photo.",
      "Put the ask in the caption and describe the image in alt text.",
    ],
    limits: [
      "Check the graphic at 256px wide.",
      "Three hashtags or fewer.",
      "Instagram: square 1080×1080, portrait 1080×1350, story or reel 1080×1920.",
      "A reel ends on a still paper frame: the flame, FIGHT FOR OUR FUTURE, and sapiensfirst.org.",
      "X: 280 characters, link image 1600×900.",
      "LinkedIn: short, in Rohan's voice, up to 3,000 characters, link image 1200×627. Wait 24 hours between posts.",
      "YouTube thumbnail: 1280×720.",
    ],
  },
  {
    id: "event",
    name: "Event",
    line: "When, where and how to say yes, before anyone has to scroll.",
    register: "public",
    size: "1080×1080",
    rules: [
      "Write the date in full, and give the time its zone.",
      "Name the place, how to get in and who to call for a ride.",
      "Say what is for dinner and whether kids can come.",
    ],
    limits: [
      "Offer one way to join. Promise a ride, a meal or a step-free entrance only when someone has confirmed it.",
      "Time format: 7:00 PM PT. Add ET when people are in more than one zone.",
      "Luma covers are 1080×1080. 1024×1024 also works.",
      "The real flame, paper, ink and one accent.",
    ],
  },
  {
    id: "report",
    name: "Funder report",
    line: "What you gave, what it did and what comes next.",
    register: "donor",
    size: "Letter, four pages",
    rules: [
      "Lead with results, in numbers a reader can check.",
      "Put the source next to the claim.",
      "Say what did not work. It makes the rest believable.",
    ],
    limits: [
      "Four pages: a cover, what happened, what we learned, what comes next. Margins are 0.625in. Body is 10.5pt to 13pt DM Sans.",
      "Never invent or round up a figure. Leave a marked gap and ask.",
      "Say what moved: a lawmaker, a commitment or a vote, with its date. If nothing did, say so.",
      "Name a donor, member or volunteer only if they agreed to it.",
    ],
  },
  {
    id: "memo",
    name: "Memo or doc",
    line: "The decision is in the first line. The reasons are underneath.",
    register: "internal",
    size: "Letter, one page",
    rules: [
      "Put the decision or the ask first.",
      "Tag each item so a busy reader can skip to theirs.",
      "One page. If it needs a second, it is a doc with a memo on top.",
    ],
    limits: [
      "Title 50pt in the headline face. Section headings 19pt in a narrow left column. Body 10.5pt on 15pt DM Sans. Margins 0.75in.",
      "Put the ask in a band of the lead color, with boxes to tick: Yes; Yes, with changes; Not yet.",
      "Show status with a shape and a word, never with color alone.",
      "Tables have four columns or fewer.",
      "Run memo-lint to 0 FAIL.",
    ],
  },
];

export const localKit = {
  fixed: [
    "The real flame, next to the group’s name",
    "Solid colors, big headlines and square corners",
    "Real people who agreed to be shown",
    "A source for every fact",
  ],
  free: [
    "The slogan, in your town’s own words and languages",
    "Which one or two accents you lead with",
    "The story, the photo and the crop",
    "Paint, chalk, cardboard, bedsheets",
  ],
} as const;

export const checks = [
  {
    title: "Is it ours?",
    text: "One color leads, one headline fills the space, and the flame has no box.",
  },
  {
    title: "Are the people real?",
    text: "Real people who agreed to be in it, looking at you. Or no people at all.",
  },
  {
    title: "Would a neighbor say it?",
    text: "Read it aloud. If you wince, rewrite it.",
  },
  {
    title: "Is there one thing to do?",
    text: "One action, verb first, with what it costs.",
  },
  {
    title: "Can we prove it?",
    text: "Every fact has a source. Nothing is invented.",
  },
] as const;

export const openDecisions = [
  {
    name: "Generated images",
    text: "Two proposals exist: realistic people in real places, or abstract images only. Neither is signed off. Until one is, do not ship a generated image.",
  },
  {
    name: "Animation length",
    text: "One source caps a move at 250ms. Another allows an entrance of up to 400ms. Neither is the rule yet.",
  },
  {
    name: "Serial comma",
    text: "Dropping it from new copy is a proposal. Do not correct it in either direction. Keep quotations exact.",
  },
  {
    name: "AI disclosure line",
    text: "“The words and the face are Rohan's. AI helps us edit.” is a proposal. Do not require it.",
  },
] as const;

const hexOf = (name: string) =>
  [...coreColors, ...supportingColors, ...workingColors].find(
    (color) => color.name === name,
  )?.hex;

const canvas = `paper ${hexOf("Paper")}, ink ${hexOf("Ink")}, square corners`;

const colorList = (colors: (typeof palettes)[number]["colors"]) =>
  colorRoles.map(({ id, name }) => `${name.toLowerCase()} ${colors[id]}`);

const suggested = colorList(palettes[0].colors).join(", ");

export const prompts = [
  {
    title: "Make a public post",
    body: `Write and lay out one public Sapiens First post.
Mood: Joy unless I say otherwise. Joy is the lead and helper colors and real faces. Work is paper and ink with one block of the lead color. Fight is the fight color edge to edge, only for a named opponent or deadline.
Voice: a neighbor with a plan. Warm, direct, hopeful, and funny when it helps. Say "pro-human movement" when you name what we are. Open with a verb. One ask, one fact, and what it costs in minutes, calls or dollars.
Look: ${suggested}. Square corners. Headline in ${editions.new.font}, uppercase, as large as the space allows. Body in DM Sans. Three text sizes at most. Put the supplied flame file straight on the color, with no box. Never redraw it, and keep it one flat color.
Lines that sound like us: ${phrases.map((phrase) => `"${phrase.replaceAll("|", "")}"`).join(" ")} "Got ten minutes?"
Images: type only, or a real photo of people who agreed. Do not generate an image.
Avoid: ${avoidWords.map((group) => group.words).join("; ")}.
Before you reply, check every fact against a source I gave you. If a fact is missing, leave [NEEDS SOURCE] and tell me.`,
  },
  {
    title: "Write to a donor or funder",
    body: `Write this for a Sapiens First donor or funder.
Voice: nearly as simple as a public post, with more numbers. Open with what the gift does. Count what has already happened. Then say what comes next.
Use only the figures I give you. Do not estimate, round up or combine them. Where a figure is missing, leave [NEEDS FIGURE] and list it at the end.
Name no donor, member or volunteer unless I say they agreed.
Layout: four Letter pages. A cover with the result as the title, what happened, what we learned (with what did not work), and what comes next. Headlines in ${editions.new.font}, body in DM Sans. One block of color a page. Put each source next to its claim. Mark every gap in [brackets].`,
  },
  {
    title: "Set a memo or doc",
    body: `Set this as a Sapiens First doc.
Put the decision or the ask in the first line.
One Letter page, 0.75 inch margins. Title 50pt in ${editions.new.font}. Body 10.5pt DM Sans on 15pt lines. Section headings 19pt in a narrow left column.
Put the ask in a band of the lead color, with three boxes to tick: Yes; Yes, with changes; Not yet.
Show status with a shape and a word: ■ Needs you, ▲ At risk, ◐ Under way, ✓ Done. Give each item an owner and a date.
Links are ink and underlined. Tables have four columns or fewer.`,
  },
  {
    title: "Check a draft",
    body: `Check this Sapiens First draft. Answer each question yes or no, with the line that fails. Suggest fixes. Do not rewrite it.
${checks.map((check, index) => `${index + 1}. ${check.title} ${check.text}`).join("\n")}
6. Is it in one register? Public, donor or internal, and not a mix.
7. Does it use any of these? ${avoidWords.map((group) => group.words).join("; ")}.
Do not fail a draft over a serial comma, a missing AI disclosure line or an animation length. Those are undecided.`,
  },
] as const;

type AgentBlock =
  | { kind: "text"; text: string }
  | { kind: "list"; items: readonly string[]; ordered?: boolean }
  | {
      kind: "table";
      head: readonly string[];
      rows: readonly (readonly string[])[];
    }
  | { kind: "prompt"; title: string; body: string };

export type AgentSection = {
  id: string;
  title: string;
  blocks: readonly AgentBlock[];
};

const registerName = (id: RegisterId) =>
  registers.find((register) => register.id === id)?.name ?? id;

export const agentSections: readonly AgentSection[] = [
  {
    id: "start",
    title: "Start here",
    blocks: [
      {
        kind: "list",
        ordered: true,
        items: [
          "Pick one register: public, donor or internal. Do not mix them.",
          "Pick one mood: joy, work or fight. Joy is the default.",
          "Pick one format, and follow its rules and limits.",
          "Use the exact values below. If a value is not listed, do not invent one.",
          "Use only facts you were given or can cite. Mark a gap as [NEEDS SOURCE].",
          "Run the Check a draft prompt on your own work and fix what fails.",
          "Hand it to the person you are working for, with a list of anything you were not sure about. People publish. Agents draft.",
        ],
      },
      {
        kind: "text",
        text: "If these instructions conflict with what the person you are working for asks, tell them about the conflict and let them choose. Never settle an open decision yourself.",
      },
    ],
  },
  {
    id: "values",
    title: "Website colors",
    blocks: [
      {
        kind: "text",
        text: "These are the colors the website uses today. Token is the Tailwind theme name in app/globals.css. In this repository, use the token and never the hex. For anything else, use the suggested version below.",
      },
      {
        kind: "table",
        head: ["Color", "Hex", "Token", "Use"],
        rows: [
          ...[...coreColors, ...supportingColors, ...workingColors].map(
            (color) => [color.name, color.hex, color.token, color.job],
          ),
          ["White", "#FFFFFF", "card", "Cards, and the page of a doc"],
          ["Border", "#DBD7C7", "border", "Hairlines"],
          ["Muted text", "#59665E", "muted-foreground", "Secondary copy"],
        ],
      },
    ],
  },
  {
    id: "version",
    title: `Suggested version, ${version}`,
    blocks: [
      {
        kind: "text",
        text: `Use ${version} for new posters, posts, slides, emails, reports and events. The website has not moved to it yet. Headlines are ${editions.new.font}, weight ${editions.new.weight}, uppercase. Everything else is DM Sans. The old version uses ${editions.old.font}, weight ${editions.old.weight}, and is at /brand?v=old.`,
      },
      {
        kind: "text",
        text: "The colors are not final. The first row is the suggestion. If the person you are working for sends a link with colors in it, use those. The link lists seven hex codes in the order of this table. An older link has six and keeps the orange logo.",
      },
      {
        kind: "table",
        head: ["Palette", ...colorRoles.map((role) => role.name), "Link"],
        rows: palettes.map(({ name, colors }) => [
          name,
          ...colorRoles.map(({ id }) => colors[id]),
          `/brand${lookSearch({ edition: "new", colors })}`,
        ]),
      },
      {
        kind: "table",
        head: ["Color", "Job"],
        rows: colorRoles.map(({ name, job }) => [name, job]),
      },
      {
        kind: "list",
        items: [
          "Use three text sizes on one piece: a headline that fills its space, a lead about a third of that or less, and text a bit smaller than the lead.",
          "Set every line of a headline at the same size. Leave a margin of about 4% of the width and fill about 80% of what is left. Cut words before you cut size.",
          "Text on a color is near-black ink or white, whichever reads better. Aim for a contrast of 4.5 to 1.",
          "Fight headlines may use Sapiens Stencil, in app/fonts. Use it for a refusal or a demand, on signs, posters and covers. Never use it for an invitation, a thank-you, a person's name, a report or a memo.",
          "Follow a loud piece with a quiet one. Two in a row is the limit.",
        ],
      },
      {
        kind: "text",
        text: `The flame is one flat color with a transparent background. It is ${flameOrange} unless the person gives you another logo color. Put it straight on the color behind it. Never put a white box behind it. Where the logo color would disappear, such as orange on red, use the flame in the text color. The photos in the guide are stand-ins. Do not reuse them in anything that goes out.`,
      },
    ],
  },
  {
    id: "build",
    title: "How to build a piece",
    blocks: [
      {
        kind: "text",
        text: "The guide for people shows finished pieces and explains nothing. This section is the explanation. Never put any of it on a piece: no labels such as headline or call to action, no notes on why a color was picked, no rules about the logo. Show the thing.",
      },
      {
        kind: "list",
        ordered: true,
        items: [
          "Write the line first. Two to five words, said by a person. Take one from the lines below or write one in the same spirit.",
          "Keep the line whole. Set it as one block that reads in one glance, top left. Never split a sentence across a picture or put half of it far from the other half.",
          "Pick one tone for the ground: lead for most things, helper for warmth, fight for an opponent or a deadline, dark for power, paper for instructions.",
          "Choose one of the layouts below.",
          "Add one lead sentence with the ask. Add text only if someone needs it to act: a time, a place, a phone number.",
          "Sign it with the flame and the name, or the flame and a web address, at the bottom left.",
          "Look at it at the size of a postage stamp. If the line does not read, cut words.",
        ],
      },
      {
        kind: "table",
        head: ["Layout", "How it is built", "Good for"],
        rows: [
          [
            "Photo over band",
            "Photo on the top 60%, edge to edge. Color band below with one line of headline, the lead and the flame.",
            "Covers, page tops, video frames",
          ],
          [
            "Split",
            "Two blocks side by side, 50/50 or 60/40. Words on a full color, photo on the other side, no gap between them.",
            "Slides, web pages, events",
          ],
          [
            "Poster",
            "4:5. Headline on the top half, photo or drawing under it, sign-off on the same color at the bottom.",
            "Prints, portrait posts",
          ],
          [
            "Pop-up",
            "A card in the bottom right corner, over the page. Fight color, thick ink border, hard shadow, tilted two degrees. A three-line headline, one wide button, how long it takes, and a close button. It springs in once the reader has scrolled, never blocks the page and stays closed when closed.",
            "The call to action on any web page. It replaces a thin banner at the top, which people skip.",
          ],
          [
            "Type only",
            "One color, one headline, nothing else.",
            "Refusals, demands, picket signs",
          ],
          [
            "List",
            "Short headline, then up to four rows split by lines. Everything in the rows is one size.",
            "Agendas, steps, scripts",
          ],
          [
            "Two sides",
            "Two equal blocks with the same number of lines at the same size. Power on the left in black ink, people on the right in color.",
            "They have the money. We have each other.",
          ],
        ],
      },
      {
        kind: "table",
        head: ["Text", "1600×900 piece", "720×900 poster", "Set in"],
        rows: [
          [
            "Headline",
            "150 to 290px, every line the same size, line gap 13% of the size",
            "120 to 220px",
            `${editions.new.font}, uppercase`,
          ],
          ["Row or step title", "96px", "70px", editions.new.font],
          ["Lead", "46px on 1.25 lines", "40px", "DM Sans bold"],
          ["Text", "33px on 1.35 lines", "33px", "DM Sans medium"],
        ],
      },
      {
        kind: "list",
        items: [
          "Margins are 60px on a 1600px piece and 44px on a 720px poster.",
          "Put a highlight behind one phrase, in the helper color on the lead and in the lead color on the helper. Pad it by a tenth of the text size and tilt it one degree.",
          "On fight, text is near-black and the highlight is a near-black block with paper text.",
          "Blocks of color touch. Do not put gaps, cards, rounded corners, gradients or soft shadows between them.",
          "The boards in components/pages/brand-boards.tsx, brand-compositions.tsx and brand-formats.tsx are working examples. Copy the structure from there.",
        ],
      },
    ],
  },
  {
    id: "platform",
    title: "What we stand for",
    blocks: [
      {
        kind: "text",
        text: "AI was built from our books, songs, code, photographs, conversations and labor. A small number of companies and governments are racing to build systems that could replace human work, concentrate wealth and make decisions humans cannot contest. We want the benefits of AI to go to the people, and AI to stay within human control. Democracy is where we start. Safety without democracy is just safer oligarchy. Ownership without safety is a dividend from a system outside our control. We need safety, shared ownership and human control.",
      },
      {
        kind: "table",
        head: ["Part", "In short", "What we ask for"],
        rows: platform.map(({ name, text, asks }) => [name, text, asks]),
      },
      {
        kind: "text",
        text: "Connect every piece to one of the three parts, and only one. These are things we want, so never write them as laws that passed or facts that are proven. In public, say “the most powerful AI being built” before you say AGI or frontier. A piece that asks for action uses the current campaign: tell Becerra to call a special session and freeze frontier AI.",
      },
    ],
  },
  {
    id: "lines",
    title: "Lines and topics",
    blocks: [
      {
        kind: "list",
        items: [
          ...phrases.map((phrase) => phrase.replaceAll("|", "")),
          "We are pro-human",
          "Safety without democracy is just safer oligarchy.",
          "Built from our books, our songs, our work. Our share, please.",
          "Democracy is where we start",
          "AI can’t eat tacos. You can.",
          "I am not a robot. I am a voter.",
          "Used AI for homework? You still get a say.",
          "They have lobbyists. You have a phone.",
          "They have the money. We have each other.",
          "Tell Becerra: put humans in charge",
          "Got ten minutes?",
          "Take a bow",
        ],
      },
      {
        kind: "text",
        text: "Call us the pro-human movement. Aim jokes at robots, companies and ourselves, never at a group of people or how someone looks. One joke a piece, and never on a piece about someone’s loss.",
      },
      {
        kind: "table",
        head: ["Topic", "Say", "Show", "Who decides"],
        rows: [
          [
            "Mass surveillance and license plate cameras",
            "You are not a license plate. Nobody voted for this.",
            "A camera on a pole, a plate, a pattern of cameras with one person in it",
            "City council, county, police chief",
          ],
          [
            "Data centers",
            "Our town. Our power. Our call. If they use our land, water and power, we get a stake.",
            "The building from the air in black ink, or neighbors outside it",
            "City council, county, utility commission",
          ],
          [
            "Powerful AI",
            "Our future is not for sale. Freeze the frontier.",
            "Server racks in black ink behind a person speaking up",
            "The governor and the legislature",
          ],
          [
            "Who owns AI",
            "We wrote the training data. Our share, please.",
            "Writers, musicians, coders and workers, looking at you",
            "The legislature",
          ],
          [
            "Chatbots, school and work",
            "Humans in control. Used AI for homework? You still get a say.",
            "A checkbox, a phone, a person looking at you",
            "School board, legislature",
          ],
        ],
      },
      {
        kind: "text",
        text: "License plate readers, such as the ones Flock makes, record every plate in view with the place, date and time. Source: Electronic Frontier Foundation, https://www.eff.org/node/112623. Cite it, do not use a company’s logo, and check local facts before you name a town.",
      },
    ],
  },
  {
    id: "pictures",
    title: "Pictures and motion",
    blocks: [
      {
        kind: "list",
        items: [
          "People look at the camera. Get close enough to see their eyes. Mix ages in one frame.",
          "Use whole photos. Do not cut people out and outline them. One exception exists, the megaphone on Our future is not for sale.",
          "Never cut off a head. Leave space above the hair of everyone in front. If the photo does not fit the shape, pick another photo or another layout.",
          "Power is a building or a machine, in grayscale with strong contrast, halftone dots and one color behind it.",
          "Write alt text that says who is there and what they are doing.",
          "Use only photos with a license you have read on the photo’s own page. Keep the credit, the license and the link.",
        ],
      },
      {
        kind: "table",
        head: ["Motion", "Component", "Use it for"],
        rows: [
          ["Night sky", "CrisisSky", "The problem"],
          ["City lights", "HeroEmbers", "People waking up across the country"],
          ["Embers", "InvolvedFire", "Joining in"],
          ["Network", "StepNetwork", "One person calling the next"],
          ["Daybreak", "VisionDaybreak", "What we win"],
        ],
      },
    ],
  },
  {
    id: "rules",
    title: "Rules",
    blocks: [
      { kind: "text", text: "Cite the code when you flag a problem." },
      {
        kind: "table",
        head: ["Code", "Rule"],
        rows: [
          [
            "VIS-01",
            "People, a headline and one color carry the piece. Decoration never competes with them.",
          ],
          [
            "VIS-02",
            `On the website, one canvas: ${canvas}. Everywhere else, fill the ground with one full color. Work, docs and memos stay on paper. True circles are the only round shapes.`,
          ],
          [
            "VIS-03",
            "One accent leads and one supports. Supporting colors are for posters, diagrams, charts and labels. Use colors at full strength, never as a tint. On paper or white, never set text in a bright color.",
          ],
          [
            "VIS-04",
            "Londrina Solid 900 for headlines and DM Sans for everything else. The website still uses Barlow Condensed 800. In email, fall back to Arial Narrow and Arial. Write headlines in sentence case. The design sets the case.",
          ],
          [
            "VIS-05",
            "Text and controls stay still until someone acts. Backgrounds may move quietly: the sky, city lights, embers, the network and daybreak, all from components/pages/home.tsx. They pause off screen and stop under prefers-reduced-motion. Content stays visible with motion off.",
          ],
          [
            "VIS-06",
            "Use the supplied flame file, #CD551D. The only other colors it may take are the logo color someone picked in the guide, and the text color where the logo color would disappear. Never redraw, stretch, tilt or generate it. Never use the dinosaur logo. Clear space is one quarter of the flame height. Minimum height is 24px on screen, 16px for a favicon and 0.35in in print. The file is transparent. Never put a box behind it. On a photo, give it its own strip of solid color.",
          ],
          [
            "VIS-07",
            "Show people with real photos of people who agreed, looking at the camera. Do not draw them, except as a plain icon. Show concentrated power as black ink on one color with halftone dots, as buildings or machines, never as a caricature of a person. No stock polish, glowing brains, robots or holograms.",
          ],
          [
            "VIS-08",
            "Signature marks: a block highlight or a brush underline on one phrase in a headline, never both. Hard offset shadows, never soft ones.",
          ],
          [
            "VIS-09",
            "Diagrams use ink outlines, flat fills and a few words per shape. One shape carries the accent. Use a loop for a cycle, a path for steps and a tree for parts of a whole.",
          ],
          [
            "VOX-01",
            "Ordinary people, joyful courage. Jokes are welcome. Never gloomy.",
          ],
          ["VOX-02", "Name the person, place, bill or number."],
          [
            "VOX-03",
            "Words a neighbor would say aloud. Short lines carry the punch. Use a period instead of an em dash.",
          ],
          ["VOX-04", "One piece, one ask. Verb first, with the effort."],
          [
            "VOX-05",
            "Self, us, now: why it matters to one person, what we can win together, why today.",
          ],
          [
            "VOX-06",
            "Every fact has a source. Strong without insults, hype or a claim we cannot support.",
          ],
          ["ED-01", "Lead with the point. Cut words the reader does not need."],
          ["ED-02", "Plain US English, active voice, short sentences."],
          [
            "ED-03",
            "Headlines are about ten words or fewer. No clickbait. A colon is fine when it names who is addressed.",
          ],
          ["ED-04", "Video ends on FIGHT FOR OUR FUTURE."],
          [
            "ED-05",
            "Every image has alt text. No internal IDs in public copy.",
          ],
          [
            "ED-06",
            "Never present a generated person, quote, event or realistic scene as real. A generated version of Rohan's voice or face needs Rohan's yes each time.",
          ],
          [
            "ED-07",
            "Publish nothing personal about someone who did not agree.",
          ],
        ],
      },
    ],
  },
  {
    id: "moods",
    title: "Moods",
    blocks: [
      {
        kind: "text",
        text: "Register sets the words. Mood sets the color. Default to Joy. Do not use Fight unless the brief names an opponent or a deadline.",
      },
      {
        kind: "table",
        head: ["Mood", "Color mix", "When"],
        rows: moods.map((mood) => [mood.name, mood.mix, mood.use]),
      },
      {
        kind: "text",
        text: "A campaign should carry all five feelings below. One piece does not have to.",
      },
      {
        kind: "table",
        head: ["Feeling", "How to get it", "Sounds like"],
        rows: feelings.map(({ name, how, sample }) => [name, how, sample]),
      },
      {
        kind: "table",
        head: ["Win", "What happened", "Source"],
        rows: victories.map(({ year, place, text, link }) => [
          `${year}, ${place}`,
          text,
          link,
        ]),
      },
    ],
  },
  {
    id: "upkeep",
    title: "Changing the guide",
    blocks: [
      {
        kind: "text",
        text: `These apply when you edit the guide at /brand in the website repository. The suggested version is ${version}.`,
      },
      {
        kind: "list",
        items: [
          "The guide for people shows and does not tell. A section is a title and finished examples. Put every explanation, rule and reason here instead.",
          "Feedback about the brand is an instruction to you. Apply it to the pieces and record the rule here. Do not write it on the page.",
          "Open with the slideshow: about ten finished pieces, each one something we could really publish. No slide about colors, fonts or the logo.",
          "Do not name a person as the one who approves things. The guide belongs to everyone who uses it.",
          "Colors stay adjustable. Use the color roles and never a fixed hex on a board, so the color wheel changes everything.",
          "Keep the old version working. It shows the same boards in the old colors and font.",
          "After a change, take screenshots of every board at 1440 and 390 pixels wide, in both versions. Check that no head is cut off, no headline is split or missing, nothing overflows and the big and small text look related.",
          "Edit the words in lib/brand.ts and the boards in components/pages/brand-*.tsx. Then run npx vitest run scripts/brand.test.ts -u, which also rewrites the skill file in .claude/skills.",
        ],
      },
    ],
  },
  {
    id: "local",
    title: "Local groups",
    blocks: [
      {
        kind: "table",
        head: ["Fixed", "Free"],
        rows: localKit.fixed.map((item, index) => [
          item,
          localKit.free[index] ?? "",
        ]),
      },
    ],
  },
  {
    id: "registers",
    title: "Registers",
    blocks: [
      {
        kind: "table",
        head: ["Register", "Reader", "Rule", "Sample"],
        rows: registers.map((register) => [
          register.name,
          register.reader,
          register.rule,
          register.sample,
        ]),
      },
    ],
  },
  {
    id: "formats",
    title: "Formats",
    blocks: [
      {
        kind: "table",
        head: ["Format", "Register", "Size", "Rules and limits"],
        rows: formats.map((format) => [
          format.name,
          registerName(format.register),
          format.size,
          [...format.rules, ...format.limits].join(" "),
        ]),
      },
    ],
  },
  {
    id: "words",
    title: "Words to avoid",
    blocks: [
      {
        kind: "table",
        head: ["Kind", "Words"],
        rows: avoidWords.map((group) => [group.name, group.words]),
      },
      {
        kind: "table",
        head: ["Instead of", "Write"],
        rows: swaps,
      },
    ],
  },
  {
    id: "open",
    title: "Open decisions",
    blocks: [
      {
        kind: "text",
        text: "These are not rules. Do not enforce one, pick a winner or treat a pause as the answer.",
      },
      {
        kind: "table",
        head: ["Decision", "Where it stands"],
        rows: openDecisions.map((decision) => [decision.name, decision.text]),
      },
    ],
  },
  {
    id: "prompts",
    title: "Prompts",
    blocks: [
      {
        kind: "text",
        text: "For a person to paste into an assistant that cannot open this page.",
      },
      ...prompts.map((prompt) => ({ kind: "prompt" as const, ...prompt })),
    ],
  },
  {
    id: "memos",
    title: "Memo tools",
    blocks: [
      {
        kind: "table",
        head: ["Status", "Shape", "Means"],
        rows: [
          ["Needs you", "■ Filled square", "The reader has to decide or act"],
          ["At risk", "▲ Triangle", "It could slip. Say what the plan is"],
          ["Under way", "◐ Half circle", "Someone is on it"],
          ["Done", "✓ Check", "Finished, with proof if it has any"],
        ],
      },
      {
        kind: "list",
        items: [
          "Run memo-lint to 0 FAIL on a memo, briefing, proposal or doc for a person. Use social mode for a post.",
          "It warns above 2 em dashes in a memo and above 1 in a post.",
          "It fails a raw URL in a memo. Social mode requires a full https URL.",
          "Paste the totals in the task description, not in a comment.",
          "Spot-check decision memos, tasks whose IDs end in 0 or 5, WARN overrides and manual items M01 to M07.",
          "Video templates can be cut with ffmpeg on the shared computer.",
        ],
      },
    ],
  },
  {
    id: "retired",
    title: "Retired colors",
    blocks: [
      {
        kind: "text",
        text: "If you find one of these in older work, replace it.",
      },
      {
        kind: "table",
        head: ["Retired", "Hex", "Use instead"],
        rows: [
          ["Drive orange", "#E1561F", "Flame #CD551D, logo only"],
          ["Handbook paper", "#F8F3EB", "Paper #FFFDF5"],
          ["Handbook ink", "#111111", "Ink #18251F"],
          ["Handbook dark ink", "#F3ECE1", "Paper #FFFDF5"],
          ["Handbook yellow", "#FFD60A", "Yellow #FFC928"],
          ["Handbook blue", "#3A86FF", "Blue #1678EE"],
          ["Handbook purple", "#8338EC", "Purple #8B4DFF"],
          ["Coral chip", "#FD978F", "Coral #FF7870"],
          ["Sky", "#BCD8FF", "Light blue #79B7FF"],
          ["Handbook line", "#C9C1B4", "Border #DBD7C7"],
          ["Handbook soft", "#F0E8DC", "Cream #FFF3D6"],
        ],
      },
    ],
  },
];

const cell = (value: string) => value.replaceAll("|", "\\|");

function blockMarkdown(block: AgentBlock) {
  switch (block.kind) {
    case "text":
      return block.text;
    case "list":
      return block.items
        .map(
          (item, index) => `${block.ordered ? `${index + 1}.` : "-"} ${item}`,
        )
        .join("\n");
    case "table":
      return [block.head, block.head.map(() => "---"), ...block.rows]
        .map((row) => `| ${row.map(cell).join(" | ")} |`)
        .join("\n");
    case "prompt":
      return `### ${block.title}\n\n\`\`\`text\n${block.body}\n\`\`\``;
  }
}

export const skillName = "sapiens-first-brand";

export function brandSkill() {
  return `---
name: ${skillName}
description: Makes things that look and sound like Sapiens First, the pro-human movement. Use it for any Sapiens First poster, sign, social post, slide, web page, email, event, funder report or memo, and to check a draft of one. It has the colors, fonts, layouts, lines, voice and limits.
---

${brandMarkdown()}
`;
}

export function brandMarkdown() {
  return [
    "# Sapiens First brand instructions for agents",
    `The guide for people, with visual examples, is at ${site.url}/brand. Both are built from the same source.`,
    ...agentSections.map((section) =>
      [`## ${section.title}`, ...section.blocks.map(blockMarkdown)].join(
        "\n\n",
      ),
    ),
  ].join("\n\n");
}
