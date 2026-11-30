import {
  priorityOpenRoles,
  sortOpenRoles,
  toOpenRoleItems,
  type OpenRoleItem,
} from "../atlas/open-roles";
import { readBuildOut } from "../atlas/build-out";
import type { AtlasRow } from "../atlas/model";
import { readEmail, readText } from "../validation";

/** Form value for "Not sure / general help". Stored as a null role id. */
export const GENERAL_HELP = "general";
export const GENERAL_HELP_LABEL = "Not sure / general help";

export const ROLE_HELP_URL = "https://sapiensfirst.org/atlas#open";
export const ROLE_HELP = `You can pick more than one. See open roles and what they involve: ${ROLE_HELP_URL}`;

export const volunteerCopy = {
  title: "Get Involved with No Tech Kings 🫖",
  description:
    "Hey, we're so glad you're here! 👋 No Tech Kings is a campaign of Sapiens First. We're everyday humans coming together to put people, not tech billionaires, in charge of our future. Drop your info below and we'll reach out!",
  name: "What's your name?",
  phone: "What's the best number to reach you?",
  phoneHelp: "We'll only use it to keep you in the loop. No spam.",
  email: "Email (if you'd like)",
  join: "How would you like to join in?",
  joinHelp: "Pick as many as you like!",
  role: "What role are you interested in?",
  else: "Anything else you'd like to share?",
  elseHelp: "Ideas, questions, or just say hi!",
  thanks:
    "Thank you for joining the human revolution! 🎉 We'll be in touch soon.",
} as const;

export const joinOptions = [
  "I want to host a gathering",
  "I want to join a working group",
  "I'd like to join community events",
  "Not sure, just curious to learn more",
  "Other",
] as const;

export type RoleChoice = {
  id: string;
  label: string;
  group: "priority" | "open" | "general";
};

export type VolunteerPayload = {
  name: string;
  phone: string;
  email: string;
  joinIn: string[];
  roles: { id: string | null; label: string }[];
  anythingElse: string;
};

/** Same rows as the Atlas Open roles tab, including Berkeley. */
export function openRoleItems(live: readonly AtlasRow[] = []) {
  return toOpenRoleItems(readBuildOut(live, { berkeley: true }));
}

/** Priority eight, then the rest in Atlas sort order, then general help. */
export function roleInterestChoices(
  items: readonly OpenRoleItem[],
): RoleChoice[] {
  const priority = priorityOpenRoles(items);
  const skip = new Set(priority.map((item) => item.id));
  const rest = sortOpenRoles(items.filter((item) => !skip.has(item.id)));
  return [
    ...priority.map((item) => ({
      id: item.id,
      label: item.title,
      group: "priority" as const,
    })),
    ...rest.map((item) => ({
      id: item.id,
      label: item.title,
      group: "open" as const,
    })),
    { id: GENERAL_HELP, label: GENERAL_HELP_LABEL, group: "general" as const },
  ];
}

export function volunteerApplyPath(roleId: string) {
  return `/no-tech-kings/volunteer?role=${encodeURIComponent(roleId)}`;
}

/** `?role=` may be repeated or comma-separated. Unknown ids are dropped. */
export function selectedRoleIds(
  value: string | string[] | undefined,
  choices: readonly Pick<RoleChoice, "id">[],
) {
  const allowed = new Set(choices.map((choice) => choice.id));
  const parts = (Array.isArray(value) ? value : value ? [value] : []).flatMap(
    (part) => part.split(","),
  );
  const ids: string[] = [];
  for (const part of parts) {
    const id = part.trim();
    if (!id || !allowed.has(id) || ids.includes(id)) continue;
    ids.push(id);
  }
  return ids;
}

const phonePattern = /^[0-9+().\-\s]{7,40}$/;

export function volunteerPayload(
  form: FormData,
  choices: readonly RoleChoice[],
): { ok: true; payload: VolunteerPayload } | { ok: false; message: string } {
  const name = readText(form.get("name"), 120);
  const phone = readText(form.get("phone"), 40);
  const email = readEmail(form.get("email"));
  const anything = readText(form.get("anything"), 2000);
  const otherNote = readText(form.get("joinOther"), 160);
  if (name === null) return { ok: false, message: "Check your name." };
  if (!name) return { ok: false, message: "Enter your name." };
  if (phone === null || !phone || !phonePattern.test(phone)) {
    return { ok: false, message: "Enter a phone number we can reach you on." };
  }
  if (!email) return { ok: false, message: "Enter a valid email address." };
  if (anything === null)
    return { ok: false, message: "That note is too long." };
  if (otherNote === null) {
    return { ok: false, message: "That other answer is too long." };
  }

  const picked = new Set(
    form
      .getAll("join")
      .filter((value): value is string => typeof value === "string"),
  );
  const joinIn = joinOptions
    .filter((option) => picked.has(option))
    .map((option) =>
      option === "Other" && otherNote ? `Other: ${otherNote}` : option,
    );
  if (joinIn.length === 0) {
    return { ok: false, message: "Choose how you'd like to join in." };
  }

  const byId = new Map(choices.map((choice) => [choice.id, choice]));
  const roles = selectedRoleIds(
    form
      .getAll("role")
      .filter((value): value is string => typeof value === "string"),
    choices,
  ).map((id) => ({
    id: id === GENERAL_HELP ? null : id,
    label: byId.get(id)?.label ?? GENERAL_HELP_LABEL,
  }));

  return {
    ok: true,
    payload: {
      name,
      phone,
      email: email.toLowerCase(),
      joinIn,
      roles,
      anythingElse: anything,
    },
  };
}

/**
 * Stays false until Member Systems applies the proposed tables.
 * Preview accepts the form and does not write.
 */
const VOLUNTEER_WRITES: boolean = false;

export function volunteerWritesEnabled() {
  return VOLUNTEER_WRITES;
}

export function acceptVolunteer(
  form: FormData,
  choices: readonly RoleChoice[],
) {
  const parsed = volunteerPayload(form, choices);
  if (!parsed.ok) {
    return {
      ok: false as const,
      message: parsed.message,
      stored: false,
      roleIds: [] as (string | null)[],
      payload: null,
    };
  }
  return {
    ok: true as const,
    message: "",
    stored: volunteerWritesEnabled(),
    roleIds: parsed.payload.roles.map((role) => role.id),
    payload: parsed.payload,
  };
}
