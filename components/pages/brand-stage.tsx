"use client";

import {
  ArrowLeft,
  ArrowRight,
  List,
  Maximize2,
  Palette,
  Play,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
import { ColorStudio } from "@/components/pages/brand-colors";
import { Popup } from "@/components/pages/brand-popup";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import {
  editions,
  lookSearch,
  lookVars,
  parseLook,
  type Colors,
  type Edition,
  type Look,
} from "@/lib/brand-options";
import { cn } from "@/lib/cn";
import styles from "./brand.module.css";

export type BrandPlate = {
  id: string;
  title: string;
  ratio: number;
  board: ReactNode;
};

export type BrandChapter = {
  id: string;
  title: string;
  sections: readonly (readonly [id: string, title: string])[];
};

type Stage = {
  look: Look;
  setColors: (colors: Colors) => void;
  plates: readonly BrandPlate[];
  open: (id: string) => void;
  present: () => void;
};

const StageContext = createContext<Stage | null>(null);

export function useStage() {
  const stage = useContext(StageContext);
  if (!stage) throw new Error("Brand boards need a BrandStage.");
  return stage;
}

const lookChanged = "brand-look";

function subscribeToLook(notify: () => void) {
  window.addEventListener(lookChanged, notify);
  window.addEventListener("popstate", notify);
  return () => {
    window.removeEventListener(lookChanged, notify);
    window.removeEventListener("popstate", notify);
  };
}

let saving: number | undefined;
let pending: string | undefined;

const readLook = () => pending ?? window.location.search;

function writeLook(look: Look) {
  pending = lookSearch(look);
  window.dispatchEvent(new Event(lookChanged));
  window.clearTimeout(saving);
  saving = window.setTimeout(() => {
    const url = new URL(window.location.href);
    url.search = pending ?? "";
    pending = undefined;
    window.history.replaceState(window.history.state, "", url);
  }, 250);
}

export function PresentButton() {
  const { present } = useStage();
  return (
    <Button size="sm" className="min-h-11 bg-card" onClick={present}>
      <Maximize2 aria-hidden="true" />
      <span className="max-sm:sr-only">Full screen</span>
    </Button>
  );
}

export function EditionButtons({ className }: { className?: string }) {
  const { look } = useStage();
  return (
    <div
      role="group"
      aria-label="Version"
      className={cn("flex border-2 border-border-strong", className)}
    >
      {(["new", "old"] as const).map((id: Edition) => (
        <button
          key={id}
          type="button"
          aria-pressed={look.edition === id}
          title={editions[id].note}
          onClick={() =>
            writeLook({ edition: id, colors: editions[id].colors })
          }
          className="min-h-10 cursor-pointer border-border-strong bg-card px-3 text-sm font-extrabold whitespace-nowrap text-foreground not-first:border-l-2 hover:bg-accent aria-pressed:bg-inverse aria-pressed:text-inverse-foreground"
        >
          {editions[id].name}
        </button>
      ))}
    </div>
  );
}

export function ColorPopover({ className }: { className?: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" className={cn("min-h-11 bg-card", className)}>
          <Palette aria-hidden="true" />
          <span className="max-sm:sr-only">Colors</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        align="end"
        sideOffset={14}
        className="max-h-(--radix-popover-content-available-height) w-80 overflow-y-auto p-4"
      >
        <ColorStudio compact />
      </PopoverContent>
    </Popover>
  );
}

export function ChapterLinks({
  chapter,
  className,
}: {
  chapter: BrandChapter;
  className?: string;
}) {
  if (!chapter.sections.length) return null;
  return (
    <p className={cn("flex flex-wrap gap-x-4", className)}>
      {chapter.sections.map(([id, title]) => (
        <a
          key={id}
          href={`#${id}`}
          className="py-1 underline decoration-transparent underline-offset-4 hover:decoration-current"
        >
          {title}
        </a>
      ))}
    </p>
  );
}

const showId = "slideshow";

function StageBar({ chapters }: { chapters: readonly BrandChapter[] }) {
  const { present } = useStage();
  return (
    <div className="fixed inset-x-0 bottom-3 z-30 flex justify-center px-2 sm:bottom-5">
      <div className="flex items-center gap-1.5 border-2 border-border-strong bg-card p-1.5 shadow-hard sm:gap-2 sm:p-2">
        <Popover>
          <PopoverTrigger asChild>
            <Button size="sm" className="min-h-11 bg-card">
              <List aria-hidden="true" />
              <span className="max-sm:sr-only">Contents</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            side="top"
            align="start"
            sideOffset={14}
            className="max-h-(--radix-popover-content-available-height) overflow-y-auto"
          >
            <nav aria-label="Contents">
              <ol className="list-none">
                {chapters.map((chapter, index) => (
                  <li key={chapter.id}>
                    <a
                      href={`#${chapter.id}`}
                      className="flex min-h-10 items-center gap-3 px-2 font-bold hover:bg-accent"
                    >
                      <span className="w-4">{index + 1}</span>
                      {chapter.title}
                    </a>
                    <ChapterLinks chapter={chapter} className="pb-2 pl-9" />
                  </li>
                ))}
              </ol>
            </nav>
          </PopoverContent>
        </Popover>
        <EditionButtons />
        <ColorPopover />
        <Button
          size="sm"
          className="min-h-11 bg-inverse text-inverse-foreground"
          onClick={present}
        >
          <Play aria-hidden="true" />
          <span className="max-sm:sr-only">Slideshow</span>
        </Button>
      </div>
    </div>
  );
}

function Viewer({
  plates,
  index,
  onIndex,
  fonts,
}: {
  plates: readonly BrandPlate[];
  index: number | null;
  onIndex: (index: number | null) => void;
  fonts: string;
}) {
  const { look } = useStage();
  const touch = useRef<number | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const plate = index === null ? undefined : plates[index];

  const go = useCallback(
    (next: number) => {
      onIndex(Math.min(plates.length - 1, Math.max(0, next)));
      scroller.current?.scrollTo(0, 0);
    },
    [onIndex, plates.length],
  );

  function onKeyDown(event: KeyboardEvent) {
    if (index === null || (event.target as HTMLElement).tagName === "INPUT")
      return;
    if (event.key === "ArrowRight" || event.key === "PageDown") go(index + 1);
    else if (event.key === "ArrowLeft" || event.key === "PageUp") go(index - 1);
    else if (event.key === "Home") go(0);
    else if (event.key === "End") go(plates.length - 1);
    else return;
    event.preventDefault();
  }

  function onTouchEnd(event: TouchEvent) {
    if (touch.current === null || index === null) return;
    const moved = event.changedTouches[0].clientX - touch.current;
    touch.current = null;
    if (Math.abs(moved) > 70) go(index + (moved < 0 ? 1 : -1));
  }

  return (
    <Sheet
      open={Boolean(plate)}
      onOpenChange={(open) => !open && onIndex(null)}
    >
      <SheetContent
        side="bottom"
        showCloseButton={false}
        aria-describedby={undefined}
        data-edition={look.edition}
        className={cn(
          fonts,
          styles.stage,
          "gap-0 data-[side=bottom]:h-dvh data-[side=bottom]:border-t-0",
        )}
        style={lookVars(look) as CSSProperties}
        onKeyDown={onKeyDown}
      >
        {plate && index !== null && (
          <>
            <div
              ref={scroller}
              className="flex min-h-0 flex-1 overflow-auto bg-black"
              onTouchStart={(event) => {
                touch.current =
                  event.touches.length === 1 ? event.touches[0].clientX : null;
              }}
              onTouchEnd={onTouchEnd}
            >
              <div
                key={plate.id}
                className={styles.fit}
                style={{ "--ratio": plate.ratio } as CSSProperties}
              >
                {plate.board}
              </div>
            </div>
            <div className="flex items-center gap-2 border-t-2 border-border-strong bg-card p-2 sm:gap-3 sm:px-4">
              <Button
                size="icon"
                aria-label="Previous"
                disabled={index === 0}
                onClick={() => go(index - 1)}
              >
                <ArrowLeft aria-hidden="true" />
              </Button>
              <Button
                size="icon"
                aria-label="Next"
                disabled={index === plates.length - 1}
                onClick={() => go(index + 1)}
              >
                <ArrowRight aria-hidden="true" />
              </Button>
              <div className="min-w-0 flex-1" aria-live="polite">
                <SheetTitle className="truncate font-body text-base font-bold normal-case">
                  {plate.title}
                </SheetTitle>
              </div>
              <p className="text-sm font-bold whitespace-nowrap">
                {index + 1} / {plates.length}
              </p>
              <EditionButtons className="max-lg:hidden" />
              <ColorPopover className="max-sm:hidden" />
              <Button
                size="icon"
                aria-label="Close full screen"
                onClick={() => onIndex(null)}
              >
                <X aria-hidden="true" />
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function BrandStage({
  plates,
  tour,
  chapters,
  fonts,
  children,
}: {
  plates: readonly BrandPlate[];
  tour: readonly BrandPlate[];
  chapters: readonly BrandChapter[];
  fonts: string;
  children: ReactNode;
}) {
  const search = useSyncExternalStore(subscribeToLook, readLook, () => "");
  const look = useMemo(() => parseLook(search), [search]);
  const [onScreen, setOnScreen] = useState<Record<string, boolean>>({});
  const past = onScreen[showId] === false;
  const [popup, setPopup] = useState(true);
  const [view, setView] = useState<{
    plates: readonly BrandPlate[];
    index: number;
  } | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      setOnScreen((current) => ({
        ...current,
        ...Object.fromEntries(
          entries.map(({ target, isIntersecting }) => [
            target.id,
            isIntersecting,
          ]),
        ),
      })),
    );
    for (const id of [showId, "color"]) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onFullscreen = () => {
      if (!document.fullscreenElement) setView(null);
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    return () => document.removeEventListener("fullscreenchange", onFullscreen);
  }, []);

  function onIndex(index: number | null) {
    setView((current) =>
      index === null || !current ? null : { ...current, index },
    );
    if (index === null && document.fullscreenElement)
      void document.exitFullscreen();
  }

  return (
    <StageContext.Provider
      value={{
        look,
        setColors: (colors) => writeLook({ ...look, colors }),
        plates,
        open: (id) =>
          setView({
            plates,
            index: plates.findIndex((plate) => plate.id === id),
          }),
        present: () => {
          setView({ plates: tour, index: 0 });
          document.documentElement.requestFullscreen?.().catch(() => {});
        },
      }}
    >
      <main
        className={cn(fonts, styles.stage)}
        data-edition={look.edition}
        style={lookVars(look) as CSSProperties}
      >
        {children}
        {past && popup && !onScreen.color && (
          <Popup onClose={() => setPopup(false)} />
        )}
      </main>
      {past && <StageBar chapters={chapters} />}
      <Viewer
        plates={view?.plates ?? plates}
        index={view?.index ?? null}
        onIndex={onIndex}
        fonts={fonts}
      />
    </StageContext.Provider>
  );
}

export function Slideshow({ slides }: { slides: readonly BrandPlate[] }) {
  const track = useRef<HTMLOListElement>(null);
  const [index, setIndex] = useState(0);

  function go(next: number) {
    const list = track.current;
    if (!list) return;
    list.scrollTo({
      left: Math.min(slides.length - 1, Math.max(0, next)) * list.clientWidth,
    });
  }

  return (
    <section
      id={showId}
      aria-roledescription="carousel"
      aria-label="The short version"
      className={cn(styles.show, "flex flex-col-reverse lg:flex-col")}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") go(index + 1);
        else if (event.key === "ArrowLeft") go(index - 1);
        else return;
        event.preventDefault();
      }}
    >
      <ol
        ref={track}
        tabIndex={0}
        aria-label="Slides"
        className={cn(styles.track, "list-none motion-safe:scroll-smooth")}
        onScroll={({ currentTarget: list }) =>
          setIndex(Math.round(list.scrollLeft / list.clientWidth))
        }
      >
        {slides.map((slide, position) => (
          <li
            key={slide.id}
            aria-label={`${position + 1} of ${slides.length}: ${slide.title}`}
            inert={position !== index}
          >
            {slide.board}
          </li>
        ))}
      </ol>
      <div className="flex items-center gap-2 px-4 py-3 sm:gap-3 lg:px-0">
        <Button
          size="icon"
          className="bg-card"
          aria-label="Previous slide"
          disabled={index === 0}
          onClick={() => go(index - 1)}
        >
          <ArrowLeft aria-hidden="true" />
        </Button>
        <Button
          size="icon"
          className="bg-inverse text-inverse-foreground"
          aria-label="Next slide"
          disabled={index === slides.length - 1}
          onClick={() => go(index + 1)}
        >
          <ArrowRight aria-hidden="true" />
        </Button>
        <p
          className={cn(styles.pageText, "flex-1 font-bold")}
          aria-live="polite"
        >
          {index + 1} / {slides.length}
        </p>
        <div className="flex max-sm:hidden">
          {slides.map((slide, position) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`Go to slide ${position + 1}: ${slide.title}`}
              aria-current={position === index}
              onClick={() => go(position)}
              className="grid size-8 cursor-pointer place-items-center"
            >
              <span className={styles.dot} />
            </button>
          ))}
        </div>
        <PresentButton />
      </div>
    </section>
  );
}

export function Plate({
  id,
  interactive = false,
  className,
}: {
  id: string;
  interactive?: boolean;
  className?: string;
}) {
  const { plates, open } = useStage();
  const plate = plates.find((item) => item.id === id);
  if (!plate) return null;
  return (
    <figure className={cn("group min-w-0", className)}>
      <div className="relative">
        {plate.board}
        {!interactive && (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => open(id)}
            className="absolute inset-0 z-10 cursor-zoom-in"
          />
        )}
      </div>
      <figcaption className="mt-3 flex items-start justify-between gap-4">
        <p className={styles.pageText}>{plate.title}</p>
        <button
          type="button"
          aria-label={`Open ${plate.title} full screen`}
          onClick={() => open(id)}
          className="grid size-10 shrink-0 cursor-pointer place-items-center group-hover:bg-accent hover:bg-accent"
        >
          <Maximize2 className="size-5" aria-hidden="true" />
        </button>
      </figcaption>
    </figure>
  );
}
