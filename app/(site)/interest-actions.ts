"use server";

import { fetchMutation } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { anonymous } from "@/lib/convex";
import { isInterest } from "@/lib/members/profile";
import { passesBotCheck, readEmail } from "@/lib/validation";

type InterestState = { message: string; saved?: boolean };

const failed = { message: "We couldn’t save your interest. Please try again." };

export async function saveInterest(
  _state: InterestState,
  formData: FormData,
): Promise<InterestState> {
  const interest = formData.get("interest");
  const email = readEmail(formData.get("email"));
  if (!isInterest(interest)) return { message: "Choose a valid interest." };
  if (!email) return { message: "Enter a valid email address." };
  if (!(await passesBotCheck())) return failed;

  try {
    await fetchMutation(
      api.intake.registerInterest,
      { topic: interest, email },
      anonymous,
    );
    return { message: "", saved: true };
  } catch (error) {
    console.error("saveInterest failed", error);
    return failed;
  }
}
