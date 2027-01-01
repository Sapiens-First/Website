export const version = "v2027-01-01";

export type Edition = "new" | "old";

export const colorRoles = [
  { id: "lead", name: "Lead", job: "The first color people see" },
  { id: "highlight", name: "Helper", job: "Backs up the lead, marks a phrase" },
  { id: "fight", name: "Fight", job: "A real opponent or a real deadline" },
  { id: "accent", name: "Accent", job: "Charts, labels and local groups" },
  { id: "dark", name: "Dark", job: "Power, night and quiet endings" },
  { id: "paper", name: "Paper", job: "The page" },
  { id: "logo", name: "Logo", job: "The flame, and nothing else" },
] as const;

export type ColorRole = (typeof colorRoles)[number]["id"];
export type Colors = Record<ColorRole, string>;

export const flameOrange = "#CD551D";

export const palettes = [
  {
    name: "Highlighter",
    idea: "Loud enough for the back row.",
    colors: {
      lead: "#FAFF1C",
      highlight: "#FF6FE1",
      fight: "#FF1A0C",
      accent: "#2199A3",
      dark: "#000000",
      paper: "#FFF6EA",
      logo: flameOrange,
    },
  },
  {
    name: "Kitchen table",
    idea: "Yellow sets the table. Red brings the heat.",
    colors: {
      lead: "#FFB800",
      highlight: "#FFA3CB",
      fight: "#FF2E4C",
      accent: "#00A38D",
      dark: "#3A0616",
      paper: "#FFF6EA",
      logo: flameOrange,
    },
  },
  {
    name: "Big sky",
    idea: "The same yellow with a blue sky behind it.",
    colors: {
      lead: "#FFB800",
      highlight: "#8CCBFF",
      fight: "#FF2E4C",
      accent: "#0B5A4A",
      dark: "#3A0616",
      paper: "#FFF8E6",
      logo: flameOrange,
    },
  },
  {
    name: "Hot pink",
    idea: "Pink goes first. Good on a phone.",
    colors: {
      lead: "#FFA3CB",
      highlight: "#FFB800",
      fight: "#FF2E4C",
      accent: "#8C0F3A",
      dark: "#3A0616",
      paper: "#FFF4EF",
      logo: flameOrange,
    },
  },
  {
    name: "Common ground",
    idea: "Red and blue make purple, so it belongs to nobody’s party.",
    colors: {
      lead: "#CDB4FF",
      highlight: "#FFB800",
      fight: "#FF2E4C",
      accent: "#6A1B6E",
      dark: "#32103F",
      paper: "#FBF6FF",
      logo: flameOrange,
    },
  },
  {
    name: "Grapefruit",
    idea: "Peach and sea green. The softest one.",
    colors: {
      lead: "#FFB59A",
      highlight: "#FFD34D",
      fight: "#FF5147",
      accent: "#0E6B70",
      dark: "#420D0A",
      paper: "#FFF7F0",
      logo: flameOrange,
    },
  },
  {
    name: "Before",
    idea: "The colors on the website today.",
    colors: {
      lead: "#FF7870",
      highlight: "#FFC928",
      fight: "#000000",
      accent: "#1678EE",
      dark: "#000000",
      paper: "#FFFDF5",
      logo: flameOrange,
    },
  },
] as const satisfies readonly { name: string; idea: string; colors: Colors }[];

export const editions: Record<
  Edition,
  {
    name: string;
    note: string;
    font: string;
    face: string;
    stencil: string;
    weight: number;
    cap: number;
    room: number;
    colors: Colors;
  }
> = {
  new: {
    name: version,
    note: "The suggested version.",
    font: "Londrina Solid",
    face: "--font-londrina-solid",
    stencil: "--font-sapiens-stencil",
    weight: 900,
    cap: 0.72,
    room: 0.9,
    colors: palettes[0].colors,
  },
  old: {
    name: "Before",
    note: "The same examples in the colors and headline font the website uses today.",
    font: "Barlow Condensed",
    face: "--font-barlow-condensed",
    stencil: "--font-barlow-condensed",
    weight: 800,
    cap: 0.7,
    room: 0.76,
    colors: palettes[6].colors,
  },
};

const channels = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

const toHex = (values: readonly number[]) =>
  `#${values
    .map((value) => Math.round(value).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase()}`;

export const mix = (one: string, two: string, share: number) => {
  const other = channels(two);
  return toHex(
    channels(one).map(
      (value, index) => value * share + other[index] * (1 - share),
    ),
  );
};

const luminance = (hex: string) => {
  const [red, green, blue] = channels(hex).map((channel) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

export const contrast = (one: string, two: string) => {
  const [light, dark] = [luminance(one), luminance(two)].toSorted(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
};

export type Hsv = readonly [hue: number, saturation: number, value: number];

export function toHsv(hex: string): Hsv {
  const [red, green, blue] = channels(hex).map((channel) => channel / 255);
  const value = Math.max(red, green, blue);
  const range = value - Math.min(red, green, blue);
  if (!range) return [0, 0, value];
  const sector =
    value === red
      ? ((green - blue) / range + 6) % 6
      : value === green
        ? (blue - red) / range + 2
        : (red - green) / range + 4;
  return [sector * 60, range / value, value];
}

export const fromHsv = ([hue, saturation, value]: Hsv) =>
  toHex(
    [5, 3, 1].map((offset) => {
      const sector = (offset + hue / 60) % 6;
      return (
        255 *
        value *
        (1 - saturation * Math.max(0, Math.min(sector, 4 - sector, 1)))
      );
    }),
  );

const bright = (hue: number, strength: number) => {
  let color = fromHsv([hue, strength, 1]);
  while (contrast(color, "#000000") < 9) color = mix(color, "#FFFFFF", 0.9);
  return color;
};

export function surprise(random: () => number): Colors {
  const hue = random() * 360;
  const turn = (degrees: number) => (hue + degrees + 360) % 360;
  return {
    lead: bright(hue, 0.5 + random() * 0.5),
    highlight: fromHsv([turn(90 + random() * 180), 0.25 + random() * 0.3, 1]),
    fight: fromHsv([(345 + random() * 30) % 360, 0.82, 1]),
    accent: fromHsv([turn(150 + random() * 60), 0.9, 0.35 + random() * 0.3]),
    dark: fromHsv([turn(-30), 0.85, 0.2]),
    paper: fromHsv([hue, 0.05, 1]),
    logo: flameOrange,
  };
}

function darken(color: string, ground: string, target: number) {
  let dark = color;
  for (let step = 0; step < 20 && contrast(dark, ground) < target; step++)
    dark = mix(dark, "#000000", 0.88);
  return dark;
}

export function textOn(fill: string, colors: Colors) {
  const ink = darken(mix(colors.dark, "#000000", 0.62), "#FFFFFF", 15);
  return contrast(fill, ink) >= contrast(fill, "#FFFFFF") ? ink : "#FFFFFF";
}

const blends = (one: string, two: string) =>
  contrast(one, two) < 1.7 &&
  Math.hypot(
    ...channels(one).map((value, index) => value - channels(two)[index]),
  ) < 150;

export type Look = { edition: Edition; colors: Colors };

export function parseLook(search: string): Look {
  const params = new URLSearchParams(search);
  const edition = params.get("v") === "old" ? "old" : "new";
  const picked = (params.get("colors") ?? "").toUpperCase().split("-");
  if (picked.length === colorRoles.length - 1)
    picked.push(flameOrange.slice(1));
  const valid =
    picked.length === colorRoles.length &&
    picked.every((value) => /^[0-9A-F]{6}$/.test(value));
  return {
    edition,
    colors: valid
      ? (Object.fromEntries(
          colorRoles.map(({ id }, index) => [id, `#${picked[index]}`]),
        ) as Colors)
      : editions[edition].colors,
  };
}

export const sameColors = (one: Colors, two: Colors) =>
  colorRoles.every(({ id }) => one[id] === two[id]);

export function lookSearch({ edition, colors }: Look) {
  const params = new URLSearchParams();
  if (edition === "old") params.set("v", "old");
  if (!sameColors(colors, editions[edition].colors))
    params.set(
      "colors",
      colorRoles.map(({ id }) => colors[id].slice(1)).join("-"),
    );
  const search = params.toString();
  return search && `?${search}`;
}

export function lookVars({
  edition,
  colors,
}: Look): Record<`--${string}`, string | number> {
  const { face, stencil, weight } = editions[edition];
  const ink = textOn("#FFFFFF", colors);
  const pale = mix(colors.lead, "#FFFFFF", 0.28);
  const tone = (name: string, fill: string, text = textOn(fill, colors)) => ({
    [`--${name}`]: fill,
    [`--on-${name}`]: text,
    [`--flame-on-${name}`]: blends(fill, colors.logo) ? text : colors.logo,
  });
  const slab = contrast(colors.fight, ink) < 2.5 ? colors.lead : ink;
  return {
    "--ink": ink,
    ...tone("lead", colors.lead),
    ...tone("highlight", colors.highlight),
    ...tone("fight", colors.fight),
    ...tone("accent", colors.accent),
    ...tone("dark", colors.dark),
    ...tone("paper", colors.paper),
    ...tone("pale", pale),
    ...tone("slab", slab, slab === ink ? colors.paper : undefined),
    "--power": luminance(colors.fight) < 0.05 ? colors.lead : colors.fight,
    "--emphasis": darken(
      luminance(colors.fight) < 0.05 ? colors.lead : colors.fight,
      colors.paper,
      4.6,
    ),
    "--face": `var(${face}), sans-serif`,
    "--face-stencil": `var(${stencil}), sans-serif`,
    "--face-weight": weight,
    "--color-background": colors.paper,
    "--color-foreground": ink,
    "--color-border-strong": ink,
    "--color-ring": ink,
  };
}
