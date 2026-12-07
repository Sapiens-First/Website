import { Heading } from "@/components/shared/heading";
import type { ComponentProps, ReactNode } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/cn";

const numberColors = ["text-emphasis", "text-blue", "text-purple", "text-pink"];

export function Faq({
  className,
  open,
  children,
}: {
  className?: string;
  open?: number;
  children: ReactNode;
}) {
  return (
    <Accordion
      type="single"
      collapsible
      defaultValue={open ? String(open) : undefined}
      className={cn("mt-11 border-t-2 border-frame", className)}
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
      className={cn("border-b-2 border-frame last:border-b-0", className)}
    >
      <AccordionTrigger
        className="group py-6 hover:text-primary"
        icon={
          <span
            aria-hidden="true"
            className="grid size-6 shrink-0 place-items-center border-2 border-frame text-sm font-extrabold after:content-['+'] group-aria-expanded:after:content-['−']"
          />
        }
      >
        <span className="flex min-w-0 items-baseline gap-4">
          <Heading
            as="span"
            size="sm"
            className={cn(
              "shrink-0",
              numberColors[(number - 1) % numberColors.length],
            )}
          >
            {String(number).padStart(2, "0")}
          </Heading>
          <Heading as="span" size="sm" className="min-w-0">
            {question}
          </Heading>
        </span>
      </AccordionTrigger>
      <AccordionContent className="pr-6 pb-8 pl-10 **:last:mb-0 sm:pr-12 [&_:is(p,ul,ol)]:mb-3.5 [&_:is(p,ul,ol)]:max-w-3xl [&_:is(p,ul,ol)]:text-base [&_:is(p,ul,ol)]:leading-relaxed [&_:is(p,ul,ol)]:font-medium [&_:is(ul,ol)]:pl-5 [&_li]:mb-1.5 [&_ul]:list-disc">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}
