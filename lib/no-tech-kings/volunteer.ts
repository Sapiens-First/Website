import {
  priorityOpenRoles,
  sortOpenRoles,
  toOpenRoleItems,
  type OpenRoleItem,
} from "../atlas/open-roles";
import { readBuildOut } from "../atlas/build-out";
import type { AtlasRow } from "../atlas/model";
import { isStructuredField, readEmail, readText } from "../validation";
import { links } from "./links";

/** Form value for "Not sure / general help". Stored as a null role id. */
export const GENERAL_HELP = "general";
export const GENERAL_HELP_LABEL = "Not sure / general help";

export const ROLE_HELP_URL = "https://sapiensfirst.org/atlas#open";
export const ROLE_HELP_LEAD = "You can pick more than one. ";
export const ROLE_LINK_TEXT = "See open roles and what they involve";

export const volunteerCopy = {
  title: "Get Involved with No Tech Kings 🫖",
  description:
    "Hey, we're so glad you're here! 👋 No Tech Kings is a campaign of Sapiens First. We're everyday humans coming together to put people, not tech billionaires, in charge of our future. Drop your info below and we'll reach out!",
  name: "What's your name?",
  phone: "What's the best number to reach you?",
  phoneHelp: "We'll only use it to keep you in the loop. No spam.",
  email: "What's your email?",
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
  /** Stored role id. For a collapsed title, the first id in Atlas order. */
  id: string;
  /** Every role id this option stands for. `id` is `ids[0]`. */
  ids: string[];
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

/**
 * Priority eight, then the rest in Atlas sort order, then general help.
 * Identical titles become one option. The stored id is the first role in
 * that order. Neighborhood circles are still "Neighborhood 1" and so on,
 * so there is no neighborhood name to put on the label.
 */
export function roleInterestChoices(
  items: readonly OpenRoleItem[],
): RoleChoice[] {
  const priority = priorityOpenRoles(items);
  const skip = new Set(priority.map((item) => item.id));
  const rest = sortOpenRoles(items.filter((item) => !skip.has(item.id)));
  const byLabel = new Map<string, RoleChoice>();
  const choices: RoleChoice[] = [];
  function add(item: OpenRoleItem, group: "priority" | "open") {
    const existing = byLabel.get(item.title);
    if (existing) {
      existing.ids.push(item.id);
      return;
    }
    const choice: RoleChoice = {
      id: item.id,
      ids: [item.id],
      label: item.title,
      group,
    };
    byLabel.set(item.title, choice);
    choices.push(choice);
  }
  for (const item of priority) add(item, "priority");
  for (const item of rest) add(item, "open");
  choices.push({
    id: GENERAL_HELP,
    ids: [GENERAL_HELP],
    label: GENERAL_HELP_LABEL,
    group: "general",
  });
  return choices;
}

export function volunteerApplyPath(roleId: string) {
  return `${links.volunteerPage.href}?role=${encodeURIComponent(roleId)}`;
}

/**
 * `?role=` may be repeated or comma-separated. Unknown ids are dropped.
 * Any id in a collapsed option selects that option's stored id.
 */
export function selectedRoleIds(
  value: string | string[] | undefined,
  choices: readonly Pick<RoleChoice, "id" | "ids">[],
) {
  const canonical = new Map<string, string>();
  for (const choice of choices) {
    for (const id of choice.ids) canonical.set(id, choice.id);
  }
  const parts = (Array.isArray(value) ? value : value ? [value] : []).flatMap(
    (part) => part.split(","),
  );
  const ids: string[] = [];
  for (const part of parts) {
    const stored = canonical.get(part.trim());
    if (!stored || ids.includes(stored)) continue;
    ids.push(stored);
  }
  return ids;
}

const phonePattern = /^[0-9+().\-\s]{7,40}$/;

/** Bots fill this. People never see it. */
export const HONEYPOT_FIELD = "company";
/** Milliseconds the form must stay open before a real submit. */
export const MIN_FILL_MS = 3000;

export const SAVE_FAILED = "We couldn’t save that. Please try again.";

function plainEntries(form: FormData, name: string): string[] | null {
  const values = form.getAll(name);
  if (values.some((value) => isStructuredField(value))) return null;
  return values.filter((value): value is string => typeof value === "string");
}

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

  const joinValues = plainEntries(form, "join");
  if (joinValues === null) return { ok: false, message: "Check your answers." };
  const picked = new Set(joinValues);
  const joinIn = joinOptions
    .filter((option) => picked.has(option))
    .map((option) =>
      option === "Other" && otherNote ? `Other: ${otherNote}` : option,
    );
  if (joinIn.length === 0) {
    return { ok: false, message: "Choose how you'd like to join in." };
  }

  const byId = new Map(choices.map((choice) => [choice.id, choice]));
  const roleValues = plainEntries(form, "role");
  if (roleValues === null) return { ok: false, message: "Check your answers." };
  const roles = selectedRoleIds(roleValues, choices).map((id) => ({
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
 * Unset means off. Off is the old Google Form everywhere: the volunteer
 * page redirects, the panel embeds the Google Form, and Atlas has no
 * "I'm interested" link. On shows the on-site form in every environment.
 */
export function volunteerFormLive(
  flag: string | undefined = process.env.VOLUNTEER_WRITES,
): boolean {
  return flag === "on";
}

/**
 * Writes require Production and the same flag. Preview can show the form
 * when the flag is on, and it still does not write.
 */
export function volunteerWritesEnabled(
  env: string | undefined = process.env.VERCEL_ENV,
  flag: string | undefined = process.env.VOLUNTEER_WRITES,
): boolean {
  return env === "production" && flag === "on";
}

/** Live `atlas_governance.id`. Fixture slugs are not Atlas ids. */
const atlasRoleIdPattern = /^G-[0-9]+$/;

export function atlasRoleId(id: string): string | null {
  return atlasRoleIdPattern.test(id) ? id : null;
}

export const MAX_STORED_ROLES = 30;

export type StoredRolePicks = {
  /** Live `G-` ids, plus one null when general help was chosen. */
  roleIds: (string | null)[];
  /** Fixture slugs. Not role ids, and not general help. */
  unmatchedRolePicks: string[];
};

/**
 * Split a selection for `submit_volunteer`. A live `G-` id goes to
 * `roleIds`. Blank and `general` become one null. A fixture slug goes to
 * `unmatchedRolePicks` and is not treated as general help. Each list is
 * deduped and capped at 30. A slug longer than 80 characters, or one with
 * a space, is left out.
 */
export function splitRolePicks(
  ids: readonly (string | null | undefined)[],
): StoredRolePicks {
  const roleIds: string[] = [];
  const unmatchedRolePicks: string[] = [];
  let general = false;
  for (const raw of ids) {
    if (raw == null) {
      general = true;
      continue;
    }
    const id = raw.trim();
    if (!id || id.toLowerCase() === GENERAL_HELP) {
      general = true;
      continue;
    }
    if (atlasRoleId(id)) {
      if (!roleIds.includes(id) && roleIds.length < MAX_STORED_ROLES) {
        roleIds.push(id);
      }
      continue;
    }
    if (
      id.length <= 80 &&
      !/\s/.test(id) &&
      !unmatchedRolePicks.includes(id) &&
      unmatchedRolePicks.length < MAX_STORED_ROLES
    ) {
      unmatchedRolePicks.push(id);
    }
  }
  return {
    roleIds: general ? [...roleIds, null] : roleIds,
    unmatchedRolePicks,
  };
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
