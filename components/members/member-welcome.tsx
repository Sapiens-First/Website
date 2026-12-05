import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/container";
import { cn } from "@/lib/cn";

const nextSteps = [
  {
    title: "Come to a gathering",
    body: "Meet organizers and other members at an open event.",
    href: "/calendar",
    cta: "See events",
    tone: "bg-coral-soft",
  },
  {
    title: "Learn the basics",
    body: "Our story, strategy and how we organize.",
    href: "/learn",
    cta: "Start learning",
    tone: "bg-brand-blue-soft",
  },
  {
    title: "Go further",
    body: "Fellows lead a project for 5–10 hours a week.",
    href: "/fellowship",
    cta: "About the Fellowship",
    tone: "bg-soft",
  },
] as const;

export function MemberWelcome({
  name,
  notice,
  community,
}: {
  name: string | null;
  notice?: ReactNode;
  community?: ReactNode;
}) {
  return (
    <main className="py-12 sm:py-20">
      <Container width="content">
        <Heading as="h1" size="xl">
          {name
            ? `Welcome, ${name.trim().split(/\s+/)[0]}.`
            : "Welcome to Sapiens First."}
        </Heading>
        {notice}
        {community}

        <Section
          tone="clear"
          spacing="none"
          className="mt-12"
          aria-labelledby="next-steps"
        >
          <Heading size="sm" className="text-3xl" id="next-steps">
            Your next steps
          </Heading>
          <ol className="mt-5 grid gap-4 md:grid-cols-3">
            {nextSteps.map((step, index) => (
              <li
                key={step.href}
                className={cn(
                  "flex flex-col border-2 border-ink p-5",
                  step.tone,
                )}
              >
                <span className="font-display text-sm font-extrabold tracking-widest text-muted-foreground uppercase">
                  Step {index + 1}
                </span>
                <Heading
                  as="h3"
                  size="sm"
                  className="mt-1 leading-normal tracking-normal"
                >
                  {step.title}
                </Heading>
                <p className="mt-2 flex-1 leading-snug">{step.body}</p>
                <Link
                  href={step.href}
                  className="mt-4 w-fit border-b-2 border-ink pb-0.5 text-xs font-black tracking-wider uppercase hover:border-coral-dark hover:text-coral-dark"
                >
                  {step.cta} →
                </Link>
              </li>
            ))}
          </ol>
        </Section>
      </Container>
    </main>
  );
}
