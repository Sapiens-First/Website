export type Chamber = "assembly" | "senate";

export type Member = {
  district: number;
  phone: string;
  name: string;
  party: string;
  new: boolean;
  url?: string;
  note?: string;
};

export type DistrictOption = {
  district: number;
  share: number;
  member: Member;
};

export type ZipLookup = {
  zip: string;
  homeState: string;
  inCalifornia: boolean;
  assembly: DistrictOption[];
  senate: DistrictOption[];
};

export type Leader = {
  key: string;
  chamber: Chamber;
  district: number;
  name: string;
  official: string;
  title: string;
  role: string;
  phone: string;
};

export type StepKey = "becerra" | Chamber | `lead-${string}`;

export const governorElect = {
  name: "Xavier Becerra",
  title: "Governor-elect",
  email: "info@xavierbecerra2026.com",
  subject:
    "As soon as you take office, please call a special session on AI safety",
} as const;

export const leaders: readonly Leader[] = [
  {
    key: "pro-tem",
    chamber: "senate",
    district: 21,
    name: "Monique Limón",
    official: "Pro Tem Monique Limón",
    title: "the Pro Tem",
    role: "Senate President pro Tempore",
    phone: "(916) 651-4021",
  },
  {
    key: "speaker",
    chamber: "assembly",
    district: 29,
    name: "Robert Rivas",
    official: "Speaker Robert Rivas",
    title: "the Speaker",
    role: "Speaker of the Assembly",
    phone: "(916) 319-2029",
  },
];

export const swearingIn = new Date("2026-12-07T00:00:00-08:00");

export const links = {
  report:
    "https://www.govops.ca.gov/wp-content/uploads/sites/11/2026/11/FINAL_-AI-Safety-in-2026-and-Beyond-v2.pdf",
  announcement:
    "https://www.gov.ca.gov/2026/11/18/governor-newsoms-nation-leading-ai-safety-framework-is-getting-even-stronger-as-california-releases-next-steps-on-mandatory-safety-standards-and-oversight/",
  findYourRep: "https://findyourrep.legislature.ca.gov/",
} as const;

export const callScripts = {
  legislator: `Hi, my name is {name}, and I'm a constituent in ZIP code {zip}. I'm calling about AI safety, and I have two requests for {official}.

First, please urge Governor-elect Becerra, as soon as he enters office, to call a special session dedicated to AI safety.

Second, please pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.

AI is moving incredibly fast. I'm asking {title} to treat this with extreme urgency. Thank you.`,
  leader: `Hi, my name is {name}, and I'm a constituent in ZIP code {zip}. I'm calling about AI safety, and I have two requests for {official}.

First, as {role}, please urge Governor-elect Becerra, as soon as he enters office, to call a special session of {house} dedicated to AI safety.

Second, please pass AB 1, SB 27, SB 11, and SB 13, and freeze frontier AI development.

AI is moving incredibly fast. I'm asking {title} to treat this with extreme urgency. Thank you.`,
} as const;

export const isZip = (value: string) => /^\d{5}$/.test(value);

const zip3States: readonly [number, number, string][] = [
  [5, 5, "New York"],
  [6, 7, "Puerto Rico"],
  [8, 8, "the U.S. Virgin Islands"],
  [9, 9, "Puerto Rico"],
  [10, 27, "Massachusetts"],
  [28, 29, "Rhode Island"],
  [30, 38, "New Hampshire"],
  [39, 49, "Maine"],
  [50, 54, "Vermont"],
  [55, 55, "Massachusetts"],
  [56, 59, "Vermont"],
  [60, 69, "Connecticut"],
  [70, 89, "New Jersey"],
  [100, 149, "New York"],
  [150, 196, "Pennsylvania"],
  [197, 199, "Delaware"],
  [200, 200, "Washington, D.C."],
  [201, 201, "Virginia"],
  [202, 205, "Washington, D.C."],
  [206, 219, "Maryland"],
  [220, 246, "Virginia"],
  [247, 268, "West Virginia"],
  [270, 289, "North Carolina"],
  [290, 299, "South Carolina"],
  [300, 319, "Georgia"],
  [320, 339, "Florida"],
  [341, 349, "Florida"],
  [350, 369, "Alabama"],
  [370, 385, "Tennessee"],
  [386, 397, "Mississippi"],
  [398, 399, "Georgia"],
  [400, 427, "Kentucky"],
  [430, 459, "Ohio"],
  [460, 479, "Indiana"],
  [480, 499, "Michigan"],
  [500, 528, "Iowa"],
  [530, 549, "Wisconsin"],
  [550, 567, "Minnesota"],
  [569, 569, "Washington, D.C."],
  [570, 577, "South Dakota"],
  [580, 588, "North Dakota"],
  [590, 599, "Montana"],
  [600, 629, "Illinois"],
  [630, 658, "Missouri"],
  [660, 679, "Kansas"],
  [680, 693, "Nebraska"],
  [700, 714, "Louisiana"],
  [716, 729, "Arkansas"],
  [730, 732, "Oklahoma"],
  [733, 733, "Texas"],
  [734, 749, "Oklahoma"],
  [750, 799, "Texas"],
  [800, 816, "Colorado"],
  [820, 831, "Wyoming"],
  [832, 838, "Idaho"],
  [840, 847, "Utah"],
  [850, 865, "Arizona"],
  [870, 884, "New Mexico"],
  [885, 885, "Texas"],
  [889, 898, "Nevada"],
  [900, 961, "California"],
  [967, 968, "Hawaii"],
  [970, 979, "Oregon"],
  [980, 994, "Washington"],
  [995, 999, "Alaska"],
];

export function stateForZip(zip: string) {
  const prefix = Number(zip.slice(0, 3));
  return (
    zip3States.find(([low, high]) => prefix >= low && prefix <= high)?.[2] ?? ""
  );
}

export const leaderKey = (leader: Leader): StepKey => `lead-${leader.key}`;

export const leaderFor = (key: string) =>
  leaders.find((leader) => leaderKey(leader) === key);

export function chosenDistrict(
  lookup: ZipLookup,
  chamber: Chamber,
  pick: number | null,
) {
  const options = lookup[chamber];
  return options.find((option) => option.district === pick) ?? options[0];
}

export function buildSteps(
  lookup: ZipLookup,
  own: Record<Chamber, number | null>,
): StepKey[] {
  if (!lookup.inCalifornia) return ["becerra"];
  return [
    "becerra",
    "assembly",
    "senate",
    ...leaders
      .filter((leader) => own[leader.chamber] !== leader.district)
      .map(leaderKey),
  ];
}

export function memberTitle(chamber: Chamber, member: Member, now: Date) {
  const base = chamber === "assembly" ? "Assemblymember" : "Senator";
  return member.new && now < swearingIn ? `${base}-elect` : base;
}

export function fillScript(template: string, values: Record<string, string>) {
  return template.replace(
    /\{(\w+)\}/g,
    (match, key: string) => values[key] ?? match,
  );
}

export const telHref = (phone: string) => `tel:+1${phone.replace(/\D/g, "")}`;

export function mailLinks(subject: string, body: string) {
  const query = (values: Record<string, string>) =>
    Object.entries(values)
      .filter(([, value]) => value)
      .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
      .join("&");
  const su = subject.trim();
  const text = body.trim();
  const mailQuery = query({ subject: su, body: text });
  return {
    app: `mailto:${governorElect.email}${mailQuery ? `?${mailQuery}` : ""}`,
    gmail: `https://mail.google.com/mail/?view=cm&fs=1&${query({ to: governorElect.email, su, body: text })}`,
  };
}
