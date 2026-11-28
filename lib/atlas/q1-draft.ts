/**
 * DRAFT fixture for the Q1 2027 California build-out.
 * These circles and roles are not in atlas_governance.
 * Every role is Planned: the public Atlas loads Active rows only.
 * No holders, so nothing is recently_assumed.
 * Berkeley is optional and off by default (96 fillable roles when included).
 * City list and neighborhood names are assumptions, not a decision.
 */

export const Q1_ROOT_ID = "G-083";
export const Q1_COMMITTEE_ID = "G-070";
export const Q1_CHAPTERS_ID = "G-073";

const CITIES = [
  "Los Angeles",
  "San Diego",
  "San Jose",
  "San Francisco",
  "Fresno",
  "Sacramento",
  "Long Beach",
  "Oakland",
  "Bakersfield",
  "Anaheim",
  "Stockton",
  "Riverside",
  "Santa Ana",
  "Irvine",
  "Chula Vista",
] as const;

const NEIGHBORHOOD_CITIES = new Set([
  "San Francisco",
  "Los Angeles",
  "Sacramento",
]);

const CITY_MATCH: Record<string, { aliases: string[]; liveId?: string }> = {
  "San Francisco": {
    aliases: ["San Francisco Bay Area Chapter", "San Francisco Chapter"],
    liveId: "G-074",
  },
  Sacramento: {
    aliases: ["Sacramento Chapter"],
    liveId: "G-076",
  },
};

export type Q1Circle = {
  id: string;
  title: string;
  parent_circle_id: string | null;
  region: string;
  purpose: string;
  aliases?: string[];
  /** Live circle id to prefer when the public row exists. */
  liveId?: string;
};

/** Derivation inputs. The adapter stamps fill_state and drops these. */
export type Q1Role = {
  id: string;
  title: string;
  parent_circle_id: string;
  region: string;
  purpose: string;
  accountabilities: string;
  status: "Planned";
  assigned: boolean;
  parent_role_id: string | null;
  entry: boolean;
  recently_assumed: boolean;
};

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function duties(title: string, place: string) {
  return {
    purpose: `${title} for ${place}. Draft wording until Governance confirms it.`,
    accountabilities: [
      `Recruit and support the people doing this work in ${place}.`,
      "Report status to the parent role and ask for help when blocked.",
    ].join("\n"),
  };
}

function role(
  partial: Omit<
    Q1Role,
    "status" | "assigned" | "recently_assumed" | "accountabilities" | "purpose"
  > & { place: string },
): Q1Role {
  const { place, ...rest } = partial;
  return {
    ...rest,
    ...duties(partial.title, place),
    status: "Planned",
    assigned: false,
    recently_assumed: false,
  };
}

export function q1Draft(options?: { berkeley?: boolean }): {
  circles: Q1Circle[];
  roles: Q1Role[];
} {
  const circles: Q1Circle[] = [
    {
      id: Q1_ROOT_ID,
      title: "California No Tech Kings",
      parent_circle_id: null,
      region: "California",
      purpose: "California campaign build-out.",
    },
    {
      id: Q1_COMMITTEE_ID,
      title: "CA State Committee",
      parent_circle_id: Q1_ROOT_ID,
      region: "California",
      purpose: "California strategy and support for chapters.",
    },
    {
      id: Q1_CHAPTERS_ID,
      title: "California Chapters",
      parent_circle_id: Q1_ROOT_ID,
      region: "California",
      purpose: "Chapters across California.",
    },
  ];
  const roles: Q1Role[] = [
    role({
      id: "q1-norcal-support",
      title: "NorCal support",
      parent_circle_id: Q1_COMMITTEE_ID,
      region: "Northern California",
      parent_role_id: null,
      entry: true,
      place: "Northern California",
    }),
    role({
      id: "q1-socal-support",
      title: "SoCal support",
      parent_circle_id: Q1_COMMITTEE_ID,
      region: "Southern California",
      parent_role_id: null,
      entry: true,
      place: "Southern California",
    }),
  ];

  const cities = options?.berkeley ? [...CITIES, "Berkeley" as const] : [...CITIES];
  for (const city of cities) {
    const circleId = `q1-city-${slug(city)}`;
    circles.push({
      id: circleId,
      title: city,
      parent_circle_id: Q1_CHAPTERS_ID,
      region: city,
      purpose: `Chapter circle for ${city}.`,
      aliases: CITY_MATCH[city]?.aliases,
      liveId: CITY_MATCH[city]?.liveId,
    });
    const leadId = `${circleId}-chapter-lead`;
    roles.push(
      role({
        id: leadId,
        title: "Chapter Lead",
        parent_circle_id: circleId,
        region: city,
        parent_role_id: null,
        entry: true,
        place: city,
      }),
    );
    for (const title of ["Community Lead", "Empowerment Lead", "Campaigns Lead"]) {
      roles.push(
        role({
          id: `${circleId}-${slug(title)}`,
          title,
          parent_circle_id: circleId,
          region: city,
          parent_role_id: leadId,
          entry: false,
          place: city,
        }),
      );
    }
    if (!NEIGHBORHOOD_CITIES.has(city)) continue;
    for (let index = 1; index <= 5; index += 1) {
      const neighborhood = `Neighborhood ${index}`;
      const neighborhoodId = `${circleId}-n${index}`;
      const neighborhoodLead = `${neighborhoodId}-lead`;
      circles.push({
        id: neighborhoodId,
        title: neighborhood,
        parent_circle_id: circleId,
        region: city,
        purpose: `Draft ${neighborhood.toLowerCase()} in ${city}. Names are not final.`,
      });
      roles.push(
        role({
          id: neighborhoodLead,
          title: "Neighborhood Lead",
          parent_circle_id: neighborhoodId,
          region: city,
          parent_role_id: leadId,
          entry: false,
          place: `${city} ${neighborhood}`,
        }),
        role({
          id: `${neighborhoodId}-colead`,
          title: "Co-lead",
          parent_circle_id: neighborhoodId,
          region: city,
          parent_role_id: neighborhoodLead,
          entry: false,
          place: `${city} ${neighborhood}`,
        }),
      );
    }
  }

  return { circles, roles };
}
