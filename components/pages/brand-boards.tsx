import type { ReactNode } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { Headline } from "@/components/pages/brand-headline";
import {
  Flame,
  Photo,
  Sign,
  type PhotoName,
} from "@/components/pages/brand-photos";
import {
  CrisisSky,
  HeroEmbers,
  InvolvedFire,
  StepNetwork,
  VisionDaybreak,
} from "@/components/pages/home";
import {
  checks,
  edits,
  phrases,
  platform,
  registers,
  swaps,
} from "@/lib/brand";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

export const tones = {
  lead: cn(styles.tone, styles.leadTone),
  highlight: cn(styles.tone, styles.highlightTone),
  fight: cn(styles.tone, styles.fightTone),
  accent: cn(styles.tone, styles.accentTone),
  dark: cn(styles.tone, styles.darkTone),
  paper: cn(styles.tone, styles.paperTone),
  pale: cn(styles.tone, styles.paleTone),
  slab: cn(styles.tone, styles.slabTone),
} as const;

export type Tone = keyof typeof tones;

export function Title({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <p className={cn(styles.face, styles.title, className)}>{children}</p>;
}

export function Mark({ children }: { children: ReactNode }) {
  return <span className={styles.mark}>{children}</span>;
}

export function Board({
  children,
  tone = "paper",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <div className="@container">
      <div className={cn(styles.board, tones[tone], className)}>{children}</div>
    </div>
  );
}

export function GlanceBoard() {
  return (
    <Board className="grid-cols-2 @2xl:grid-cols-12 @2xl:grid-rows-6">
      <Photo
        name="cheer"
        className="col-span-2 h-120 @2xl:col-span-7 @2xl:row-span-4 @2xl:h-auto"
      />
      <div
        className={cn(
          tones.lead,
          styles.pane,
          "col-span-2 @2xl:col-span-5 @2xl:row-span-3",
        )}
      >
        <Headline text="Humans |in |control" />
      </div>
      <div
        className={cn(
          tones.paper,
          styles.pane,
          "col-span-2 justify-center @2xl:col-span-5 @2xl:row-span-3",
        )}
      >
        <p className={styles.lead}>Tell Becerra: freeze frontier AI.</p>
        <span className={cn(styles.button, styles.lead)}>Take action</span>
        <p className={styles.text}>1 email + 4 calls · about 10 minutes</p>
      </div>
      <div
        className={cn(
          tones.highlight,
          styles.pane,
          "items-center justify-center @2xl:col-span-3 @2xl:row-span-2",
        )}
      >
        <Flame className="size-50" />
      </div>
      <div
        className={cn(
          tones.fight,
          styles.pane,
          "@2xl:col-span-4 @2xl:row-span-2",
        )}
      >
        <Headline text="Not |for sale" stencil />
      </div>
      <Photo
        name="laugh"
        className="col-span-2 h-90 @2xl:col-span-5 @2xl:row-span-2 @2xl:h-auto"
        sizes="40vw"
      />
    </Board>
  );
}

export function LogoBoard() {
  return (
    <Board tone="highlight" className="@2xl:grid-cols-2">
      <div className="grid place-items-center p-12">
        <div className={cn(styles.clear, "p-30")}>
          <Flame className="size-120" />
        </div>
      </div>
      <div className="grid @2xl:grid-rows-2">
        <div className={cn(tones.dark, "flex items-center gap-10 p-14")}>
          <Flame className="size-40 shrink-0" />
          <Title>
            Sapiens
            <br />
            First
          </Title>
        </div>
        <div
          className={cn(tones.lead, "flex items-end justify-around gap-8 p-14")}
        >
          {["size-60", "size-36", "size-18", "size-9"].map((size) => (
            <Flame key={size} className={size} />
          ))}
        </div>
      </div>
    </Board>
  );
}

const flames = [
  ["paper", "", "On paper"],
  ["lead", "", "On the lead color"],
  ["highlight", "", "On the helper color"],
  ["dark", "", "On dark"],
  ["pale", styles.recolor, "Recolored"],
  ["pale", styles.squash, "Squashed"],
  ["pale", "rotate-45", "Tipped over"],
  ["pale", styles.glow, "Glowing"],
] as const;

export function LogoUseBoard() {
  return (
    <Board className="grid-cols-2 @2xl:grid-cols-4 @2xl:grid-rows-2">
      {flames.map(([tone, effect, name], index) => (
        <div
          key={name}
          className={cn(
            tones[tone],
            "relative grid min-h-90 place-items-center @2xl:min-h-0",
          )}
        >
          <Flame className={cn("size-56", effect)} />
          <span className="absolute top-8 left-8">
            {index < 4 ? (
              <Check
                className="size-14"
                role="img"
                aria-label={`Yes: ${name}`}
              />
            ) : (
              <X className="size-14" role="img" aria-label={`No: ${name}`} />
            )}
          </span>
        </div>
      ))}
    </Board>
  );
}

const mixes = [
  [
    "Joy",
    [
      ["lead", 9],
      ["highlight", 5],
      ["paper", 2],
    ],
  ],
  [
    "Work",
    [
      ["paper", 12],
      ["lead", 4],
      ["dark", 1],
    ],
  ],
  [
    "Fight",
    [
      ["fight", 12],
      ["slab", 3],
      ["paper", 1],
    ],
  ],
] as const;

export function ColorUseBoard() {
  return (
    <Board className="grid-cols-3 grid-rows-[38rem] @2xl:grid-rows-1">
      {mixes.map(([name, bars]) => (
        <div key={name} className="flex flex-col">
          {bars.map(([tone, share], index) => (
            <div
              key={tone}
              className={cn(tones[tone], "flex flex-col p-10")}
              style={{ flex: `${share} 1 0`, padding: index ? 0 : undefined }}
            >
              {index === 0 && <Headline text={name} hug={0.6} max={2.1} />}
            </div>
          ))}
        </div>
      ))}
    </Board>
  );
}

export function TypeBoard() {
  return (
    <Board tone="lead" className="@2xl:grid-cols-5">
      <div className={cn(styles.pane, "@2xl:col-span-3")}>
        <Headline text="Say it |loud" />
      </div>
      <div
        className={cn(
          tones.paper,
          styles.pane,
          "justify-between @2xl:col-span-2",
        )}
      >
        <Title>
          ABCDEFGHI
          <br />
          JKLMNOPQR
          <br />
          STUVWXYZ
          <br />
          0123456789
        </Title>
        <p className={styles.lead}>
          ABCDEFGHIJKLM
          <br />
          NOPQRSTUVWXYZ
          <br />
          abcdefghijklm
          <br />
          nopqrstuvwxyz
          <br />
          0123456789
        </p>
      </div>
    </Board>
  );
}

export function SizesBoard() {
  return (
    <Board className="@2xl:grid-cols-5 @2xl:grid-rows-2">
      <div
        className={cn(
          tones.lead,
          styles.pane,
          "@2xl:col-span-3 @2xl:row-span-2",
        )}
      >
        <Headline text="Humans |go |first" />
      </div>
      <div className={cn(styles.pane, "@2xl:col-span-2")}>
        <p className={styles.lead}>
          Becerra can call lawmakers back to work. So let’s ask, all of us, this
          week.
        </p>
      </div>
      <div className={cn(tones.pale, styles.pane, "@2xl:col-span-2")}>
        <p className={styles.text}>
          Send one email and make four calls. We wrote a script for each one, so
          you never have to wonder what to say. Voicemail counts.
        </p>
      </div>
    </Board>
  );
}

const stencils = [
  ["Freeze", "fight"],
  ["Not for sale", "slab"],
  ["Hands off", "lead"],
  ["Shut it off", "paper"],
] as const;

export function StencilBoard() {
  return (
    <Board className="@2xl:grid-cols-2 @2xl:grid-rows-2">
      {stencils.map(([words, tone]) => (
        <div key={words} className={cn(tones[tone], styles.pane)}>
          <Headline text={words} stencil />
        </div>
      ))}
    </Board>
  );
}

export function MarksBoard() {
  return (
    <Board className="@2xl:grid-cols-2 @2xl:grid-rows-2">
      {(
        [
          [
            "paper",
            "The highlighter",
            <Headline key="a" text="We can [choose]" />,
          ],
          [
            "highlight",
            "The fat pen",
            <Title key="b" className="my-auto">
              Bring <span className={styles.brush}>everyone</span>
            </Title>,
          ],
          [
            "lead",
            "The hard shadow",
            <span
              key="c"
              className={cn(
                tones.paper,
                styles.edge,
                styles.hard,
                "my-auto block w-max px-12 py-8",
              )}
            >
              <Title>I’m in</Title>
            </span>,
          ],
          [
            "dark",
            "The ink line",
            <span key="d" className="my-auto block">
              <Title className={cn(styles.over, "py-4")}>One email</Title>
              <Title className={cn(styles.over, "pt-4")}>Four calls</Title>
            </span>,
          ],
        ] as const
      ).map(([tone, name, sample]) => (
        <div key={name} className={cn(tones[tone], styles.pane)}>
          {sample}
        </div>
      ))}
    </Board>
  );
}

const wall: readonly (readonly [PhotoName, string])[] = [
  ["march", "@2xl:col-span-7"],
  ["supper", "@2xl:col-span-5"],
  ["student", "@2xl:col-span-4"],
  ["friends", "@2xl:col-span-3"],
  ["umbrella", "@2xl:col-span-5"],
];

export function PhotosBoard() {
  return (
    <Board className="gap-3 @2xl:grid-cols-12 @2xl:grid-rows-2">
      {wall.map(([name, span]) => (
        <Photo
          key={name}
          name={name}
          className={cn("aspect-[4/3] @2xl:aspect-auto", span)}
        />
      ))}
    </Board>
  );
}

export function PowerBoard() {
  return (
    <Board className="@2xl:grid-cols-2">
      {(
        [
          ["They have |the money.", "dark", "dataCenter"],
          ["We have |each other.", "lead", "selfie"],
        ] as const
      ).map(([text, tone, photo], index) => (
        <div key={text} className="flex flex-col">
          <Photo
            name={photo}
            power={index === 0}
            className="min-h-90 flex-1 @2xl:min-h-0"
          />
          <div
            className={cn(
              tones[tone],
              styles.pane,
              "@2xl:h-100 @2xl:flex-none",
            )}
          >
            <Headline text={text} max={1.44} />
          </div>
        </div>
      ))}
    </Board>
  );
}

const box = (active: boolean) => ({
  shape: { fill: active ? "var(--lead)" : "var(--color-card)" },
  text: { fill: active ? "var(--on-lead)" : "var(--ink)" },
});

type Dot = readonly [x: number, y: number];

function Arrow({ from, bend, to }: { from: Dot; bend: Dot; to: Dot }) {
  const turn = (Math.atan2(to[1] - bend[1], to[0] - bend[0]) * 180) / Math.PI;
  return (
    <>
      <path d={`M${from} Q${bend} ${to}`} className={styles.line} />
      <path
        d="M8 0 L-26 -17 V17 Z"
        transform={`translate(${to}) rotate(${turn})`}
        style={{ fill: "var(--ink)" }}
      />
    </>
  );
}

function Loop() {
  return (
    <svg viewBox="0 0 480 760" aria-hidden="true">
      <Arrow from={[352, 90]} bend={[462, 250]} to={[390, 478]} />
      <Arrow from={[330, 704]} bend={[240, 790]} to={[150, 704]} />
      <Arrow from={[90, 490]} bend={[18, 250]} to={[120, 100]} />
      {(
        [
          [240, 124, 122, "People", true],
          [364, 602, 114, "Actions", false],
          [116, 602, 114, "Wins", false],
        ] as const
      ).map(([x, y, radius, word, active]) => (
        <g key={word}>
          <circle
            cx={x}
            cy={y}
            r={radius}
            className={styles.shape}
            style={box(active).shape}
          />
          <text x={x} y={y} className={styles.drawn} style={box(active).text}>
            {word}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Stairs() {
  return (
    <svg viewBox="0 0 480 760" aria-hidden="true">
      {(
        [
          [2, 506, "Email", false],
          [161, 254, "Call", false],
          [320, 2, "Meet", true],
        ] as const
      ).map(([x, y, word, active]) => (
        <g key={word}>
          <rect
            x={x}
            y={y}
            width="158"
            height={758 - y}
            className={styles.shape}
            style={box(active).shape}
          />
          <text
            x={x + 79}
            y={y + 62}
            className={styles.drawn}
            style={box(active).text}
          >
            {word}
          </text>
        </g>
      ))}
    </svg>
  );
}

function Tree() {
  return (
    <svg viewBox="0 0 480 760" aria-hidden="true">
      <path d="M240 240 V500 M74 500 V370 H406 V500" className={styles.line} />
      <rect
        x="2"
        y="2"
        width="476"
        height="250"
        className={styles.shape}
        style={box(true).shape}
      />
      <text x="240" y="127" className={styles.drawn} style={box(true).text}>
        California
      </text>
      {(
        [
          [74, "Davis"],
          [240, "Fresno"],
          [406, "LA"],
        ] as const
      ).map(([x, word]) => (
        <g key={word}>
          <rect
            x={x - 72}
            y="490"
            width="144"
            height="268"
            className={styles.shape}
            style={box(false).shape}
          />
          <text x={x} y="624" className={styles.drawn}>
            {word}
          </text>
        </g>
      ))}
    </svg>
  );
}

export function DiagramsBoard() {
  return (
    <Board tone="pale" className="@2xl:grid-cols-3">
      {(
        [
          ["It feeds itself", <Loop key="l" />],
          ["One step at a time", <Stairs key="s" />],
          ["Parts of a whole", <Tree key="t" />],
        ] as const
      ).map(([name, drawing]) => (
        <div key={name} className="flex flex-col gap-8 p-11">
          <p className={styles.lead}>{name}</p>
          {drawing}
        </div>
      ))}
    </Board>
  );
}

export function ChartBoard() {
  return (
    <Board tone="lead" className="@2xl:grid-cols-5">
      <div className={cn(styles.pane, "@2xl:col-span-2")}>
        <Headline text="83%" hug={0.62} />
        <p className={cn(styles.lead, "mb-auto")}>
          of voters want to slow or pause advanced AI
        </p>
        <p className={styles.text}>
          [Source: who asked, when, and how many people]
        </p>
      </div>
      <div
        className={cn(
          tones.paper,
          "grid content-center p-12 @2xl:col-span-3 @2xl:p-16",
        )}
      >
        <div
          className={styles.dots}
          role="img"
          aria-label="One hundred dots. Eighty-three are filled in."
        >
          {Array.from({ length: 100 }, (_, index) => (
            <span key={index} data-on={index < 83 ? "" : undefined} />
          ))}
        </div>
      </div>
    </Board>
  );
}

const scenes = [
  ["The sky", "dark", <CrisisSky key="1" />],
  ["City lights", "paper", <HeroEmbers key="2" />],
  ["Embers", "dark", <InvolvedFire key="3" />],
  ["The network", "lead", <StepNetwork key="4" step={2} />],
  ["Daybreak", "paper", <VisionDaybreak key="5" />],
] as const;

export function MotionBoard() {
  return (
    <Board className="@2xl:grid-cols-3 @2xl:grid-rows-2">
      {scenes.map(([name, tone, art]) => (
        <div key={name} className={cn(tones[tone], styles.scene)}>
          <div className={name === "The network" ? styles.net : styles.mini}>
            {art}
          </div>
        </div>
      ))}
      <div className={cn(tones.highlight, styles.scene)}>
        <div className="grid flex-1 place-items-center">
          <button
            type="button"
            className={cn(styles.face, styles.title, styles.press)}
          >
            Push me
          </button>
        </div>
      </div>
    </Board>
  );
}

const registerTones = {
  public: "lead",
  donor: "highlight",
  internal: "paper",
} as const;

export function RegistersBoard() {
  return (
    <Board className="@2xl:grid-cols-3">
      {registers.map((register) => (
        <div
          key={register.id}
          className={cn(tones[registerTones[register.id]], styles.pane)}
        >
          <Headline text={register.name} hug={0.3} max={1.25} />
          <p className={styles.lead}>{register.sample}</p>
        </div>
      ))}
    </Board>
  );
}

export function EditsBoard() {
  return (
    <Board className="grid-cols-1 @2xl:grid-rows-4">
      {edits.map((edit, index) => (
        <div
          key={edit.before}
          className={cn(
            index > 0 && styles.over,
            "grid items-center gap-6 p-11 @2xl:grid-cols-5 @2xl:gap-14 @2xl:px-15 @2xl:py-4",
          )}
        >
          <p className={cn(styles.text, "flex gap-4 @2xl:col-span-2")}>
            <X
              className={cn(styles.emphasis, "mt-1 size-9 shrink-0")}
              aria-label="Before"
            />
            {edit.before}
          </p>
          <div className="@2xl:col-span-3">
            <p className={styles.lead}>{edit.after}</p>
          </div>
        </div>
      ))}
    </Board>
  );
}

export function WordsBoard() {
  return (
    <Board tone="highlight">
      <dl className="flex h-full flex-col p-11 @2xl:px-15 @2xl:py-8">
        {swaps.map(([avoid, use], index) => (
          <div
            key={avoid}
            className={cn(
              index > 0 && styles.hair,
              "grid flex-1 items-center gap-2 py-4 @2xl:grid-cols-2 @2xl:gap-12",
            )}
          >
            <dt className={cn(styles.text, "flex items-center gap-4")}>
              <X className="size-9 shrink-0" aria-hidden="true" />
              {avoid}
            </dt>
            <dd className={cn(styles.lead, "flex items-center gap-4")}>
              <ArrowRight className="size-9 shrink-0" aria-hidden="true" />
              {use}
            </dd>
          </div>
        ))}
      </dl>
    </Board>
  );
}

const phraseTones: readonly Tone[] = [
  "lead",
  "dark",
  "highlight",
  "accent",
  "paper",
  "fight",
  "lead",
  "dark",
  "highlight",
  "lead",
  "dark",
  "fight",
];

export function PhrasesBoard() {
  return (
    <Board className="grid-cols-1 @2xl:grid-cols-4 @2xl:grid-rows-3">
      {phrases.map((text, index) => (
        <div
          key={text}
          className={cn(tones[phraseTones[index]], styles.pane, styles.tile)}
        >
          <Headline text={text} />
        </div>
      ))}
    </Board>
  );
}

const platformTones: readonly Tone[] = ["fight", "lead", "highlight"];

export function PlatformBoard() {
  return (
    <Board className="@2xl:grid-cols-3">
      {platform.map(({ line, text }, index) => (
        <div
          key={line}
          className={cn(
            tones[platformTones[index]],
            styles.pane,
            "justify-between",
          )}
        >
          <Headline text={line} hug={0.74} />
          <p className={styles.lead}>{text}</p>
        </div>
      ))}
    </Board>
  );
}

const towns = [
  ["Fresno", "The Valley |decides. |[El Valle |decide.]", "lead", "student"],
  ["Oakland", "Our town. |Our call.", "highlight", "friends"],
  ["Chico", "Small town, |big mouth", "accent", "banner"],
  ["San Diego", "Humans |go first", "fight", "supper"],
] as const;

export function LocalBoard() {
  return (
    <Board className="grid-cols-2 @2xl:grid-cols-4">
      {towns.map(([town, slogan, tone, photo]) => (
        <div key={town} className={cn(tones[tone], "flex flex-col")}>
          <Sign className="p-7">
            <span>
              Sapiens First
              <br />
              {town}
            </span>
          </Sign>
          <Photo name={photo} className="h-85" sizes="33vw" />
          <div className="flex h-90 flex-col p-7 @2xl:h-auto @2xl:flex-1">
            <Headline text={slogan} hug={0} />
          </div>
        </div>
      ))}
    </Board>
  );
}

export function ChecksBoard() {
  return (
    <Board tone="dark">
      <ol className="flex h-full list-none flex-col p-11 @2xl:px-15 @2xl:py-8">
        {checks.map(({ title }, index) => (
          <li
            key={title}
            className={cn(
              index > 0 && styles.hair,
              "flex flex-1 items-center gap-10 py-6",
            )}
          >
            <span className={cn(tones.lead, "p-3")}>
              <Check className="size-14" aria-hidden="true" />
            </span>
            <Title>{title}</Title>
          </li>
        ))}
      </ol>
    </Board>
  );
}
