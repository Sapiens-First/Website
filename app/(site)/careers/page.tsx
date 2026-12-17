import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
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
        <Section spacing="none" aria-labelledby="open-roles">
          <Heading size="title" className="mb-5" id="open-roles">
            Open roles
          </Heading>
          <ul className="list-none border-t border-border" role="list">
            <li className="border-b border-border" role="listitem">
              <Link
                className="group -mx-4 block px-4 py-7 transition-colors hover:bg-subtle sm:-mx-6 sm:px-6"
                href="/careers/digital-media-communications-manager"
              >
                <Heading
                  as="h3"
                  className="group-hover:text-link-hover"
                  size="title"
                >
                  Digital Media & Communications Manager (Contract)
                </Heading>
                <Text className="mt-3" tone="muted">
                  Remote · India · 40 hours/week · 3 months ·
                  ₹60,000–₹80,000/month
                </Text>
                <Text
                  className="mt-4 text-link underline underline-offset-4 group-hover:text-link-hover"
                  size="sm"
                >
                  View role →
                </Text>
              </Link>
            </li>
          </ul>
        </Section>
      </Container>
    </>
  );
}
