import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import Link from "next/link";
import type { Metadata } from "next";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MonthSparks } from "@/components/pages/month-sparks";
import { publicCalendar, pageMetadata } from "@/lib/site";
import { Text } from "@/components/shared/text";
export const metadata: Metadata = pageMetadata({
  title: "Public Calendar",
  description:
    "See upcoming Sapiens First events and subscribe in Google Calendar, Apple Calendar, or Outlook.",
  path: "/calendar",
});

export default function CalendarPage() {
  return (
    <main>
      <Section
        tone="clear"
        spacing="compact"
        className="border-b-0"

        id="upcoming-events"
      >
        <Container>
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <Badge>Make a plan to join us</Badge>
              <Heading as="h1" className="mt-3">
                Upcoming events
              </Heading>
            </div>
            <MonthSparks className="mr-auto ml-6 max-md:hidden" />
            <Button asChild variant="link">
              <Link href={publicCalendar.embedUrl}>
                Open calendar in a new page ↗
              </Link>
            </Button>
          </div>
          <p id="calendar-timezone" className="mb-5 leading-relaxed">
            Times below are shown in Pacific Time. Subscribe to see events in
            your own calendar’s time zone.
          </p>
          <div
            className="overflow-x-auto border-2 border-border-strong bg-card"
            tabIndex={0}
            role="region"
            aria-label="Public calendar; scroll horizontally on smaller screens"
          >
            <iframe
              src={publicCalendar.embedUrl}
              title="Sapiens First public events calendar"
              aria-describedby="calendar-timezone"
              className="block h-150 w-full min-w-125 border-0 sm:h-175"
            />
          </div>
          <Text size="sm" className="mt-4">
            On phones, swipe across the calendar. Calendar not loading?{" "}
            <a
              className="underline underline-offset-4"
              href={publicCalendar.embedUrl}
            >
              Open the public calendar directly
            </a>
            .
          </Text>

          <div className="mt-10 border-t-2 border-border-strong pt-8">
            <Heading size="md">Keep us on your calendar</Heading>
            <p className="mt-3 max-w-2xl leading-relaxed">
              Subscribe for future events and schedule updates. Google Calendar
              will ask you to confirm adding this calendar to your account.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild variant="primary">
                <Link href={publicCalendar.googleUrl}>
                  Add to Google Calendar ↗
                </Link>
              </Button>
              <Button asChild className="max-sm:shrink">
                <Link href={publicCalendar.subscriptionUrl}>
                  Subscribe in Apple Calendar / Outlook ↗
                </Link>
              </Button>
            </div>
            <Accordion type="single" collapsible>
              <AccordionItem
                value="item"
                className="mt-6 max-w-3xl border-2 border-border-strong p-5"
              >
                <AccordionTrigger className="flex-initial justify-start font-bold">
                  Need a calendar subscription URL?
                </AccordionTrigger>
                <AccordionContent>
                  <p className="mt-4 leading-relaxed">
                    In your calendar app, choose “Subscribe from web” or “Add by
                    URL” and paste this public iCal address. Choose a
                    subscription rather than a one-time import to receive
                    updates.
                  </p>
                  <a
                    className="mt-3 block text-sm break-all underline underline-offset-4"
                    href={publicCalendar.icalUrl}
                  >
                    {publicCalendar.icalUrl}
                  </a>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </Container>
      </Section>
    </main>
  );
}
