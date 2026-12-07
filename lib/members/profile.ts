export const profileFields = {
  full_name: { label: "Full name", limit: 200, autoComplete: "name" },
  country_code: { label: "Country", limit: 2, autoComplete: "country" },
  postal_code: { label: "Postal code", limit: 32, autoComplete: "postal-code" },
  phone: { label: "Phone number", limit: 32, autoComplete: "tel" },
  city: {
    label: "City or town",
    limit: 120,
    autoComplete: "address-level2",
  },
  region: {
    label: "State, province or region",
    limit: 120,
    autoComplete: "address-level1",
  },
  address: {
    label: "Address",
    limit: 500,
    autoComplete: "street-address",
  },
} as const;

export type ProfileField = keyof typeof profileFields;

export const profileColumns =
  "full_name,country_code,postal_code,phone,city,region,address,agreement_version";

export type ProfileValues = Record<ProfileField, string>;

type ProfileInput = Partial<Record<ProfileField, unknown>>;

export type ProfileFormState = {
  values: ProfileValues;
  errors: Partial<Record<ProfileField, string>>;
  message: string;
};

export const requiredProfileFields: readonly ProfileField[] = [
  "full_name",
  "country_code",
  "postal_code",
  "phone",
];

const countryCodes =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
    " ",
  );

const countrySet = new Set(countryCodes);

export function getProfileCountries() {
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  return countryCodes
    .map((code) => ({ code, name: names.of(code) ?? code }))
    .sort((a, b) => a.name.localeCompare(b.name, "en"));
}

export function validateProfile(input: ProfileInput): ProfileFormState {
  const values = {} as ProfileValues;
  const errors: ProfileFormState["errors"] = {};
  for (const field of Object.keys(profileFields) as ProfileField[]) {
    const value = input[field];
    const text = typeof value === "string" ? value.trim() : "";
    values[field] = field === "country_code" ? text.toUpperCase() : text;
    if (value != null && typeof value !== "string") {
      errors[field] = "Please fill this in.";
    } else if (requiredProfileFields.includes(field) && !text) {
      errors[field] = `${profileFields[field].label} is required.`;
    } else if (Array.from(text).length > profileFields[field].limit) {
      errors[field] = `Use ${profileFields[field].limit} characters or fewer.`;
    } else if (/[\u0000-\u001f\u007f]/.test(text)) {
      errors[field] = "Use a single line of text.";
    }
  }
  if (values.country_code && !countrySet.has(values.country_code)) {
    errors.country_code = "Choose a country from the list.";
  }
  if (
    values.phone &&
    (!/^[+()0-9 .-]+$/.test(values.phone) || !/[0-9]/.test(values.phone))
  ) {
    errors.phone = "Use numbers only, plus +, spaces or dashes if you like.";
  }
  return {
    values,
    errors,
    message: Object.keys(errors).length ? "Check the highlighted fields." : "",
  };
}

export function isProfileComplete(profile: ProfileInput) {
  return Object.keys(validateProfile(profile).errors).length === 0;
}

export function initialProfileValues(
  profile: ProfileInput,
  suggestedName: unknown = "",
): ProfileValues {
  const values = validateProfile(profile).values;
  if (
    profile.full_name == null &&
    typeof suggestedName === "string" &&
    Array.from(suggestedName.trim()).length <= 200
  ) {
    values.full_name = suggestedName.trim();
  }
  return values;
}

export function profileUpdate(values: ProfileValues) {
  return Object.fromEntries(
    (Object.keys(profileFields) as ProfileField[]).map((field) => [
      field,
      values[field] || null,
    ]),
  ) as Record<ProfileField, string | null>;
}

export type Interest = "start-a-circle" | "fellowship" | "membership";

export function isInterest(value: unknown): value is Interest {
  return (
    value === "start-a-circle" ||
    value === "fellowship" ||
    value === "membership"
  );
}

export const AGREEMENT_VERSION = "2026-11-22";

export const VALUES_URL = "https://docs.sapiensfirst.org/dna/culture";

export const RED_LINES_URL =
  "https://docs.sapiensfirst.org/appendices/reference/values-standards";

export const REPORT_EMAIL = "ops@sapiensfirst.org";

export const commitments = [
  {
    title: "Act peacefully.",
    body: "I won’t harm or threaten people or property.",
  },
  {
    title: "Treat people with respect.",
    body: "I’ll be kind, listen and communicate without violence. I won’t bully, harass, intimidate, humiliate or discriminate against anyone.",
  },
  {
    title: "Disagree openly and in good faith.",
    body: "I’ll welcome feedback and consider other views.",
  },
  {
    title: "Look after myself and others.",
    body: "This is a marathon, not a sprint. I won’t knowingly put other participants or the public at serious risk.",
  },
  {
    title: "Represent Sapiens First honestly.",
    body: "I won’t misrepresent our demands, values, activities or relationships, or speak for the organization without approval.",
  },
  {
    title: "Respect privacy.",
    body: "I’ll keep other members’ personal information confidential.",
  },
] as const;

export function hasAcceptedAgreement(profile: {
  agreement_version?: string | null;
}) {
  return profile.agreement_version === AGREEMENT_VERSION;
}
