import { Card } from "@/components/ui/card";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChapterMap } from "@/components/pages/chapter-map";
import { discordCommunity, pageMetadata } from "@/lib/site";
import { Text } from "@/components/shared/text";

export const metadata: Metadata = pageMetadata({
  title: "Join a Local Group",
  description:
    "Join a Sapiens First chapter in Los Angeles, Sacramento, or the Bay Area, or start one wherever you are in the US.",
  path: "/groups",
});

export default function GroupsPage() {
  return (
    <main>
      <Section spacing="compact" className="border-b-0">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Badge>Find people near you</Badge>
              <Heading as="h1" className="mt-3">
                Join a local group
              </Heading>
              <Text className="mt-4">
                Los Angeles, Sacramento, and the Bay Area have active chapters,
                and we’re growing across the country. Chapters meet on Discord.
              </Text>
            </div>
            <Button
              asChild
              variant="primary"
              className="bg-discord text-white max-sm:w-full"
            >
              <Link href={discordCommunity.href}>Join a local group</Link>
            </Button>
          </div>

          <ChapterMap className="mt-10" />

          <Card className="mt-10 flex-row flex-wrap items-center justify-between gap-5 bg-yellow shadow-hard sm:p-8">
            <div className="max-w-xl">
              <Heading size="md">No chapter near you?</Heading>
              <Text size="base" className="mt-2">
                Start one wherever you are. We’ll help you find your first
                members and plan your first gathering.
              </Text>
            </div>
            <Button asChild className="bg-background">
              <Link href={discordCommunity.href}>Make a chapter</Link>
            </Button>
          </Card>
        </Container>
      </Section>
    </main>
  );
}
