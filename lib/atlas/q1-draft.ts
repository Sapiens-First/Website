/**
 * DRAFT fixture for the Q1 2027 California build-out.
 * These circles and roles are not in atlas_governance.
 * Roles are Planned, except the San Francisco Bay Area Chapter Lead, which is
 * held. When Berkeley is included, its Chapter Lead is also held and
 * `outgoing`: the holder is stepping down and a replacement is wanted.
 * Neither flag carries a name. The public Atlas still loads Active rows only.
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
  status: "Planned" | "Active";
  assigned: boolean;
  parent_role_id: string | null;
  entry: boolean;
  recently_assumed: boolean;
  /** City for the display title. Null on roles that are not tied to one city. */
  city: string | null;
  /** True when the holder is stepping down. Carries no name. */
  outgoing: boolean;
  /** 1 is highest. Absent means the role is not on the short priority list. */
  priority?: number;
};

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const CHAPTER_ACCOUNTABILITIES = [
  "Organizing chapter meetings and local actions",
  "Welcoming new local activists and connecting them with the Community Director",
  "Keeping chapter roles filled, starting with the roles that open once this role is filled",
  "Reporting chapter activity to California Chapters",
].join("\n");

const COMMUNITY_ACCOUNTABILITIES = [
  "Greeting new local activists and connecting each one to a first action",
  "Keeping chapter channels welcoming and in line with the organization's Discord norms",
  "Working with the Community Director on onboarding",
  "Telling the Chapter Lead who is ready for a role",
].join("\n");

const EMPOWERMENT_ACCOUNTABILITIES = [
  "Bringing trainings to the chapter, working with Trainings",
  "Connecting activists with coaching, working with Coaching",
  "Helping activists move into open roles",
  "Tracking who has been trained and who is ready for more",
].join("\n");

const CAMPAIGNS_ACCOUNTABILITIES = [
  "Turning campaign plans into local actions",
  "Recruiting and coordinating volunteers for each action",
  "Reporting turnout and results to the Chapter Lead and California Chapters",
].join("\n");

const NEIGHBORHOOD_LEAD_ACCOUNTABILITIES = [
  "Running neighborhood meetings and actions",
  "Welcoming neighbors who want to get involved",
  "Keeping the Neighborhood Co-lead role filled",
  "Reporting neighborhood activity to the Chapter Lead",
].join("\n");

const NEIGHBORHOOD_COLEAD_ACCOUNTABILITIES = [
  "Co-running neighborhood meetings and actions",
  "Stepping in when the Neighborhood Lead is away",
  "Following up with new neighbors after their first action",
].join("\n");

const REGION_BY_CITY: Record<string, "NorCal" | "SoCal"> = {
  "Los Angeles": "SoCal",
  "San Diego": "SoCal",
  "San Jose": "NorCal",
  "San Francisco": "NorCal",
  Fresno: "NorCal",
  Sacramento: "NorCal",
  "Long Beach": "SoCal",
  Oakland: "NorCal",
  Bakersfield: "SoCal",
  Anaheim: "SoCal",
  Stockton: "NorCal",
  Riverside: "SoCal",
  "Santa Ana": "SoCal",
  Irvine: "SoCal",
  "Chula Vista": "SoCal",
  Berkeley: "NorCal",
};

function supportCopy(region: "Northern California" | "Southern California") {
  return {
    purpose: `Support chapters across ${region} so each one can grow.`,
    accountabilities: [
      `Helping new chapter leads in ${region} get started`,
      `Checking in regularly with each ${region} chapter`,
      "Sharing good practices between chapters",
      "Flagging chapters that need help to the CA State Committee",
    ].join("\n"),
  };
}

function role(
  partial: Omit<Q1Role, "recently_assumed" | "outgoing" | "priority"> & {
    recently_assumed?: boolean;
    outgoing?: boolean;
    priority?: number;
  },
): Q1Role {
  return { recently_assumed: false, outgoing: false, ...partial };
}

/**
 * Provisional Open roles priority. Edit this block only.
 * 1 is highest. A role that is missing, or not shown in Open roles, is skipped.
 * Open chapter leads in `chapterLeadCities` are numbered from 4, in that order.
 */
export const OPEN_ROLE_PRIORITIES = {
  named: [
    { title: "Chapter Lead", city: "Berkeley", priority: 1 },
    { title: "NorCal Support", city: null, priority: 2 },
    { title: "SoCal Support", city: null, priority: 3 },
  ],
  chapterLeadCities: ["San Francisco", "Oakland", "Los Angeles", "San Diego"],
} as const;

function showsInOpenRoles(role: Q1Role) {
  return role.outgoing || (!role.assigned && role.entry);
}

function applyOpenRolePriorities(roles: Q1Role[]) {
  for (const spec of OPEN_ROLE_PRIORITIES.named) {
    const found = roles.find(
      (item) => item.title === spec.title && item.city === spec.city,
    );
    if (found && showsInOpenRoles(found)) found.priority = spec.priority;
  }
  let next = 4;
  for (const city of OPEN_ROLE_PRIORITIES.chapterLeadCities) {
    const found = roles.find(
      (item) => item.title === "Chapter Lead" && item.city === city,
    );
    if (!found || !showsInOpenRoles(found) || found.priority != null) continue;
    found.priority = next;
    next += 1;
  }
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
      title: "NorCal Support",
      parent_circle_id: Q1_COMMITTEE_ID,
      region: "NorCal",
      parent_role_id: null,
      entry: true,
      status: "Planned",
      assigned: false,
      city: null,
      ...supportCopy("Northern California"),
    }),
    role({
      id: "q1-socal-support",
      title: "SoCal Support",
      parent_circle_id: Q1_COMMITTEE_ID,
      region: "SoCal",
      parent_role_id: null,
      entry: true,
      status: "Planned",
      assigned: false,
      city: null,
      ...supportCopy("Southern California"),
    }),
  ];

  const cities = options?.berkeley ? [...CITIES, "Berkeley" as const] : [...CITIES];
  for (const city of cities) {
    const circleId = `q1-city-${slug(city)}`;
    const region = REGION_BY_CITY[city] ?? "SoCal";
    const steppingDown = city === "Berkeley";
    const heldLead = city === "San Francisco" || steppingDown;
    const chapterTitle =
      city === "San Francisco"
        ? "San Francisco Bay Area Chapter"
        : city === "Sacramento"
          ? "Sacramento Chapter"
          : `${city} Chapter`;
    circles.push({
      id: circleId,
      title: chapterTitle,
      parent_circle_id: Q1_CHAPTERS_ID,
      region,
      purpose: `Organize activists in ${city}.`,
      aliases: CITY_MATCH[city]?.aliases,
      liveId: CITY_MATCH[city]?.liveId,
    });
    const leadId = `${circleId}-chapter-lead`;
    roles.push(
      role({
        id: leadId,
        title: "Chapter Lead",
        parent_circle_id: circleId,
        region,
        parent_role_id: null,
        entry: true,
        status: heldLead ? "Active" : "Planned",
        assigned: heldLead,
        city,
        outgoing: steppingDown,
        purpose: `Lead the ${city} chapter and keep local activists engaged.`,
        accountabilities: CHAPTER_ACCOUNTABILITIES,
      }),
    );
    const childRoles = [
      ["Community Lead", `Welcome new activists in ${city} and help each one find a place in the chapter.`, COMMUNITY_ACCOUNTABILITIES],
      ["Empowerment Lead", `Help activists in ${city} build skills and take on roles.`, EMPOWERMENT_ACCOUNTABILITIES],
      ["Campaigns Lead", `Run the chapter's part in the organization's campaigns in ${city}.`, CAMPAIGNS_ACCOUNTABILITIES],
    ] as const;
    for (const [title, purpose, accountabilities] of childRoles) {
      roles.push(
        role({
          id: `${circleId}-${slug(title)}`,
          title,
          parent_circle_id: circleId,
          region,
          parent_role_id: leadId,
          entry: false,
          status: "Planned",
          assigned: false,
          city,
          purpose,
          accountabilities,
        }),
      );
    }
    if (!NEIGHBORHOOD_CITIES.has(city)) continue;
    for (let index = 1; index <= 5; index += 1) {
      const neighborhoodId = `${circleId}-n${index}`;
      const neighborhoodLead = `${neighborhoodId}-lead`;
      circles.push({
        id: neighborhoodId,
        title: `${city} Neighborhood ${index}`,
        parent_circle_id: circleId,
        region,
        purpose: `Organize activists in one ${city} neighborhood (name to be set).`,
      });
      roles.push(
        role({
          id: neighborhoodLead,
          title: "Neighborhood Lead",
          parent_circle_id: neighborhoodId,
          region,
          parent_role_id: leadId,
          entry: false,
          status: "Planned",
          assigned: false,
          city,
          purpose: `Organize activists in one ${city} neighborhood.`,
          accountabilities: NEIGHBORHOOD_LEAD_ACCOUNTABILITIES,
        }),
        role({
          id: `${neighborhoodId}-colead`,
          title: "Neighborhood Co-lead",
          parent_circle_id: neighborhoodId,
          region,
          parent_role_id: neighborhoodLead,
          entry: false,
          status: "Planned",
          assigned: false,
          city,
          purpose: `Share leadership of one ${city} neighborhood with the Neighborhood Lead.`,
          accountabilities: NEIGHBORHOOD_COLEAD_ACCOUNTABILITIES,
        }),
      );
    }
  }

  applyOpenRolePriorities(roles);
  return { circles, roles };
}
