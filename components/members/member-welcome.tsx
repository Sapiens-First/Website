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
        <h1 className="font-display text-5xl leading-none font-extrabold uppercase sm:text-7xl">
          {name
            ? `Welcome, ${name.trim().split(/\s+/)[0]}.`
            : "Welcome to Sapiens First."}
        </h1>
        {notice}
        {community}

        <section aria-labelledby="next-steps" className="mt-12">
          <h2
            id="next-steps"
            className="font-display text-3xl font-extrabold uppercase"
          >
            Your next steps
          </h2>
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
                <h3 className="mt-1 font-display text-2xl font-extrabold uppercase">
                  {step.title}
                </h3>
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
        </section>
      </Container>
    </main>
  );
}
