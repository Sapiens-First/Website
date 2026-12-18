import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { atlasPublic, pageMetadata } from "@/lib/site";
import { loadPublicAtlas } from "@/lib/atlas/data";
import { AtlasExplorer } from "@/components/atlas/atlas-explorer";
import { AtlasRolesLink, HoldersProvider } from "@/components/atlas/holders";
import { Eyebrow, Text } from "@/components/shared/text";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = atlasPublic
  ? pageMetadata({
      title: "Atlas",
      description:
        "Explore Sapiens First's circles, roles and responsibilities.",
      path: "/atlas",
      ogDescription:
        "A map of our circles and roles, and what each one is for.",
    })
  : { robots: { index: false, follow: false } };

export const revalidate = 60;

export default async function Page() {
  if (!atlasPublic) notFound();
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_PUBLISHABLE_KEY) {
    return (
      <Container as="main" width="narrow" className="pt-20 pb-16">
        <Badge tone="inverse" className="mb-4">
          Atlas
        </Badge>
        <Heading as="h1" size="lg" className="mb-3.5 max-w-xl normal-case">
          How the movement works.
        </Heading>
        <Text className="max-w-xl">
          Atlas is not available in this environment.
        </Text>
      </Container>
    );
  }
  const rows = await loadPublicAtlas();
  return (
    <Container
      as="main"
      className="pb-8 **:focus-visible:outline-emphasis [&_#record-title]:focus-visible:outline-none [&_a]:underline-offset-2"
    >
      <HoldersProvider>
        <Section
          spacing="none"
          className="border-b-0 pt-10 pb-6"
          id="atlas-hero"
          aria-labelledby="atlas-title"
        >
          <Badge tone="inverse" className="mb-3.5">
            Atlas
          </Badge>
          <Heading as="h1" className="mb-2.5 normal-case" id="atlas-title">
            How the movement works.
          </Heading>
          <Text className="max-w-xl">
            Our circles and roles, and what each one is for. Signed-in members
            can also see who fills each role.
          </Text>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3.5">
            <Accordion type="single" collapsible>
              <AccordionItem value="item">
                <AccordionTrigger className="min-h-11 flex-none justify-start">
                  <Eyebrow as="span">How Atlas works</Eyebrow>
                </AccordionTrigger>
                <AccordionContent>
                  <Text size="sm" className="my-3.5 max-w-3xl">
                    A <strong>circle</strong> is a team with a shared purpose.
                    It holds roles and can hold smaller circles. A{" "}
                    <strong>role</strong> is a set of responsibilities.
                  </Text>
                  <Text size="sm" className="my-3.5 max-w-3xl">
                    Select a circle to look inside it, and select the space
                    around it to go back out. Select a role to read what it
                    does.
                  </Text>
                  <Heading as="h3" size="title" className="mt-5">
                    Reading a role
                  </Heading>
                  <Text size="sm" className="my-3.5 max-w-3xl">
                    <strong>Purpose</strong> says why the role exists.{" "}
                    <strong>Accountabilities</strong> lists its ongoing work.{" "}
                    <strong>Privileges</strong> records what access it has. If
                    access details are missing, they have not been written down
                    yet.
                  </Text>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
            <AtlasRolesLink />
          </div>
        </Section>

        <AtlasExplorer rows={rows} />
      </HoldersProvider>
    </Container>
  );
}
