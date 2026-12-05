"use client";

import { useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useWide } from "@/hooks/use-wide";
import { useActiveSection } from "@/hooks/use-active-section";

const sections = [
  { id: "about-sapiens-first", title: "About Sapiens First" },
  { id: "the-role", title: "About the Role" },
  { id: "about-you", title: "About You" },
  { id: "benefits", title: "Benefits" },
  { id: "apply", title: "Apply" },
];
const ids = sections.map((section) => section.id);
const desktopQuery = "(min-width: 64rem)";

export default function BuilderToc() {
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
    <Accordion
      type="single"
      collapsible
      value={desktop || open ? "toc" : ""}
      onValueChange={(value) => setOpen(value === "toc")}
      className="max-lg:border-y max-lg:border-rule max-lg:py-1"
    >
      <AccordionItem value="toc">
        <AccordionTrigger
          disabled={desktop}
          className="py-3 text-base font-bold disabled:opacity-100 lg:[&>svg]:hidden"
        >
          On this page
        </AccordionTrigger>
        <AccordionContent>
          <nav aria-label="Job description sections">
            <ul className="mt-2 mb-5 list-none">
              {sections.map((section) => (
                <li className="text-base" key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="block border-l-2 border-rule px-3 py-2 font-semibold transition-colors duration-200 hover:bg-soft aria-[current=location]:border-coral-dark aria-[current=location]:bg-soft"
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
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
}
