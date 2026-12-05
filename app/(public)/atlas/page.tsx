import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Section } from "@/components/ui/section";
import { Heading } from "@/components/ui/heading";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { pageMetadata } from "@/lib/site";
import { loadPublicAtlas } from "@/lib/atlas/data";
import { atlasPreviewExtras } from "@/lib/atlas/fill";
import { volunteerFormLive } from "@/lib/no-tech-kings/volunteer";
import AtlasExplorer from "@/components/atlas/atlas-explorer";
import { AtlasRolesLink, HoldersProvider } from "@/components/atlas/holders";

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
      <main className="mx-auto w-full max-w-2xl px-3 pt-20 pb-16 sm:px-6">
        <Badge tone="ink" className="mb-4">
          Atlas
        </Badge>
        <Heading as="h1" size="lg" className="mb-3.5 max-w-xl normal-case">
          How the movement works.
        </Heading>
        <p className="max-w-xl text-lg leading-normal text-ink">
          Atlas is not available in this environment.
        </p>
      </main>
    );
  }
  const data = await loadPublicAtlas();
  const mission = data.domains.find((row) => row.Type === "Mission")?.Purpose;
  return (
    <>
      <main className="mx-auto w-full max-w-300 px-4 pb-8 **:focus-visible:outline-[3px] **:focus-visible:outline-offset-2 **:focus-visible:outline-coral-dark sm:px-6 [&_#record-title]:focus-visible:outline-none [&_a]:underline-offset-2">
        <HoldersProvider>
          <Section
            tone="clear"
            spacing="none"
            className="pt-10 pb-6"
            id="atlas-hero"
            aria-labelledby="atlas-title"
          >
            <Badge tone="ink" className="mb-3.5">
              Atlas
            </Badge>
            <Heading
              as="h1"
              size="sm"
              className="mb-2.5 text-4xl leading-none normal-case sm:text-6xl"
              id="atlas-title"
            >
              How the movement works.
            </Heading>
            <p className="max-w-[56ch] text-lg text-ink">
              Our circles and roles, and what each one is for. Signed-in members
              can also see who fills each role.
              {mission ? (
                <span className="mt-1.5 block text-sm text-muted-foreground">
                  Our mission: {mission}
                </span>
              ) : null}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-3.5">
              <Accordion type="single" collapsible>
                <AccordionItem value="item" className="group border-0">
                  <AccordionTrigger className="group/how inline-flex min-h-11 w-max flex-none items-center justify-start font-body text-xs font-bold tracking-wide text-coral-dark group-data-[state=open]:mb-4">
                    <span className="border-b border-coral/55 pb-0.5 underline underline-offset-2 group-hover/how:border-current">
                      How Atlas works
                    </span>
                  </AccordionTrigger>
                  <AccordionContent>
                    <p className="my-3.5 max-w-3xl text-sm leading-relaxed text-ink">
                      <strong>Roles</strong> lists responsibilities and access.
                      Circles group roles that share a purpose.{" "}
                      <strong>Domains</strong> maps our work.{" "}
                      <strong>People</strong> shows who fills each role.
                    </p>
                    <Heading
                      as="h3"
                      size="xs"
                      className="mt-5 leading-normal font-bold tracking-normal normal-case"
                    >
                      From mission to projects
                    </Heading>
                    <p className="my-3.5 max-w-3xl text-sm leading-relaxed text-ink">
                      Mission leads to pillars, then programs, then projects and
                      products. Planning windows run from three years for the
                      mission to three months for projects. These are planning
                      guides, not deadlines.
                    </p>
                    <Heading
                      as="h3"
                      size="xs"
                      className="mt-5 leading-normal font-bold tracking-normal normal-case"
                    >
                      Reading a role
                    </Heading>
                    <p className="my-3.5 max-w-3xl text-sm leading-relaxed text-ink">
                      <strong>Purpose</strong> says why the role exists.{" "}
                      <strong>Accountabilities</strong> lists its ongoing work.{" "}
                      <strong>Privileges</strong> records what access it has. If
                      access details are missing, they have not been written
                      down yet.
                    </p>
                    <p className="my-3.5 max-w-3xl text-sm leading-relaxed text-ink">
                      Linked work shows who is responsible. It does not by
                      itself grant formal Holacracy authority or system access.
                    </p>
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
      </main>
    </>
  );
}
