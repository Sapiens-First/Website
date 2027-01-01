import { Londrina_Solid } from "next/font/google";
import localFont from "next/font/local";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  ChartBoard,
  ChecksBoard,
  ColorUseBoard,
  DiagramsBoard,
  EditsBoard,
  GlanceBoard,
  LocalBoard,
  LogoBoard,
  LogoUseBoard,
  MarksBoard,
  MotionBoard,
  PhotosBoard,
  PhrasesBoard,
  PlatformBoard,
  PowerBoard,
  RegistersBoard,
  SizesBoard,
  StencilBoard,
  tones,
  TypeBoard,
  WordsBoard,
  type Tone,
} from "@/components/pages/brand-boards";
import { ColorStudio, PaletteButtons } from "@/components/pages/brand-colors";
import {
  BeforeBoard,
  BowBoard,
  CamerasBoard,
  CoverBoard,
  FeelingsBoard,
  FightBoard,
  JoyBoard,
  LettersBoard,
  posterPlates,
  WorkBoard,
  YesBoard,
} from "@/components/pages/brand-compositions";
import {
  EmailPage,
  MemoPage,
  ReportCover,
  ReportLessons,
  ReportNext,
  ReportResults,
} from "@/components/pages/brand-documents";
import {
  EventBoard,
  SlidesBoard,
  SocialBoard,
  StreetBoard,
  WebBoard,
} from "@/components/pages/brand-formats";
import { Photo, photos, type PhotoName } from "@/components/pages/brand-photos";
import { PopupBoard } from "@/components/pages/brand-popup";
import {
  BrandStage,
  ChapterLinks,
  ColorPopover,
  EditionButtons,
  Plate,
  Slideshow,
  type BrandChapter,
  type BrandPlate,
} from "@/components/pages/brand-stage";
import { formats, moods, victories, type FormatId } from "@/lib/brand";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

const londrina = Londrina_Solid({
  subsets: ["latin"],
  weight: "900",
  variable: "--font-londrina-solid",
  preload: false,
});
const stencil = localFont({
  src: "../../app/fonts/sapiens-stencil.woff2",
  weight: "900",
  variable: "--font-sapiens-stencil",
  preload: false,
});

const wide = 16 / 9;
const letter = 612 / 792;

const tour: readonly BrandPlate[] = [
  {
    id: "we-are",
    title: "We are pro-human",
    ratio: wide,
    board: <CoverBoard />,
  },
  {
    id: "each-other",
    title: "We have each other",
    ratio: wide,
    board: <PowerBoard />,
  },
  {
    id: "three-parts",
    title: "What we want",
    ratio: wide,
    board: <PlatformBoard />,
  },
  {
    id: "robots",
    title: "Robots don’t vote",
    ratio: wide,
    board: <JoyBoard />,
  },
  {
    id: "not-for-sale",
    title: "Our future is not for sale",
    ratio: wide,
    board: <FightBoard />,
  },
  {
    id: "plate",
    title: "You are not a license plate",
    ratio: wide,
    board: <CamerasBoard />,
  },
  {
    id: "most-voters",
    title: "83 out of 100",
    ratio: wide,
    board: <ChartBoard />,
  },
  {
    id: "done-this",
    title: "Californians have done this before",
    ratio: wide,
    board: <BeforeBoard />,
  },
  {
    id: "in-control",
    title: "Humans in control",
    ratio: wide,
    board: <WebBoard />,
  },
  {
    id: "street",
    title: "People before machines",
    ratio: wide,
    board: <StreetBoard />,
  },
  {
    id: "ten-minutes",
    title: "Got ten minutes?",
    ratio: wide,
    board: <WorkBoard />,
  },
  {
    id: "bow",
    title: "Take a bow",
    ratio: wide,
    board: <BowBoard />,
  },
];

const plates: readonly BrandPlate[] = [
  {
    id: "overview",
    title: "Everything together",
    ratio: wide,
    board: <GlanceBoard />,
  },
  {
    id: "flame",
    title: "The flame",
    ratio: wide,
    board: <LogoBoard />,
  },
  {
    id: "flame-use",
    title: "Yes and no",
    ratio: wide,
    board: <LogoUseBoard />,
  },
  {
    id: "mixes",
    title: "Three moods",
    ratio: wide,
    board: <ColorUseBoard />,
  },
  {
    id: "faces",
    title: "Two fonts",
    ratio: wide,
    board: <TypeBoard />,
  },
  {
    id: "sizes",
    title: "Three sizes",
    ratio: wide,
    board: <SizesBoard />,
  },
  {
    id: "stencil",
    title: "Stencil",
    ratio: wide,
    board: <StencilBoard />,
  },
  {
    id: "marker",
    title: "Marks",
    ratio: wide,
    board: <MarksBoard />,
  },
  {
    id: "photos",
    title: "Photos",
    ratio: wide,
    board: <PhotosBoard />,
  },
  {
    id: "power",
    title: "People and power",
    ratio: wide,
    board: <PowerBoard />,
  },
  {
    id: "shapes",
    title: "Drawings",
    ratio: wide,
    board: <DiagramsBoard />,
  },
  {
    id: "chart",
    title: "A number",
    ratio: wide,
    board: <ChartBoard />,
  },
  {
    id: "moving",
    title: "Motion",
    ratio: wide,
    board: <MotionBoard />,
  },
  {
    id: "feelings",
    title: "Five feelings",
    ratio: wide,
    board: <FeelingsBoard />,
  },
  {
    id: "before",
    title: "California history",
    ratio: wide,
    board: <BeforeBoard />,
  },
  {
    id: "joy-board",
    title: "Joy",
    ratio: wide,
    board: <JoyBoard />,
  },
  ...posterPlates
    .filter((plate) => plate.id.startsWith("joy"))
    .map((plate) => ({ ...plate, ratio: 4 / 5 })),
  {
    id: "work-board",
    title: "Work",
    ratio: wide,
    board: <WorkBoard />,
  },
  ...posterPlates
    .filter((plate) => plate.id.startsWith("work"))
    .map((plate) => ({ ...plate, ratio: 4 / 5 })),
  {
    id: "fight-board",
    title: "Fight",
    ratio: wide,
    board: <FightBoard />,
  },
  ...posterPlates
    .filter((plate) => plate.id.startsWith("fight"))
    .map((plate) => ({ ...plate, ratio: 4 / 5 })),
  {
    id: "yes",
    title: "A no and a yes",
    ratio: wide,
    board: <YesBoard />,
  },
  {
    id: "platform-board",
    title: "What we want",
    ratio: wide,
    board: <PlatformBoard />,
  },
  ...posterPlates
    .filter((plate) => plate.id.startsWith("platform"))
    .map((plate) => ({ ...plate, ratio: 4 / 5 })),
  {
    id: "phrases",
    title: "Lines",
    ratio: wide,
    board: <PhrasesBoard />,
  },
  {
    id: "cameras",
    title: "License plate cameras",
    ratio: wide,
    board: <CamerasBoard />,
  },
  ...posterPlates
    .filter((plate) => plate.id.startsWith("issue"))
    .map((plate) => ({ ...plate, ratio: 4 / 5 })),
  {
    id: "readers",
    title: "Three readers",
    ratio: wide,
    board: <RegistersBoard />,
  },
  {
    id: "rewrites",
    title: "Before and after",
    ratio: wide,
    board: <EditsBoard />,
  },
  {
    id: "swaps",
    title: "Word swaps",
    ratio: wide,
    board: <WordsBoard />,
  },
  {
    id: "signs",
    title: "Signs, banners and shirts",
    ratio: wide,
    board: <StreetBoard />,
  },
  {
    id: "letters",
    title: "One person, one letter",
    ratio: wide,
    board: <LettersBoard />,
  },
  {
    id: "site",
    title: "Web page",
    ratio: wide,
    board: <WebBoard />,
  },
  {
    id: "pop-up",
    title: "Pop-up",
    ratio: wide,
    board: <PopupBoard />,
  },
  {
    id: "deck",
    title: "Slides",
    ratio: wide,
    board: <SlidesBoard />,
  },
  {
    id: "letter",
    title: "Email",
    ratio: 600 / 1000,
    board: <EmailPage />,
  },
  {
    id: "posts",
    title: "Social posts",
    ratio: wide,
    board: <SocialBoard />,
  },
  {
    id: "invite",
    title: "Event",
    ratio: wide,
    board: <EventBoard />,
  },
  {
    id: "report-1",
    title: "Funder report, cover",
    ratio: letter,
    board: <ReportCover />,
  },
  {
    id: "report-2",
    title: "Funder report, what happened",
    ratio: letter,
    board: <ReportResults />,
  },
  {
    id: "report-3",
    title: "Funder report, what we learned",
    ratio: letter,
    board: <ReportLessons />,
  },
  {
    id: "report-4",
    title: "Funder report, what comes next",
    ratio: letter,
    board: <ReportNext />,
  },
  {
    id: "memo-page",
    title: "Memo",
    ratio: letter,
    board: <MemoPage />,
  },
  {
    id: "towns",
    title: "Four towns",
    ratio: wide,
    board: <LocalBoard />,
  },
  {
    id: "five",
    title: "Five questions",
    ratio: wide,
    board: <ChecksBoard />,
  },
];

const chapters: readonly BrandChapter[] = [
  { id: "glance", title: "At a glance", sections: [] },
  {
    id: "blocks",
    title: "Building blocks",
    sections: [
      ["logo", "Logo"],
      ["color", "Color"],
      ["type", "Type"],
      ["marks", "Marks"],
      ["pictures", "Pictures"],
      ["diagrams", "Diagrams"],
      ["motion", "Motion"],
    ],
  },
  {
    id: "moods",
    title: "Moods",
    sections: [
      ["feeling", "Feelings"],
      ...moods.map((mood) => [mood.id, mood.name] as const),
    ],
  },
  {
    id: "voice",
    title: "Voice",
    sections: [
      ["platform", "What we want"],
      ["lines", "Lines"],
      ["issues", "Hot topics"],
      ["registers", "Three readers"],
      ["edits", "Before and after"],
      ["words", "Word swaps"],
    ],
  },
  {
    id: "use",
    title: "In use",
    sections: formats.map((format) => [format.id, format.name] as const),
  },
  { id: "local", title: "Your town", sections: [] },
  {
    id: "publish",
    title: "Before you share it",
    sections: [
      ["remix", "Take it"],
      ["credits", "Photo credits"],
    ],
  },
];

const licenses = {
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;

const column = "mx-auto w-full max-w-400 px-4 sm:px-8 lg:px-12";

function Chapter({
  id,
  tone,
  photo,
  children,
}: {
  id: string;
  tone: Tone;
  photo?: PhotoName;
  children: ReactNode;
}) {
  const title = chapters.find((chapter) => chapter.id === id)?.title ?? id;
  return (
    <section id={id}>
      <div className={cn(tones[tone], "grid", photo && "lg:grid-cols-5")}>
        <div
          className={cn(
            "flex min-w-0 flex-col justify-end gap-6 px-4 py-10 sm:px-8 lg:px-12 lg:py-12",
            photo && "lg:col-span-3",
          )}
        >
          <h2 className={cn(styles.face, styles.chapter)}>{title}</h2>
        </div>
        {photo && (
          <Photo
            name={photo}
            className="h-72 lg:col-span-2 lg:h-full lg:min-h-110"
            sizes="(max-width: 1023px) 100vw, 40vw"
          />
        )}
      </div>
      <div
        className={cn(
          column,
          "flex flex-col gap-20 pt-12 pb-20 lg:gap-28 lg:pt-16 lg:pb-32",
        )}
      >
        {children}
      </div>
    </section>
  );
}

function Block({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <article id={id} className="flex flex-col gap-6 lg:gap-8">
      <h3 className={cn(styles.face, styles.block)}>{title}</h3>
      {children}
    </article>
  );
}

function PosterRow({ mood }: { mood: string }) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0">
      {posterPlates
        .filter((plate) => plate.id.startsWith(mood))
        .map((plate) => (
          <Plate
            key={plate.id}
            id={plate.id}
            className="w-4/5 shrink-0 snap-center sm:w-auto"
          />
        ))}
    </div>
  );
}

const formatPlates: Record<FormatId, readonly string[]> = {
  poster: ["signs", "letters"],
  web: ["site", "pop-up"],
  slides: ["deck"],
  email: ["letter"],
  social: ["posts"],
  event: ["invite"],
  report: ["report-1", "report-2", "report-3", "report-4"],
  memo: ["memo-page"],
};

const pages: readonly FormatId[] = ["email", "report", "memo"];

const linkStyle = "font-bold underline decoration-2 underline-offset-4";

export function BrandGuide() {
  return (
    <BrandStage
      plates={plates}
      tour={tour}
      chapters={chapters}
      fonts={cn(londrina.variable, stencil.variable)}
    >
      <div className={tones.dark}>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-3 sm:px-8 lg:px-12">
          <h1 className="text-lg font-extrabold">Sapiens First brand guide</h1>
          <div className="flex items-center gap-2">
            <EditionButtons />
            <ColorPopover />
          </div>
        </div>
        <Slideshow slides={tour} />
      </div>

      <nav aria-label="Contents" className={cn(column, "py-16")}>
        <ol className="grid list-none gap-x-12 lg:grid-cols-2">
          {chapters.map((chapter, index) => (
            <li key={chapter.id}>
              <a href={`#${chapter.id}`} className={styles.index}>
                <span>{index + 1}</span>
                <span className={cn(styles.face, styles.card)}>
                  {chapter.title}
                </span>
              </a>
              <ChapterLinks chapter={chapter} className="pb-4 pl-8" />
            </li>
          ))}
        </ol>
      </nav>

      <Chapter id="glance" tone="highlight" photo="selfie">
        <Plate id="overview" />
      </Chapter>

      <Chapter id="blocks" tone="lead" photo="umbrella">
        <Block id="logo" title="Logo">
          <Plate id="flame" />
          <Plate id="flame-use" />
        </Block>
        <Block id="color" title="Color">
          <ColorStudio />
          <PaletteButtons />
          <Plate id="mixes" />
        </Block>
        <Block id="type" title="Type">
          <Plate id="faces" />
          <Plate id="sizes" />
          <Plate id="stencil" />
        </Block>
        <Block id="marks" title="Marks">
          <Plate id="marker" />
        </Block>
        <Block id="pictures" title="Pictures">
          <Plate id="photos" />
          <Plate id="power" />
        </Block>
        <Block id="diagrams" title="Diagrams">
          <Plate id="shapes" />
          <Plate id="chart" />
        </Block>
        <Block id="motion" title="Motion">
          <Plate id="moving" interactive />
        </Block>
      </Chapter>

      <Chapter id="moods" tone="dark" photo="crowd">
        <Block id="feeling" title="Feelings">
          <Plate id="feelings" />
          <Plate id="before" />
          <p>
            Sources:{" "}
            {victories.map(({ year, source, link }, index) => (
              <span key={year}>
                {index > 0 && ", "}
                <a href={link} className="underline underline-offset-2">
                  {source}
                </a>{" "}
                ({year})
              </span>
            ))}
            .
          </p>
        </Block>
        {moods.map(({ id, name }) => (
          <Block key={id} id={id} title={name}>
            <Plate id={`${id}-board`} />
            <PosterRow mood={id} />
            {id === "fight" && <Plate id="yes" />}
          </Block>
        ))}
      </Chapter>

      <Chapter id="voice" tone="highlight" photo="student">
        <Block id="platform" title="What we want">
          <Plate id="platform-board" />
          <PosterRow mood="platform" />
        </Block>
        <Block id="lines" title="Lines">
          <Plate id="phrases" />
        </Block>
        <Block id="issues" title="Hot topics">
          <Plate id="cameras" />
          <p>
            Source:{" "}
            <a
              href="https://www.eff.org/node/112623"
              className="underline underline-offset-2"
            >
              Electronic Frontier Foundation
            </a>
          </p>
          <PosterRow mood="issue" />
        </Block>
        <Block id="registers" title="Three readers">
          <Plate id="readers" />
        </Block>
        <Block id="edits" title="Before and after">
          <Plate id="rewrites" />
        </Block>
        <Block id="words" title="Word swaps">
          <Plate id="swaps" />
        </Block>
      </Chapter>

      <Chapter id="use" tone="accent" photo="banner">
        {formats.map(({ id, name }) => (
          <Block key={id} id={id} title={name}>
            <div
              className={cn(
                "grid gap-x-8 gap-y-10",
                pages.includes(id) && "md:grid-cols-2",
              )}
            >
              {formatPlates[id].map((plate) => (
                <Plate key={plate} id={plate} />
              ))}
            </div>
          </Block>
        ))}
      </Chapter>

      <Chapter id="local" tone="lead" photo="potluck">
        <Plate id="towns" />
      </Chapter>

      <Chapter id="publish" tone="highlight">
        <Plate id="five" />
        <Block id="remix" title="Take it">
          <ul className={cn(styles.pageText, "list-none")}>
            {(
              [
                ["The flame", "/favicons/android-chrome-512x512.png"],
                [
                  "The headline font",
                  "https://fonts.google.com/specimen/Londrina+Solid",
                ],
                [
                  "The stencil and the code",
                  "https://github.com/Sapiens-First/Website",
                ],
                ["Instructions for your AI", "/brand/agents"],
              ] as const
            ).map(([name, href]) => (
              <li key={name} className={cn(styles.rule, "py-3")}>
                <Link href={href} className={linkStyle}>
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </Block>
        <details id="credits">
          <summary className="cursor-pointer font-bold">Photo credits</summary>
          <p className={cn(styles.pageText, "mt-4 max-w-3xl")}>
            The people in them are not Sapiens First members and have not
            endorsed us. We cropped the photos. Some versions recolor them or
            cut people out of the background.
          </p>
          <ul className="mt-6 grid list-none gap-x-10 gap-y-4 md:grid-cols-2">
            {Object.values(photos).map((photo) => (
              <li key={photo.source} className="text-sm">
                {photo.scene}.{" "}
                <a href={photo.source} className="underline underline-offset-2">
                  {photo.credit}
                </a>
                ,{" "}
                {photo.license in licenses ? (
                  <a
                    href={licenses[photo.license as keyof typeof licenses]}
                    className="underline underline-offset-2"
                  >
                    {photo.license}
                  </a>
                ) : (
                  photo.license
                )}
              </li>
            ))}
          </ul>
        </details>
      </Chapter>
    </BrandStage>
  );
}
