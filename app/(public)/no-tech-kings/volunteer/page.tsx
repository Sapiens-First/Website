import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VolunteerForm } from "@/components/no-tech-kings/VolunteerForm";
import { NtkFooter, NtkHeader } from "@/components/no-tech-kings/NtkChrome";
import { NtkStage } from "@/components/no-tech-kings/NtkStage";
import { ntkFontVars } from "@/lib/no-tech-kings/fonts";
import { links } from "@/lib/no-tech-kings/links";
import { currentOpenedToken } from "@/lib/no-tech-kings/volunteer-guard";
import {
  selectedRoleIds,
  volunteerCopy,
  volunteerFormLive,
} from "@/lib/no-tech-kings/volunteer";
import { loadRoleInterestChoices } from "@/lib/no-tech-kings/volunteer-load";
import { pageMetadata } from "@/lib/site";

/** The fill token is minted from the clock on each request. */
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Get involved",
    description: volunteerCopy.description,
    path: "/no-tech-kings/volunteer",
  }),
  robots: { index: false, follow: false },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ role?: string | string[] }>;
}) {
  if (!volunteerFormLive()) redirect(links.getInvolvedForm.href);
  const { role } = await searchParams;
  const choices = await loadRoleInterestChoices();
  return (
    <NtkStage
      className={ntkFontVars}
      firstLightId="volunteer"
      sunUpId="volunteer"
    >
      <NtkHeader
        logoHref="/no-tech-kings"
        nav={[
          { label: "No Tech Kings", href: "/no-tech-kings" },
          { label: "Open roles", href: "/atlas#open" },
        ]}
        cta={{ label: "Get involved", href: "#volunteer" }}
      />
      <main id="volunteer" className="mx-auto w-full max-w-xl px-4 py-10">
        <VolunteerForm
          choices={choices}
          selected={selectedRoleIds(role, choices)}
          opened={currentOpenedToken(process.env.VOLUNTEER_FORM_SECRET)}
        />
      </main>
      <NtkFooter logoHref="/no-tech-kings" />
    </NtkStage>
  );
}
