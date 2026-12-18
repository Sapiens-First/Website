"use server";

import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { anonymous } from "@/lib/convex";
import { campaigns, type CampaignId } from "@/lib/campaigns";
import { passesBotCheck, readEmail, readText } from "@/lib/validation";

const failed = {
  message: "We couldn’t record your support. Please try again.",
};

type SignatureState = { message: string; signed?: boolean };

export async function saveCampaignSignature(
  _state: SignatureState,
  formData: FormData,
): Promise<SignatureState> {
  const campaign = formData.get("campaignId");
  if (
    typeof campaign !== "string" ||
    !Object.hasOwn(campaigns, campaign) ||
    formData.get("agreed") !== "on"
  )
    return { message: "Confirm your support to continue." };
  const email = readEmail(formData.get("email"));
  if (!email) return { message: "Enter a valid email address." };
  const name = readText(formData.get("name"), 120);
  const zip = readText(formData.get("zip"), 20);
  const phone = readText(formData.get("phone"), 30);
  if (name === null || zip === null || phone === null)
    return { message: "Check the length of your optional contact details." };
  if (!(await passesBotCheck())) return failed;

  try {
    await fetchMutation(
      api.intake.signCampaign,
      {
        campaign: campaign as CampaignId,
        email,
        name,
        zip,
        phone,
        agreed: true,
        updates: formData.get("updates") === "on",
      },
      anonymous,
    );
    return { message: "", signed: true };
  } catch (error) {
    console.error("saveCampaignSignature failed", error);
    return failed;
  }
}
