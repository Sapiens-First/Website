import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Careers",
  description:
    "Explore open roles at Sapiens First. Help build political power to ensure technology serves the common good.",
  path: "/careers",
});

export default function Page() {
  return (
    <>
      <main className="mx-auto my-0 w-full max-w-4xl px-5 pt-16 pb-24 max-sm:pt-10 max-sm:pb-16">
        <Heading
          as="h1"
          size="sm"
          className="relative z-2 max-w-none text-6xl max-sm:tracking-tighter lg:text-7xl"
        >
          Careers
        </Heading>
        <p className="mt-6 mr-0 mb-14 ml-0 max-w-2xl text-lg leading-relaxed max-sm:mb-10">
          Help build political power to ensure technology serves the common
          good. Join a small team with high ownership, fast iteration, and a
          strong bias toward shipping.
        </p>
        <Section
          tone="clear"
          spacing="none"
          className={"border-b-2 border-ink max-sm:scroll-mt-20"}

          aria-labelledby="open-roles"
        >
          <Heading
            size="xs"
            className="mb-5 font-body leading-snug normal-case"

            id="open-roles"
          >
            Open roles
          </Heading>
          <p className="border-t border-solid border-t-rule py-7 text-lg leading-relaxed text-ink/70">
            No open roles right now.
          </p>
        </Section>
      </main>
    </>
  );
}
