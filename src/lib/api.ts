import { CUSTOM_FRAMEWORK, frameworks, getColorFamily, type Framework } from "@/data/colors";
import { bank, createCustomColor, describeDistance, findColor, findMatches, type BankColor } from "@/lib/bank";
import { formatColor, getContrastRatios, parseHex } from "@/lib/color";
import { EXPORT_FORMATS, exportPalette } from "@/lib/export";
import { generatePalette } from "@/lib/generate";
import { listPairs, READABLE, ROLES } from "@/lib/palette";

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
    family: framework === CUSTOM_FRAMEWORK ? null : getColorFamily(name),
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

/** Its colors are in the order of their roles. `site` is the address of FrameHex, for the link */
export const describePalette = (colors: BankColor[], site: string) => ({
  colors: colors.map((color, i) => ({ ...summarize(color), role: ROLES[i]?.toLowerCase() ?? null })),
  pairs: listPairs(colors).map(({ background, text, ratio, fix }) => ({
    colors: [background.id, text.id],
    contrast: roundRatio(ratio),
    readable: ratio >= READABLE,
    fix: fix ? { replace: fix.from.id, with: summarize(fix.to) } : null,
  })),
  link: `${site}/?view=palette&colors=${colors.map(({ id }) => id).join(",")}`,
});

/** Reads the HEX code of a request, with or without "#", in 3 or 6 digits */
export const readHex = (text: string) => parseHex(text.trim().replace(/^#?/, "#"));

const DAY = "public, max-age=86400";

const respond = (body: string, type: string, headers: Record<string, string>, status = 200) =>
  new Response(body, {
    status,
    headers: { "content-type": `${type}; charset=utf-8`, "access-control-allow-origin": "*", ...headers },
  });

const respondJson = (answer: object, cache: string) =>
  respond(JSON.stringify(answer), "application/json", { "cache-control": cache });

const refuse = (error: string) => respond(JSON.stringify({ error }), "application/json", {}, 400);

/** Answers `closest?hex=3b82f6` */
export const answerClosest = (address: string) => {
  const hex = readHex(new URL(address).searchParams.get("hex") ?? "");
  return hex
    ? respondJson(findClosest(hex), DAY)
    : refuse("Add a HEX code of 3 or 6 digits to the address, such as ?hex=3b82f6");
};

const MAX_COLORS = 10;
/** A third of what the site does: more takes too long for Cloudflare, and hardly improves the palettes */
const ATTEMPTS = 20;

/** Answers `palette`, alone or with `framework`, `hex`, `colors` and `format` */
export const answerPalette = (address: string) => {
  const { origin, searchParams } = new URL(address);
  const [framework, hex, list, format] = ["framework", "hex", "colors", "format"].map(
    (name) => searchParams.get(name)?.trim() ?? ""
  );

  const formats = EXPORT_FORMATS.map(({ id }) => id);
  const chosenFormat = formats.find((id) => id === (format || "json"));
  if (!chosenFormat) return refuse(`Unknown format. Use one of these: ${formats.join(", ")}`);

  let colors: BankColor[];
  if (list) {
    if (hex || framework) return refuse("Use colors alone, without hex and framework");
    const names = [...new Set(list.split(",").map((name) => name.trim().toLowerCase()))].filter(Boolean);
    if (names.length < 2 || names.length > MAX_COLORS) {
      return refuse(`Give 2 to ${MAX_COLORS} different colors, with a comma between them`);
    }
    colors = names.map((name) => findColor(name) ?? (readHex(name) ? createCustomColor(readHex(name)) : undefined));
    const unknown = names[colors.indexOf(undefined)];
    if (unknown) {
      return refuse(`Unknown color: ${unknown}. Use an id such as tailwind-blue-500, or a HEX code such as 3b82f6`);
    }
  } else {
    if (framework && !realFrameworks.some(({ id }) => id === framework)) {
      return refuse("Unknown framework. Use one of the ids in frameworks.json, such as tailwind");
    }
    if (hex && !readHex(hex)) return refuse("Give a HEX code of 3 or 6 digits, such as ?hex=3b82f6");
    const main = hex ? createCustomColor(readHex(hex)) : undefined;
    colors = generatePalette([undefined, undefined, main], main ? [main.id] : [], framework || "all", ATTEMPTS);
  }

  // A generated palette is new each time
  const cache = list ? DAY : "no-store";
  if (chosenFormat === "json") return respondJson(describePalette(colors, origin), cache);
  const isCss = chosenFormat === "css" || chosenFormat === "tailwind";
  return respond(exportPalette(colors, chosenFormat), isCss ? "text/css" : "text/plain", { "cache-control": cache });
};
