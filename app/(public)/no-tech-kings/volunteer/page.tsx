import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { VolunteerForm } from "@/components/pages/volunteer-form";
import { NtkFooter, NtkHeader } from "@/components/pages/ntk";
import { NtkStage } from "@/components/pages/ntk-parts";
import { links } from "@/lib/no-tech-kings/config";
import {
  currentOpenedToken,
  loadRoleInterestChoices,
} from "@/lib/no-tech-kings/volunteer-server";
import {
  selectedRoleIds,
  volunteerCopy,
  volunteerFormLive,
} from "@/lib/no-tech-kings/volunteer";
import { pageMetadata } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Get involved",
    description: volunteerCopy.description,
    path: links.volunteerPage.href,
  }),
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
    <NtkStage firstLightId="volunteer" sunUpId="volunteer">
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
