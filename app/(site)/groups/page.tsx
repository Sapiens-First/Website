import { Card } from "@/components/ui/card";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChapterMap, chapterMarker } from "@/components/pages/chapter-map";
import { discordCommunity, localChapters, pageMetadata } from "@/lib/site";
import { Text } from "@/components/shared/text";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMetadata({
  title: "Join a Local Group",
  description:
    "Find an active Sapiens First chapter in Los Angeles, Sacramento, or the Bay Area, then join the group on Discord.",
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
                Los Angeles, Sacramento, and the Bay Area each have an active
                chapter. Chapters meet on Discord.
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

          <div className="mt-10 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
            <ChapterMap />
            <ul className="grid list-none gap-4">
              {localChapters.map((chapter) => (
                <Card
                  asChild
                  key={chapter.id}
                  className="target:bg-accent target:shadow-hard"
                >
                  <li id={chapter.id}>
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-3.5 shrink-0 rounded-full border-2 border-border-strong",
                          chapterMarker[chapter.id],
                        )}
                      />
                      <Heading as="h2" size="sm">
                        {chapter.name}
                      </Heading>
                    </div>
                    <Text size="base" className="mt-3">
                      {chapter.detail}
                    </Text>
                    <Button
                      asChild
                      variant="primary"
                      className="mt-5 bg-discord text-white"
                    >
                      <Link href={discordCommunity.href}>
                        {discordCommunity.label}
                        <span className="sr-only">
                          , {chapter.name} chapter
                        </span>
                      </Link>
                    </Button>
                  </li>
                </Card>
              ))}
            </ul>
          </div>

          <Card className="mt-10 flex-row flex-wrap items-center justify-between gap-5 bg-yellow shadow-hard sm:p-8">
            <div className="max-w-xl">
              <Heading size="md">No chapter near you?</Heading>
              <Text size="base" className="mt-2">
                Start one on Discord. We’ll help you find your first members and
                plan your first gathering.
              </Text>
            </div>
            <Button asChild className="bg-background">
              <Link href={discordCommunity.href}>Join a local group</Link>
            </Button>
          </Card>
        </Container>
      </Section>
    </main>
  );
}
