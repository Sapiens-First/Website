import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import { Text } from "@/components/shared/text";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = pageMetadata({
  title: "Careers",
  description:
    "Explore open roles at Sapiens First. Help build political power to ensure technology serves the common good.",
  path: "/careers",
});

export default function Page() {
  return (
    <>
      <Container
        as="main"
        width="content"
        className="pt-16 pb-24 max-sm:pt-10 max-sm:pb-16"
      >
        <Heading as="h1" size="xl" className="relative z-2 max-w-none">
          Careers
        </Heading>
        <Text className="mt-6 mb-14 max-w-2xl max-sm:mb-10">
          Help build political power to ensure technology serves the common
          good. Join a small team with high ownership, fast iteration, and a
          strong bias toward shipping.
        </Text>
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
          <Text tone="muted" className="border-t border-t-border py-7">
            No open roles right now.
          </Text>
        </Section>
      </Container>
    </>
  );
}
