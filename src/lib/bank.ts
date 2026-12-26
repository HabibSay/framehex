import {
  colors,
  CUSTOM_FRAMEWORK,
  frameworks,
  getColorFamily,
  getColorId,
  getFrameworkName,
  type ColorData,
} from "@/data/colors";
import { hexToOklab, type Triplet } from "@/lib/color";

/** The ten everyday names that split the wall, in the order they appear on it */
export const ZONES = [
  "Red",
  "Orange",
  "Yellow",
  "Green",
  "Teal",
  "Blue",
  "Purple",
  "Pink",
  "Brown",
  "Gray",
] as const;

export type Zone = (typeof ZONES)[number];

export interface BankColor extends ColorData {
  id: string;
  /** "500", "A100", or "" for colors without shades such as "Black" */
  shade: string;
  zone: Zone;
  /** In degrees. Near-greys take the hue of their family, their own is only noise */
  hue: number;
  lab: Triplet;
  /** Missing on a color typed by the visitor */
  family?: Family;
}

export interface Family {
  id: string;
  /** "Blue", or "Blue, dark" when a framework has one palette per theme */
  name: string;
  framework: string;
  colors: BankColor[];
}

const getChroma = ([, a, b]: Triplet) => Math.hypot(a, b);
const getHue = ([, a, b]: Triplet) => ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
const getDistance = (a: Triplet, b: Triplet) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const HUE_LIMITS: [number, Zone][] = [
  [12, "Pink"],
  [36, "Red"],
  [82, "Orange"],
  [112, "Yellow"],
  [165, "Green"],
  [225, "Teal"],
  [280, "Blue"],
  [321, "Purple"],
  [361, "Pink"],
];

/** The name a family gives itself wins ("Deep Orange"), then the hue of its most vivid shade */
export const getZone = (familyName: string, vivid: Triplet): Zone => {
  const words = familyName.replace("Grey", "Gray").split(" ");
  // From the end, so that "Blue Gray" is a gray and "Geek Blue" a blue
  const named = words.reverse().find((word) => (ZONES as readonly string[]).includes(word));
  if (named) return named as Zone;
  const chroma = getChroma(vivid);
  // Ant Design has a vivid "Gold", Radix a brownish one
  if (["Bronze", "Cinnamon"].includes(familyName) || (familyName === "Gold" && chroma < 0.1)) return "Brown";
  if (chroma < 0.05) return "Gray";
  return HUE_LIMITS.find(([end]) => getHue(vivid) < end)[1];
};

const buildFamilies = () => {
  const groups = new Map<string, ColorData[]>();
  for (const color of colors) {
    const theme = color.category.includes("/") ? color.category.split("/")[0] : "";
    const id = [color.framework, theme, getColorFamily(color.name)].filter(Boolean).join("-").toLowerCase();
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(color);
  }
  return [...groups].map(([id, members]): Family => {
    const name = getColorFamily(members[0].name);
    const labs = members.map(({ hex }) => hexToOklab(hex));
    const vivid = labs.reduce((best, lab) => (getChroma(lab) > getChroma(best) ? lab : best));
    const zone = getZone(name, vivid);
    const [theme, hasTheme] = members[0].category.split("/");
    const family: Family = {
      id,
      name: hasTheme ? `${name}, ${theme.toLowerCase()}` : name,
      framework: members[0].framework,
      colors: [],
    };
    family.colors = members.map((color, i) => ({
      ...color,
      id: getColorId(color),
      shade: color.name.slice(name.length).trim(),
      zone,
      hue: getHue(getChroma(labs[i]) < 0.04 ? vivid : labs[i]),
      lab: labs[i],
      family,
    }));
    return family;
  });
};

const frameworkOrder = frameworks.map(({ id }) => id);

/** Every family of the bank, framework by framework in the order of the menu */
export const families = buildFamilies().sort(
  (a, b) => frameworkOrder.indexOf(a.framework) - frameworkOrder.indexOf(b.framework)
);

export const bank = families.flatMap((family) => family.colors);

const bankById = new Map(bank.map((color) => [color.id, color]));

export const createCustomColor = (hex: string): BankColor => {
  const lab = hexToOklab(hex);
  const color = { name: hex, hex, category: "custom", framework: CUSTOM_FRAMEWORK };
  return { ...color, id: getColorId(color), shade: "", zone: getZone("", lab), hue: getHue(lab), lab };
};

/** Finds a color of the bank, or rebuilds one typed by the visitor ("custom-3b82f6") */
export const findColor = (id: string | null): BankColor | undefined => {
  const [, custom] = id?.match(/^custom-([0-9a-f]{6})$/) ?? [];
  return custom ? createCustomColor(`#${custom}`) : bankById.get(id);
};

/** "Tailwind CSS", or "React Spectrum, dark theme" */
export const describeSource = ({ framework, category }: BankColor) => {
  const [theme, hasTheme] = category.split("/");
  return getFrameworkName(framework) + (hasTheme ? `, ${theme.toLowerCase()} theme` : "");
};

export interface WallZone {
  zone: Zone;
  count: number;
  /** From left to right by hue; each one goes from light to dark */
  columns: BankColor[][];
}

/** Lays colors out so that their tiles are about square on a wall of this size, in pixels */
export const buildWall = (list: BankColor[], width: number, height: number, minZoneWidth: number): WallZone[] =>
  ZONES.flatMap((zone) => {
    // Pink sits on both sides of 0°
    const position = ({ hue }: BankColor) => (zone === "Pink" ? (hue + 60) % 360 : hue);
    const members = list.filter((color) => color.zone === zone).sort((a, b) => position(a) - position(b));
    const count = members.length;
    if (count === 0) return [];
    const zoneWidth = Math.max(minZoneWidth, (width * count) / list.length);
    const columnCount = Math.min(count, Math.max(1, Math.round(Math.sqrt((count * zoneWidth) / height))));
    const columns = Array.from({ length: columnCount }, (_, i) =>
      members
        .slice(Math.round((i * count) / columnCount), Math.round(((i + 1) * count) / columnCount))
        .sort((a, b) => b.lab[0] - a.lab[0])
    );
    return [{ zone, count, columns }];
  });

export interface Match {
  color: BankColor;
  distance: number;
}

/** The closest color of every framework, compared in OKLab so it matches what the eye sees */
export const findMatches = (target: BankColor): Match[] =>
  frameworks
    .filter(({ id }) => id !== "all")
    .map(({ id }) => {
      if (id === target.framework) return { color: target, distance: 0 };
      return bank
        .filter(({ framework }) => framework === id)
        .map((color) => ({ color, distance: getDistance(color.lab, target.lab) }))
        .reduce((best, match) => (match.distance < best.distance ? match : best));
    });

export const describeDistance = (distance: number) => {
  if (distance < 0.002) return "Same color";
  if (distance < 0.02) return "Very close";
  if (distance < 0.05) return "Close";
  return "Visibly different";
};
