"use server";

import { fetchMutation } from "convex/nextjs";
import { redirect } from "next/navigation";
import { api } from "@/convex/_generated/api";
import { signedIn } from "@/lib/convex";
import { getPublicAccount, memberReturnPath } from "@/lib/members/access";
import {
  hasAcceptedAgreement,
  isProfileComplete,
  profileFields,
  validateProfile,
  type ProfileField,
  type ProfileFormState,
} from "@/lib/members/profile";

export async function saveProfile(
  _previous: ProfileFormState,
  formData: FormData,
): Promise<ProfileFormState> {
  const next = memberReturnPath(formData.get("next"));
  const input = Object.fromEntries(
    (Object.keys(profileFields) as ProfileField[]).map((field) => {
      const entries = formData.getAll(field);
      return [field, entries.length > 1 ? entries : (entries[0] ?? "")];
    }),
  );
  const state = validateProfile(input);
  const { account, unavailable } = await getPublicAccount();
  if (unavailable)
    return {
      ...state,
      message:
        "Sign-in is temporarily unavailable. Your details haven’t been saved. Please try again.",
    };
  if (!account) redirect(`/join?next=${encodeURIComponent(next)}`);
  if (Object.keys(state.errors).length) return state;
  let saved;
  try {
    saved = await fetchMutation(
      api.profiles.save,
      { values: state.values },
      await signedIn(),
    );
  } catch {
    return {
      ...state,
      message:
        "We couldn’t save your profile. Your details are still here; please try again.",
    };
  }
  if (!isProfileComplete(saved.profile))
    return {
      ...state,
      message:
        "We couldn’t save your profile. Your details are still here; please try again.",
    };
  if (!hasAcceptedAgreement(saved.profile))
    redirect(`/agreement?next=${encodeURIComponent(next)}`);
  redirect(next === "/dashboard" ? "/dashboard?updated=profile" : next);
}
