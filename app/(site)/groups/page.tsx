import { Card } from "@/components/ui/card";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPins } from "@/components/pages/map-pins";
import { pageMetadata } from "@/lib/site";
import { Text } from "@/components/shared/text";

const links = {
  groupsMap:
    "https://padlet.com/benaisafety/ai-safety-groups-s025maulwsvpdofp4are",
  groupsMapEmbed: "https://padlet.com/embed/s025maulwsvpdofp4are",
} as const;

export const metadata: Metadata = pageMetadata({
  title: "Join a Local Group",
  description:
    "Find a local AI safety group near you on the Sapiens First community map.",
  path: "/groups",
});

export default function GroupsPage() {
  return (
    <main>
      <Section spacing="compact" className="border-b-0">
        <Container>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge>Find people near you</Badge>
              <Heading as="h1" className="mt-3">
                Join a local group
              </Heading>
            </div>
            <MapPins className="mr-auto ml-4 w-64 max-md:hidden lg:w-80" />
            <Button asChild variant="link">
              <Link href={links.groupsMap}>Open map in a new page ↗</Link>
            </Button>
          </div>
          <div className="border-2 border-border-strong bg-card">
            <iframe
              src={links.groupsMapEmbed}
              title="Map of local AI safety groups"
              loading="lazy"
              allow="camera;microphone;geolocation;display-capture;clipboard-write"
              className="block h-150 w-full border-0 sm:h-200"
            />
          </div>
          <Text size="sm" className="mt-4">
            Map not loading?{" "}
            <a className="underline underline-offset-4" href={links.groupsMap}>
              Open it on Padlet
            </a>
            .
          </Text>
          <Card className="mt-10 flex-row flex-wrap items-center justify-between gap-5 bg-yellow shadow-hard sm:p-8">
            <div>
              <Heading size="md">No group near you?</Heading>
              <Text size="base" className="mt-2">
                Start one. We&apos;ll help you find your first members and plan
                your first gathering.
              </Text>
            </div>
            <Button asChild className="bg-background">
              <Link href="/join">Join Discord</Link>
            </Button>
          </Card>
        </Container>
      </Section>
    </main>
  );
}
