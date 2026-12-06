import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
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
      <main className="mx-auto w-full max-w-4xl px-5 pt-16 pb-24 max-sm:pt-10 max-sm:pb-16">
        <Heading as="h1" size="xl" className="relative z-2 max-w-none">
          Careers
        </Heading>
        <p className="mt-6 mb-14 max-w-2xl text-lg leading-relaxed max-sm:mb-10">
          Help build political power to ensure technology serves the common
          good. Join a small team with high ownership, fast iteration, and a
          strong bias toward shipping.
        </p>
        <Section
          tone="clear"
          spacing="none"

          aria-labelledby="open-roles"
        >
          <Heading
            size="title"
            className="mb-5"

            id="open-roles"
          >
            Open roles
          </Heading>
          <p className="border-t border-t-border py-7 text-lg leading-relaxed text-muted-foreground">
            No open roles right now.
          </p>
        </Section>
      </main>
    </>
  );
}
