import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import {
  Board,
  Title,
  tones,
  type Tone,
} from "@/components/pages/brand-boards";
import { Headline } from "@/components/pages/brand-headline";
import {
  Photo,
  photos,
  Sign,
  type PhotoName,
} from "@/components/pages/brand-photos";
import { feelings, platform, victories } from "@/lib/brand";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

type Point = readonly [x: number, y: number];

const cutouts = {
  megaphone: [
    "megaphone",
    "60,412 76,300 144,212 248,150 352,137 440,164 504,228 538,316 542,382 600,396 630,388 656,332 720,282 808,278 880,308 992,380 1072,476 1176,548 1240,668 1320,748 1344,860 1288,964 1280,1112 56,1112 64,1012 160,924 208,852 214,756 264,692 300,666 240,668 144,614 80,516",
  ],
} as const satisfies Record<string, readonly [PhotoName, string]>;

const units = (value: number) => `calc(${value} * var(--u))`;

function place(x: number, y: number, width?: number, height?: number) {
  return {
    position: "absolute",
    left: units(x),
    top: units(y),
    width: width && units(width),
    height: height && units(height),
  } satisfies CSSProperties;
}

function Cutout({
  name,
  x,
  y,
  scale,
  edge = 12,
}: {
  name: keyof typeof cutouts;
  x: number;
  y: number;
  scale: number;
  edge?: number;
}) {
  const [photo, outline] = cutouts[name];
  const { src, alt } = photos[photo];
  const { width, height } = src;
  const clip = outline
    .split(" ")
    .map((point) => {
      const [left, top] = point.split(",").map(Number);
      return `${(left / width) * 100}% ${(top / height) * 100}%`;
    })
    .join();
  return (
    <span
      className={styles.cutout}
      style={place(x, y, width * scale, height * scale)}
    >
      <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
        <polygon points={outline} strokeWidth={(edge * 2) / scale} />
      </svg>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 767px) 100vw, 70vw"
        style={{ clipPath: `polygon(${clip})` }}
      />
    </span>
  );
}

function Shapes({
  width = 1600,
  height = 900,
  items,
}: {
  width?: number;
  height?: number;
  items: readonly (readonly [fill: string, points: readonly Point[]])[];
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 size-full"
      aria-hidden="true"
    >
      {items.map(([fill, points]) => (
        <polygon
          key={points.join()}
          points={points.join(" ")}
          style={{ fill: `var(--${fill})` }}
        />
      ))}
    </svg>
  );
}

function Word({
  children,
  at,
  stencil,
}: {
  children: string;
  at: readonly [x: number, y: number, width: number, height: number];
  stencil?: boolean;
}) {
  return (
    <span className="flex" style={place(...at)}>
      <Headline text={children.replaceAll(" ", "\u00a0")} stencil={stencil} />
    </span>
  );
}

function Art({
  tone,
  children,
  small,
}: {
  tone: Tone;
  children: ReactNode;
  small: ReactNode;
}) {
  return (
    <div className="@container">
      <div className={tones[tone]}>
        <div className={cn(styles.art, styles.artOnly)}>{children}</div>
        <div className={styles.artSmall}>{small}</div>
      </div>
    </div>
  );
}

export function CoverBoard() {
  return (
    <Board
      tone="lead"
      className={cn(styles.cover, "@max-2xl:grid-rows-[1fr_auto]")}
    >
      <Photo
        name="march"
        className="@max-2xl:order-last @max-2xl:aspect-[4/3]"
        sizes="100vw"
      />
      <div className={cn(styles.pane, "justify-center")}>
        <div className="flex min-h-120 flex-1 @2xl:hidden">
          <Headline text="We are |pro- |human." />
        </div>
        <div className="@max-2xl:hidden">
          <Headline text="We are pro-human." hug={0.1} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-6">
          <p className={styles.lead}>
            AI was built from our books, songs and labor. It should work for us.
          </p>
          <Sign />
        </div>
      </div>
    </Board>
  );
}

export function FightBoard() {
  return (
    <Art
      tone="fight"
      small={
        <Board tone="fight" className="grid-rows-[auto_1fr]">
          <div className={styles.pane}>
            <Headline text="Our future |is not |for sale" stencil />
            <p className={styles.lead}>{choose}</p>
          </div>
          <Photo name="aisle" power className="min-h-80" />
        </Board>
      }
    >
      <Photo
        name="aisle"
        power
        className="absolute! inset-y-0! right-0! left-auto! h-full! w-135!"
      />
      <Shapes
        items={[
          [
            "fight",
            [
              [0, 0],
              [1440, 0],
              [1180, 900],
              [0, 900],
            ],
          ],
        ]}
      />
      <Word at={[56, 54, 1330, 206]} stencil>
        Our future
      </Word>
      <Word at={[56, 292, 1330, 206]} stencil>
        is not
      </Word>
      <Word at={[56, 530, 1330, 206]} stencil>
        for sale
      </Word>
      <p className={styles.lead} style={place(58, 752, 900)}>
        {choose}
      </p>
      <Cutout name="megaphone" x={1062} y={366} scale={0.48} />
    </Art>
  );
}

const choose =
  "We can still choose. Call your lawmaker by [date]. Voicemail counts.";

export function JoyBoard() {
  return (
    <Board tone="highlight" className="@2xl:grid-cols-5">
      <div className={cn(styles.pane, "@2xl:col-span-3")}>
        <Headline text="Robots |don’t vote. |[We do.]" />
        <p className={styles.lead}>
          Come for the food. Stay for democracy. Bring your cousin.
        </p>
      </div>
      <Photo name="cheer" className="min-h-120 @2xl:col-span-2" />
    </Board>
  );
}

const steps = [
  ["Send one email", "We wrote it. Add a line of your own."],
  ["Make four calls", "We wrote the script. Voicemail counts."],
  ["Take a bow", "You just lobbied your government."],
] as const;

export function WorkBoard() {
  return (
    <Board className={styles.work}>
      <div className={cn(tones.lead, styles.workHead)}>
        <Headline text="Got |ten |minutes?" />
        <p className={styles.lead}>Tell Becerra: freeze frontier AI.</p>
      </div>
      <ol className={styles.steps}>
        {steps.map(([title, text], index) => (
          <li key={title} className={cn(index > 0 && styles.over)}>
            <Title>{index + 1}</Title>
            <span>
              <Title>{title}</Title>
              <span className={cn(styles.text, "mt-3 block")}>{text}</span>
            </span>
          </li>
        ))}
      </ol>
    </Board>
  );
}

export function Poster({
  tone,
  title,
  stencil,
  hug,
  build,
  foot = "sapiensfirst.org",
  children,
}: {
  tone: Tone;
  title: string;
  stencil?: boolean;
  hug?: number;
  build?: "wall";
  foot?: string;
  children?: ReactNode;
}) {
  return (
    <div className="@container">
      <div className={cn(styles.poster, tones[tone])}>
        <div className="flex min-h-0 flex-col">
          <div className={cn(styles.pane, hug ? "flex-none" : "flex-1")}>
            <Headline text={title} stencil={stencil} hug={hug} build={build} />
          </div>
          {children && (
            <div className="flex min-h-0 flex-1 flex-col">{children}</div>
          )}
        </div>
        <Sign className="px-11 pt-5 pb-8">{foot}</Sign>
      </div>
    </div>
  );
}

function PosterLines({
  items,
}: {
  items: readonly (readonly [string, string?])[];
}) {
  return (
    <ul className="flex flex-1 list-none flex-col px-11">
      {items.map(([first, second]) => (
        <li
          key={first}
          className={cn(
            styles.over,
            second ? styles.agenda : "flex",
            first.length === 1 && styles.numbered,
            "flex-1 items-center gap-6",
          )}
        >
          {second ? (
            <>
              <p className={cn(styles.face, styles.row)}>{first}</p>
              <p className={cn(styles.face, styles.row)}>{second}</p>
            </>
          ) : (
            <p className={styles.lead}>{first}</p>
          )}
        </li>
      ))}
    </ul>
  );
}

function CameraPattern() {
  return (
    <svg
      viewBox="0 0 720 290"
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {Array.from({ length: 10 }, (_, index) => {
        const row = Math.floor(index / 5);
        const x = (index % 5) * 144 + 12 + (row % 2) * 12;
        const y = row * 146 + 14;
        const human = index === 7;
        return human ? (
          <g key={index} style={{ fill: "var(--lead)" }}>
            <circle cx={x + 58} cy={y + 32} r="26" />
            <path d={`M${x + 12} ${y + 118} a46 50 0 0 1 92 0 Z`} />
          </g>
        ) : (
          <g key={index} style={{ fill: "var(--on-fight)" }}>
            <path
              d={`M${x} ${y + 18} L${x + 96} ${y} L${x + 106} ${y + 50} L${x + 10} ${y + 68} Z`}
            />
            <path
              d={`M${x + 50} ${y + 60} L${x + 66} ${y + 57} V${y + 116} H${x + 50} Z`}
            />
            <circle
              cx={x + 25}
              cy={y + 41}
              r="13"
              style={{ fill: "var(--fight)" }}
            />
          </g>
        );
      })}
    </svg>
  );
}

const posterPhoto = "(max-width: 639px) 80vw, 33vw";

export const posterPlates = [
  {
    id: "joy-1",
    title: "Dinner",
    board: (
      <Poster
        tone="lead"
        title="AI can’t |eat tacos. |[You can.]"
        hug={0.74}
        foot="Dinner and a plan"
      >
        <Photo name="supper" className="flex-1" sizes={posterPhoto} />
      </Poster>
    ),
  },
  {
    id: "joy-2",
    title: "Invitation",
    board: (
      <Poster tone="highlight" title="Bring |a [human]" hug={0.5}>
        <Photo name="selfie" className="flex-1" sizes={posterPhoto} />
      </Poster>
    ),
  },
  {
    id: "joy-3",
    title: "Thank-you",
    board: (
      <Poster tone="highlight" title="You |showed |up" hug={0.78}>
        <Photo name="cheer" className="flex-1" sizes={posterPhoto} />
      </Poster>
    ),
  },
  {
    id: "work-1",
    title: "Action",
    board: (
      <Poster
        tone="paper"
        title="Got ten |[minutes?]"
        hug={0.5}
        foot="sapiensfirst.org/action"
      >
        <PosterLines
          items={[
            ["1", "Send one email"],
            ["2", "Make four calls"],
            ["3", "Take a bow"],
          ]}
        />
      </Poster>
    ),
  },
  {
    id: "work-2",
    title: "Agenda",
    board: (
      <Poster tone="lead" title="Tonight" hug={0.36} foot="Home by 8:45">
        <PosterLines
          items={[
            ["7:00", "Eat"],
            ["7:20", "Hear the plan"],
            ["7:45", "Make a call"],
            ["8:30", "Brag about it"],
          ]}
        />
      </Poster>
    ),
  },
  {
    id: "work-3",
    title: "Phone script",
    board: (
      <Poster
        tone="pale"
        hug={0.36}
        title="When they |pick up, say"
        foot="sapiensfirst.org/action"
      >
        <PosterLines
          items={[
            ["“Hi, my name is ___ and I live in ___.”"],
            ["“I want a special session on AI safety.”"],
            ["“Thank you. Have a good day.”"],
          ]}
        />
      </Poster>
    ),
  },
  {
    id: "fight-1",
    title: "Refusal",
    board: (
      <Poster
        tone="fight"
        title="We are |not your |[test |subjects]"
        stencil
        build="wall"
      />
    ),
  },
  {
    id: "fight-2",
    title: "Demand",
    board: (
      <Poster tone="fight" title="Freeze the |frontier" stencil hug={0.46}>
        <Photo name="dataCenter" power className="flex-1" sizes={posterPhoto} />
        <p className={cn(tones.slab, styles.lead, "px-11 py-8")}>
          {platform[0].text}
        </p>
      </Poster>
    ),
  },
  {
    id: "fight-3",
    title: "Call to action",
    board: (
      <Poster
        tone="slab"
        title="They have |lobbyists. |You have |a phone."
        hug={0.86}
        foot="Call today: sapiensfirst.org/action"
      >
        <Photo name="megaphone" className="flex-1" sizes={posterPhoto} />
      </Poster>
    ),
  },
  {
    id: "platform-1",
    title: "Human control",
    board: (
      <Poster
        tone="slab"
        title="Safety |without |democracy |is just |[safer |oligarchy.]"
      />
    ),
  },
  {
    id: "platform-2",
    title: "Shared ownership",
    board: (
      <Poster
        tone="lead"
        title="Built from |our books, |our songs, |our work. |[Our share, |please.]"
      />
    ),
  },
  {
    id: "platform-3",
    title: "Democracy",
    board: (
      <Poster
        tone="highlight"
        title="Democracy |is where |[we start]"
        hug={0.6}
      >
        <Photo name="march" className="flex-1" sizes={posterPhoto} />
      </Poster>
    ),
  },
  {
    id: "issue-1",
    title: "Surveillance",
    board: (
      <Poster tone="fight" title="Nobody |voted |for this" stencil hug={0.74}>
        <CameraPattern />
      </Poster>
    ),
  },
  {
    id: "issue-2",
    title: "Data centers",
    board: (
      <Poster tone="lead" title="Our town. |Our power. |[Our call.]" hug={0.84}>
        <Photo name="dataCenter" power className="flex-1" sizes={posterPhoto} />
        <p className={cn(tones.slab, styles.lead, "px-11 py-8")}>
          If they use our land, water and power, we get a stake.
        </p>
      </Poster>
    ),
  },
  {
    id: "issue-3",
    title: "Chatbots",
    board: (
      <Poster tone="highlight" title="Humans |in control" hug={0.5}>
        <div className="flex flex-1 items-center px-11">
          <div
            className={cn(
              tones.paper,
              styles.edge,
              styles.hard,
              "flex w-full items-center gap-8 px-8 py-12",
            )}
          >
            <span className={cn(tones.lead, styles.edge, styles.tick)}>
              <svg viewBox="0 0 10 10" aria-hidden="true">
                <path d="M1.4 5.2 L4 7.9 L8.8 1.8" />
              </svg>
            </span>
            <p className={styles.lead}>I am not a robot. I am a voter.</p>
          </div>
        </div>
      </Poster>
    ),
  },
] as const;

export function CamerasBoard() {
  return (
    <Board tone="fight" className="@2xl:grid-cols-2">
      <div className={styles.pane}>
        <Headline text="You are |not a |license |plate" stencil />
        <p className={styles.lead}>
          License plate cameras log your car, the place and the time. Ask your
          city council who gets to look.
        </p>
      </div>
      <svg
        viewBox="0 0 800 900"
        preserveAspectRatio="xMidYMid slice"
        className={cn(tones.dark, "size-full min-h-0")}
        role="img"
        aria-label="A camera on a pole points its beam at a license plate that reads Human 1."
      >
        <path
          d="M560 268 L40 560 V850 H520 Z"
          style={{ fill: "var(--lead)" }}
        />
        <g style={{ fill: "var(--paper)" }}>
          <rect x="632" y="150" width="26" height="750" />
          <path d="M520 92 L742 40 L776 132 L554 184 Z" />
          <path d="M538 214 L700 190 L716 300 L554 324 Z" />
        </g>
        <g style={{ stroke: "var(--dark)", strokeWidth: 6, fill: "none" }}>
          <path d="M594 75 L628 167 M668 57 L702 149 M537 138 L759 86" />
        </g>
        <circle cx="580" cy="268" r="32" style={{ fill: "var(--fight)" }} />
        <g transform="translate(70 590) rotate(-2)">
          <rect
            width="430"
            height="214"
            rx="14"
            style={{
              fill: "var(--color-card)",
              stroke: "var(--ink)",
              strokeWidth: 8,
            }}
          />
          <text
            x="215"
            y="146"
            className={styles.plate}
            style={{ fill: "var(--ink)", fontSize: 122 }}
          >
            Human 1
          </text>
          <text x="215" y="186" className={styles.plateNote}>
            None of your business
          </text>
        </g>
      </svg>
    </Board>
  );
}

const letters: readonly (readonly [string, Tone])[] = [
  ["F", "lead"],
  ["R", "paper"],
  ["E", "highlight"],
  ["E", "lead"],
  ["Z", "paper"],
  ["E", "highlight"],
];

export function LettersBoard() {
  return (
    <Board tone="dark" className={styles.letters}>
      <p className={cn(styles.lead, "col-span-full")}>Six friends. One verb.</p>
      {letters.map(([letter, tone], index) => (
        <div key={index} aria-hidden="true">
          <span
            className={cn(
              tones[tone],
              styles.face,
              styles.stencil,
              styles.letter,
            )}
          >
            {letter}
          </span>
          <span className={styles.stick} />
        </div>
      ))}
    </Board>
  );
}

const feelingTones: readonly Tone[] = [
  "lead",
  "accent",
  "fight",
  "highlight",
  "paper",
];

export function FeelingsBoard() {
  return (
    <Board className={styles.bands}>
      {feelings.map(({ name, sample }, index) => (
        <div key={name} className={tones[feelingTones[index]]}>
          <Headline text={sample.replaceAll(" ", "\u00a0")} max={1.1} />
        </div>
      ))}
    </Board>
  );
}

const beforeTones: readonly Tone[] = ["lead", "highlight", "paper"];

export function BeforeBoard() {
  return (
    <Board tone="dark" className={styles.before}>
      <div className={styles.pane}>
        <Headline text="Californians have |done this before" hug={0.16} />
      </div>
      <ol className="grid list-none @2xl:grid-cols-3">
        {victories.map(({ year, place: where, text }, index) => (
          <li key={year} className={cn(tones[beforeTones[index]], styles.pane)}>
            <Headline text={year} hug={0.5} />
            <p className={styles.lead}>{where}</p>
            <p className={styles.text}>{text}</p>
          </li>
        ))}
      </ol>
    </Board>
  );
}

export function YesBoard() {
  return (
    <Board className="@2xl:grid-cols-2">
      <div className={cn(tones.fight, styles.pane)}>
        <Headline text="Not |your |test |subjects" stencil />
      </div>
      <div className={cn(tones.lead, styles.pane)}>
        <Headline text="Humans |write |the |rules" />
      </div>
    </Board>
  );
}

export function BowBoard() {
  return (
    <Board tone="lead" className="@2xl:grid-cols-5">
      <div className={cn(styles.pane, "justify-between @2xl:col-span-2")}>
        <Headline text="Take |a bow." />
        <Sign />
      </div>
      <Photo name="cheer" className="min-h-120 @2xl:col-span-3" />
    </Board>
  );
}

export function PhotoTitle({
  name,
  children,
  hug,
  className,
}: {
  name: PhotoName;
  children: string;
  hug: number;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Photo name={name} className="size-full" />
      <div className="absolute inset-x-8 bottom-8">
        <Headline text={`[${children}]`} hug={hug} />
      </div>
    </div>
  );
}
