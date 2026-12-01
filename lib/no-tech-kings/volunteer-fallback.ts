import { links } from "./links";
import { SAVE_FAILED } from "./volunteer";

export const volunteerFallbackLink = {
  href: links.getInvolvedForm.href,
  label: "Use the Google Form",
};

export function volunteerFailureState() {
  const roleIds: (string | null)[] = [];
  return {
    message: SAVE_FAILED,
    saved: false,
    stored: false,
    roleIds,
    fallback: true,
  };
}

export async function catchVolunteerSubmit<T>(
  submit: () => Promise<T>,
): Promise<T | ReturnType<typeof volunteerFailureState>> {
  try {
    return await submit();
  } catch {
    return volunteerFailureState();
  }
}
