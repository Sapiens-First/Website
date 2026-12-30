"use server";

import { fetchMutation } from "convex/nextjs";
import { revalidatePath } from "next/cache";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";
import { progressPath } from "@/lib/action/progress";
import { passesBotCheck } from "@/lib/validation";

export type GoalState = { message: string; saved?: boolean };

const failed = "Something went wrong. Please try again.";

function readGoal(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 1_000_000 ? n : null;
}

export async function saveProgressGoal(
  _state: GoalState,
  formData: FormData,
): Promise<GoalState> {
  const startGoal = readGoal(formData.get("startGoal"));
  const step = readGoal(formData.get("step"));
  if (startGoal === null || step === null)
    return { message: "Enter whole numbers of 1 or more." };
  if (!(await passesBotCheck())) return { message: failed };
  try {
    await fetchMutation(
      api.progress.setGoal,
      { startGoal, step },
      await signedIn(),
    );
    revalidatePath(progressPath);
    return { message: "Goal saved.", saved: true };
  } catch (error) {
    console.error("saveProgressGoal failed", error);
    return { message: failed };
  }
}

export async function saveProgressPublic(
  _state: GoalState,
  formData: FormData,
): Promise<GoalState> {
  const value = formData.get("public");
  if (value !== "true" && value !== "false")
    return { message: "Choose whether the aggregates are public." };
  if (!(await passesBotCheck())) return { message: failed };
  try {
    await fetchMutation(
      api.progress.setPublic,
      { public: value === "true" },
      await signedIn(),
    );
    revalidatePath(progressPath);
    return {
      message:
        value === "true"
          ? "Aggregate reads are public."
          : "Aggregate reads are admin-only.",
      saved: true,
    };
  } catch (error) {
    console.error("saveProgressPublic failed", error);
    return { message: failed };
  }
}
