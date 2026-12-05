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
import { useActiveSection } from "@/hooks/use-active-section";
import { cn } from "@/lib/cn";

type Link = { id: string; title: string };
type Pillar = Link & { policies: Link[] };

function scrollToCard(card: Element) {
  card.scrollIntoView({ behavior: "smooth" });
  return window.setTimeout(
    () => card.scrollIntoView({ behavior: "smooth" }),
    420,
  );
}

export default function PolicyToc({ pillars }: { pillars: Pillar[] }) {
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
      className={cn(
        className,
        activeId === id && "bg-brand-yellow font-semibold text-ink",
      )}
      onClick={() => {
        if (window.location.hash === `#${id}`)
          window.dispatchEvent(new HashChangeEvent("hashchange"));
      }}
    >
      {title}
    </a>
  );

  return (
    <nav className="max-lg:mb-2 max-lg:border max-lg:border-line max-lg:px-5 max-lg:pt-4 max-lg:pb-3.5">
      <span className="mb-1 block border-b border-line pb-2.5 font-body text-sm font-extrabold tracking-widest text-ink uppercase max-lg:mb-2">
        Contents
      </span>
      {groups.map((group) => (
        <Fragment key={group.id}>
          <div className="mt-4 mb-0.5 border-t border-line pt-3.5 first-of-type:mt-1.5 first-of-type:border-t-0 first-of-type:pt-0 [&_a]:block [&_a]:px-2 [&_a]:py-0.5 [&_a]:font-display [&_a]:text-sm [&_a]:font-bold [&_a]:tracking-widest [&_a]:text-ink [&_a]:uppercase [&_a]:transition-colors [&_a:hover]:text-coral-dark">
            {link(group.id, group.title)}
          </div>
          {group.policies.map((policy) =>
            link(
              policy.id,
              policy.title,
              "my-px block px-2 py-1.5 font-body text-sm leading-snug font-medium text-ink transition-colors hover:text-coral-dark max-lg:p-2 max-lg:text-base",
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
