import type { ReactNode } from "react";
import { Board, tones, type Tone } from "@/components/pages/brand-boards";
import { PhotoTitle } from "@/components/pages/brand-compositions";
import { Headline } from "@/components/pages/brand-headline";
import { Flame, Photo, Sign } from "@/components/pages/brand-photos";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

function Picket({
  children,
  tone,
  stencil,
  className,
}: {
  children: string;
  tone: Tone;
  stencil?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className={cn(tones[tone], styles.edge, "flex h-75 w-full p-6")}>
        <Headline text={children} stencil={stencil} hug={0} />
      </div>
      <span className={styles.stick} />
    </div>
  );
}

export function StreetBoard() {
  return (
    <Board tone="pale" className="@2xl:grid-rows-5">
      <div
        className={cn(
          tones.lead,
          "flex items-center @2xl:row-span-2 @2xl:pr-15",
        )}
      >
        <div className={cn(styles.pane, "flex-1 self-stretch")}>
          <Headline text="People |before machines" />
        </div>
        <span className="@max-2xl:hidden">
          <Flame className="size-70" />
        </span>
      </div>
      <div className="grid grid-cols-2 items-end gap-10 px-11 pt-11 @2xl:row-span-3 @2xl:grid-cols-4 @2xl:gap-12 @2xl:px-15 @2xl:pt-0">
        <Picket tone="highlight" className="-rotate-3">
          Ask me |why I’m |here
        </Picket>
        <Picket tone="fight" className="rotate-2" stencil>
          Freeze |the |frontier
        </Picket>
        <Picket tone="paper" className="-rotate-1">
          I’m here |for my |little |sister
        </Picket>
        <div className="relative self-center">
          <svg viewBox="0 0 320 330" aria-hidden="true">
            <path
              d="M100 8 C125 43 195 43 220 8 L312 56 L278 132 L244 114 V322 H76 V114 L42 132 L8 56 Z"
              className={styles.shape}
              style={{ fill: "var(--dark)" }}
            />
          </svg>
          <div className={cn(styles.shirt, tones.dark)}>
            <Headline text="100% |human" hug={0} />
          </div>
        </div>
      </div>
    </Board>
  );
}

export function WebBoard() {
  return (
    <Board tone="lead" className="grid-rows-[auto_1fr]">
      <div
        className={cn(
          tones.paper,
          "flex items-center justify-between px-11 py-5 @2xl:px-15",
        )}
      >
        <Sign />
        <p className={cn(styles.text, "font-bold")}>Join · Donate</p>
      </div>
      <div className="grid min-h-0 @2xl:grid-cols-12">
        <div className={cn(styles.pane, styles.webPane, "@2xl:col-span-7")}>
          <Headline text="Humans |in control" />
          <p className={styles.lead}>
            Ask Becerra to call a special session and freeze frontier AI.
          </p>
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
            <span className={cn(tones.dark, styles.lead, styles.webButton)}>
              Take action
            </span>
            <p className={styles.text}>1 email + 4 calls. About 10 minutes.</p>
          </div>
        </div>
        <div className="relative min-h-190 @2xl:col-span-5 @2xl:min-h-0">
          <Photo name="supper" className="size-full" />
          <div
            className={cn(
              tones.highlight,
              styles.edge,
              styles.hard,
              styles.phone,
            )}
          >
            <div className="flex min-h-0 flex-1 flex-col gap-5 p-6">
              <Headline text="Find |your |people" hug={0} />
              <span className={cn(styles.button, styles.text, "font-bold")}>
                Join us
              </span>
            </div>
          </div>
        </div>
      </div>
    </Board>
  );
}

function Slide({
  children,
  tone,
  number,
}: {
  children: ReactNode;
  tone: Tone;
  number: number;
}) {
  return (
    <div className={cn(tones[tone], styles.slide)}>
      {children}
      <div className="flex items-end justify-between px-10 pb-7">
        <Flame className="size-17" />
        <p className={cn(styles.text, "font-bold")}>{number}</p>
      </div>
    </div>
  );
}

export function SlidesBoard() {
  return (
    <Board tone="dark" className="gap-4 p-4 @2xl:grid-cols-2 @2xl:grid-rows-2">
      <Slide tone="lead" number={1}>
        <div className="flex min-h-0 flex-1 p-10 pb-5">
          <Headline text="Who decides?" />
        </div>
      </Slide>
      <div className={styles.slide}>
        <PhotoTitle name="march" hug={0.2} className="size-full">
          These people
        </PhotoTitle>
      </div>
      <Slide tone="highlight" number={3}>
        <div className="flex min-h-0 flex-1 p-10 pb-5">
          <Headline text="50+ voters |sat down with us" />
        </div>
      </Slide>
      <Slide tone="paper" number={4}>
        <div className="flex min-h-0 flex-1 p-10 pb-5">
          <Headline text="Who will |you [call?]" />
        </div>
      </Slide>
    </Board>
  );
}

export function SocialBoard() {
  return (
    <Board tone="pale">
      <div className={styles.feed}>
        <div className={cn(tones.lead, styles.square, "gap-8 p-10")}>
          <Headline text="Four |calls. |Ten |[minutes.]" hug={0} />
          <Sign />
        </div>
        <PhotoTitle name="supper" hug={0.56} className={styles.square}>
          Bring |a human
        </PhotoTitle>
        <div className={cn(tones.fight, styles.square, "p-7")}>
          <Headline
            text="They have |the money. |We have |each other."
            hug={0}
          />
        </div>
        <div className={cn(tones.highlight, styles.square)}>
          <Photo name="megaphone" className="min-h-0 flex-1" sizes="33vw" />
          <div className="flex min-h-0 flex-1 p-8">
            <Headline
              text="Used AI for |homework? |You still |get a say."
              hug={0}
            />
          </div>
        </div>
      </div>
    </Board>
  );
}

export function EventBoard() {
  return (
    <Board tone="lead" className="@2xl:grid-cols-9">
      <div className={cn(styles.pane, "@2xl:col-span-5")}>
        <Headline text="Dinner |with [humans]" />
        <dl className="flex flex-col">
          {[
            ["When", "Thursday, January 14, 2027, 7:00 PM PT"],
            ["Where", "[Library name], [street address], [city]"],
            [
              "Good to know",
              "Dinner is on us. Kids welcome. Step-free entrance. Come alone or bring people. Need a ride? Call [name] at [phone].",
            ],
          ].map(([term, detail]) => (
            <div key={term} className={cn(styles.over, "py-4")}>
              <dt className={cn(styles.text, "font-extrabold")}>{term}</dt>
              <dd className={styles.text}>{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <Photo name="potluck" className="min-h-140 @2xl:col-span-4" />
    </Board>
  );
}
