import { frameworks, getColorFamily, type Framework } from "@/data/colors";
import { bank, createCustomColor, describeDistance, findMatches, type BankColor } from "@/lib/bank";
import { formatColor, getContrastRatios, parseHex } from "@/lib/color";

// Programs of other people depend on these answers. Adding a field is safe; renaming or removing one needs a v2

const realFrameworks = frameworks.filter(({ id }) => id !== "all");

const describeFramework = ({ id, name, sourceUrl }: Framework) => ({
  id,
  name,
  documentation: sourceUrl,
  colorCount: bank.filter(({ framework }) => framework === id).length,
});

const summarize = ({ id, name, hex, framework, category, shade, zone }: BankColor) => {
  const [theme, hasTheme] = category.split("/");
  return {
    id,
    name,
    hex,
    framework,
    family: getColorFamily(name),
    shade: shade || null,
    theme: hasTheme ? theme.toLowerCase() : null,
    group: zone,
  };
};

/** The closest color of every other framework, nearest first */
const listClosest = (target: BankColor) =>
  findMatches(target)
    .filter(({ color }) => color !== target)
    .sort((a, b) => a.distance - b.distance)
    .map(({ color, distance }) => ({
      ...summarize(color),
      distance: Number(distance.toFixed(4)),
      match: describeDistance(distance),
    }));

/** Rounded down, so a ratio never looks better than it is */
const roundRatio = (ratio: number) => Math.floor(ratio * 100) / 100;

const describeColor = (color: BankColor) => {
  const { white, black } = getContrastRatios(color.hex);
  return {
    ...summarize(color),
    rgb: formatColor(color, "rgb"),
    hsl: formatColor(color, "hsl"),
    oklch: formatColor(color, "oklch"),
    contrast: { white: roundRatio(white), black: roundRatio(black) },
    closest: listClosest(color),
  };
};

/** The answers that never depend on a question: the build writes them as files, so that no server has to run */
export const buildApiFiles = (): [path: string, answer: object][] => [
  ["frameworks.json", { frameworks: realFrameworks.map(describeFramework) }],
  ["colors.json", { colors: bank.map(summarize) }],
  ...realFrameworks.map((framework): [string, object] => [
    `frameworks/${framework.id}.json`,
    {
      ...describeFramework(framework),
      colors: bank.filter((color) => color.framework === framework.id).map(summarize),
    },
  ]),
  ...bank.map((color): [string, object] => [`colors/${color.id}.json`, describeColor(color)]),
];

export const findClosest = (hex: string) => ({ hex, closest: listClosest(createCustomColor(hex)) });

/** Reads the HEX code of a request, with or without "#", in 3 or 6 digits */
export const readHex = (text: string) => parseHex(text.trim().replace(/^#?/, "#"));

const HEADERS = { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*" };

/** Answers `closest?hex=3b82f6` */
export const answerClosest = (address: string) => {
  const hex = readHex(new URL(address).searchParams.get("hex") ?? "");
  if (!hex) {
    const error = "Add a HEX code of 3 or 6 digits to the address, such as ?hex=3b82f6";
    return new Response(JSON.stringify({ error }), { status: 400, headers: HEADERS });
  }
  return new Response(JSON.stringify(findClosest(hex)), {
    headers: { ...HEADERS, "cache-control": "public, max-age=86400" },
  });
};
