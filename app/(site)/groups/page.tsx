import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPins } from "@/components/pages/map-pins";
import { links } from "@/lib/no-tech-kings/config";
import { pageMetadata } from "@/lib/site";
import { Text } from "@/components/shared/text";

export const metadata: Metadata = pageMetadata({
  title: "Join a Local Group",
  description:
    "Find a local AI safety group near you on the Sapiens First community map.",
  path: "/groups",
});

export default function GroupsPage() {
  return (
    <main>
      <Section tone="clear" spacing="compact" className="border-b-0">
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
              <Link href={links.groupsMap.href}>Open map in a new page ↗</Link>
            </Button>
          </div>
          <div className="border-2 border-border-strong bg-card">
            <iframe
              src={links.groupsMap.embedUrl}
              title="Map of local AI safety groups"
              allow="camera;microphone;geolocation;display-capture;clipboard-write"
              className="block h-150 w-full border-0 sm:h-200"
            />
          </div>
          <Text size="sm" className="mt-4">
            Map not loading?{" "}
            <a
              className="underline underline-offset-4"
              href={links.groupsMap.href}
            >
              Open it on Padlet
            </a>
            .
          </Text>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-5 border-2 border-border-strong bg-yellow p-6 shadow-hard sm:p-8">
            <div>
              <Heading size="md">No group near you?</Heading>
              <Text size="base" className="mt-2 sm:text-lg">
                Start one. We&apos;ll help you find your first members and plan
                your first gathering.
              </Text>
            </div>
            <Button asChild className="bg-background">
              <Link href={links.volunteerPage.href}>Start a local group</Link>
            </Button>
          </div>
        </Container>
      </Section>
    </main>
  );
}
