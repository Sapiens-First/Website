import type { ComponentProps, ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/cn";

const numberColors = [
  "text-emphasis",
  "text-blue",
  "text-purple",
  "text-pink",
];

export function Faq({
  className,
  open,
  children,
  ...props
}: {
  className?: string;
  open?: number;
  children: ReactNode;
  "data-theme"?: string;
}) {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={open ? String(open) : undefined}
      className={cn("mt-11 border-t-2 border-border-strong in-data-[theme=ntk]:border-border", className)}
      {...props}
    >
      {children}
    </Accordion>
  );
}

export function FaqItem({
  number,
  question,
  children,
  className,
}: {
  number: number;
  question: ReactNode;
} & ComponentProps<"div">) {
  return (
    <AccordionItem
      value={String(number)}
      className={cn("border-b-2 border-border-strong in-data-[theme=ntk]:border-border last:border-b-0", className)}
    >
      <AccordionTrigger
        className="group py-6 hover:text-primary"
        icon={
          <span
            aria-hidden="true"
            className="grid size-6 shrink-0 place-items-center border-2 border-border-strong in-data-[theme=ntk]:border-border text-sm font-black after:content-['+'] group-aria-expanded:after:content-['−']"
          />
        }
      >
        <span className="flex min-w-0 items-baseline gap-4">
          <span
            className={cn(
              "shrink-0 font-display text-xl font-extrabold in-data-[theme=ntk]:font-body in-data-[theme=ntk]:text-sm in-data-[theme=ntk]:tracking-widest in-data-[theme=ntk]:text-primary",
              numberColors[(number - 1) % numberColors.length],
            )}
          >
            {String(number).padStart(2, "0")}
          </span>
          <span className="min-w-0 font-display text-xl font-bold tracking-tight text-balance wrap-break-word uppercase sm:text-2xl">
            {question}
          </span>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pr-6 pb-8 pl-10 **:last:mb-0 sm:pr-12 [&_:is(p,ul,ol)]:mb-3.5 [&_:is(p,ul,ol)]:max-w-3xl [&_:is(p,ul,ol)]:text-base [&_:is(p,ul,ol)]:leading-relaxed [&_:is(p,ul,ol)]:font-medium [&_:is(ul,ol)]:pl-5 [&_li]:mb-1.5 [&_ul]:list-disc">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}
