import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/shared/section";
import { Heading } from "@/components/shared/heading";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { pageMetadata } from "@/lib/site";
import { loadPublicAtlas } from "@/lib/atlas/data";
import { atlasPreviewExtras } from "@/lib/atlas/model";
import { volunteerFormLive } from "@/lib/no-tech-kings/volunteer";
import { AtlasExplorer } from "@/components/atlas/atlas-explorer";
import { AtlasRolesLink, HoldersProvider } from "@/components/atlas/holders";
import { Text } from "@/components/shared/text";
import { Container } from "@/components/shared/container";

export const metadata: Metadata = pageMetadata({
  title: "Atlas",
  description: "Explore Sapiens First's work, roles and responsibilities.",
  path: "/atlas",
  ogDescription: "A map of our work and who is responsible for it.",
});

export const revalidate = 60;

export default async function Page() {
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
  const data = await loadPublicAtlas();
  const mission = data.domains.find((row) => row.Type === "Mission")?.Purpose;
  return (
    <>
      <Container
        as="main"
        className="pb-8 **:focus-visible:outline-emphasis [&_#record-title]:focus-visible:outline-none [&_a]:underline-offset-2"
      >
        <HoldersProvider>
          <Section
            tone="clear"
            spacing="none"
            className="border-b-0 pt-10 pb-6"
            id="atlas-hero"
            aria-labelledby="atlas-title"
          >
            <Badge tone="inverse" className="mb-3.5">
              Atlas
            </Badge>
            <Heading
              as="h1"

              className="mb-2.5 normal-case"
              id="atlas-title"
            >
              How the movement works.
            </Heading>
            <Text className="max-w-[56ch]">
              Our circles and roles, and what each one is for. Signed-in members
              can also see who fills each role.
              {mission ? (
                <span className="mt-1.5 block text-sm text-muted-foreground">
                  Our mission: {mission}
                </span>
              ) : null}
            </Text>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3.5">
              <Accordion type="single" collapsible>
                <AccordionItem value="item" className="group border-0">
                  <AccordionTrigger className="group/how inline-flex min-h-11 w-max flex-none items-center justify-start text-xs font-bold tracking-wide text-emphasis group-data-[state=open]:mb-4">
                    <span className="border-b border-primary/55 pb-0.5 underline underline-offset-2 group-hover/how:border-current">
                      How Atlas works
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <Text size="sm" className="my-3.5 max-w-3xl">
                      <strong>Roles</strong> lists responsibilities and access.
                      Circles group roles that share a purpose.{" "}
                      <strong>Domains</strong> maps our work.{" "}
                      <strong>People</strong> shows who fills each role.
                    </Text>
                    <Heading
                      as="h3"
                      size="xs"
                      className="mt-5 leading-normal font-bold tracking-normal normal-case"
                    >
                      From mission to projects
                    </Heading>
                    <Text size="sm" className="my-3.5 max-w-3xl">
                      Mission leads to pillars, then programs, then projects and
                      products. Planning windows run from three years for the
                      mission to three months for projects. These are planning
                      guides, not deadlines.
                    </Text>
                    <Heading
                      as="h3"
                      size="xs"
                      className="mt-5 leading-normal font-bold tracking-normal normal-case"
                    >
                      Reading a role
                    </Heading>
                    <Text size="sm" className="my-3.5 max-w-3xl">
                      <strong>Purpose</strong> says why the role exists.{" "}
                      <strong>Accountabilities</strong> lists its ongoing work.{" "}
                      <strong>Privileges</strong> records what access it has. If
                      access details are missing, they have not been written
                      down yet.
                    </Text>
                    <Text size="sm" className="my-3.5 max-w-3xl">
                      Linked work shows who is responsible. It does not by
                      itself grant formal Holacracy authority or system access.
                    </Text>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              <AtlasRolesLink />
            </div>
          </Section>

          <AtlasExplorer
            data={data}
            today={new Date().toISOString().slice(0, 10)}
            preview={atlasPreviewExtras()}
            apply={volunteerFormLive()}
          />
        </HoldersProvider>
      </Container>
    </>
  );
}
