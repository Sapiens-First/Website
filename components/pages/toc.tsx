"use client";

import {
  Fragment,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Accordion } from "@/components/ui/accordion";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronDownIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { useWide } from "@/components/shared/in-view";

type Link = { id: string; title: string };

type Pillar = Link & { policies: Link[] };

function scrollToCard(card: Element) {
  card.scrollIntoView({ behavior: "smooth" });
  return window.setTimeout(
    () => card.scrollIntoView({ behavior: "smooth" }),
    420,
  );
}

export function PolicyToc({ pillars }: { pillars: Pillar[] }) {
  const groups = useMemo(
    () => [{ id: "overview", title: "Overview", policies: [] }, ...pillars],
    [pillars],
  );
  const ids = useMemo(
    () =>
      groups.flatMap((group) => [
        group.id,
        ...group.policies.map((policy) => policy.id),
      ]),
    [groups],
  );
  const activeId = useActiveSection(ids, 110) ?? ids[0];

  const link = (id: string, title: string, className?: string) => (
    <a
      key={id}
      href={`#${id}`}
      className={cn(className, activeId === id && "bg-yellow font-bold")}
      onClick={() => {
        if (window.location.hash === `#${id}`)
          window.dispatchEvent(new HashChangeEvent("hashchange"));
      }}
    >
      {title}
    </a>
  );

  return (
    <nav className="max-lg:mb-2 max-lg:border max-lg:border-border max-lg:px-5 max-lg:pt-4 max-lg:pb-3.5">
      <span className="mb-1 block border-b border-border pb-2.5 text-sm font-extrabold tracking-widest uppercase max-lg:mb-2">
        Contents
      </span>
      {groups.map((group) => (
        <Fragment key={group.id}>
          <div className="mt-4 mb-0.5 border-t border-border pt-3.5 first-of-type:mt-1.5 first-of-type:border-t-0 first-of-type:pt-0">
            {link(
              group.id,
              group.title,
              "block px-2 py-0.5 font-display text-sm font-bold tracking-widest uppercase transition-colors hover:text-emphasis",
            )}
          </div>
          {group.policies.map((policy) =>
            link(
              policy.id,
              policy.title,
              "my-px block px-2 py-1.5 text-sm leading-snug font-medium transition-colors hover:text-emphasis max-lg:p-2 max-lg:text-base",
            ),
          )}
        </Fragment>
      ))}
    </nav>
  );
}

export function PolicyAccordion({ children }: { children: ReactNode }) {
  const [value, setValue] = useState("");
  const timer = useRef<number | undefined>(undefined);

  function open(id: string) {
    setValue(id);
    const card = id ? document.getElementById(id) : null;
    if (!card) return;
    window.clearTimeout(timer.current);
    timer.current = scrollToCard(card);
  }

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (document.getElementById(id)?.hasAttribute("data-policy-card")) {
        open(id);
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      window.clearTimeout(timer.current);
    };
  }, []);

  return (
    <Accordion type="single" collapsible value={value} onValueChange={open}>
      {children}
    </Accordion>
  );
}

const sections = [
  { id: "about-sapiens-first", title: "About Sapiens First" },
  { id: "the-role", title: "About the Role" },
  { id: "about-you", title: "About You" },
  { id: "benefits", title: "Benefits" },
  { id: "apply", title: "Apply" },
];

const ids = sections.map((section) => section.id);

const desktopQuery = "(min-width: 64rem)";

export function BuilderToc() {
  const desktop = useWide(desktopQuery);
  const [open, setOpen] = useState(false);
  const activeId = useActiveSection(ids);

  function navigate(id: string) {
    setOpen(false);
    const target = document.getElementById(id);
    target?.setAttribute("tabindex", "-1");
    target?.focus({ preventScroll: true });
  }

  return (
    <Collapsible
      open={desktop || open}
      onOpenChange={setOpen}
      className="max-lg:border-y max-lg:border-border max-lg:py-1"
    >
      <CollapsibleTrigger
        disabled={desktop}
        className="group flex w-full cursor-pointer items-center justify-between py-3 text-left font-bold disabled:cursor-default"
      >
        On this page
        <ChevronDownIcon
          aria-hidden="true"
          className="size-4 transition-transform group-data-[state=open]:rotate-180 lg:hidden"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <nav aria-label="Job description sections">
          <ul className="mt-2 mb-5 list-none">
            {sections.map((section) => (
              <li className="text-base" key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="block border-l-2 border-border px-3 py-2 font-bold transition-colors duration-200 hover:bg-muted aria-[current=location]:border-emphasis aria-[current=location]:bg-muted"
                  aria-current={
                    activeId === section.id ? "location" : undefined
                  }
                  onClick={() => navigate(section.id)}
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}

function useActiveSection(ids: readonly string[], offset?: number) {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter((section) => section !== null);
    if (!sections.length) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let current: HTMLElement | undefined;
      for (const section of sections) {
        const line =
          offset ?? parseFloat(getComputedStyle(section).scrollMarginTop) + 2;
        if (section.getBoundingClientRect().top <= line) current = section;
        else break;
      }
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2;
      setActiveId((atBottom ? sections.at(-1) : current)?.id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ids, offset]);

  return activeId;
}
