import { bank, type BankColor } from "@/lib/bank";
import { getContrastRatio } from "@/lib/color";
import { ROLES } from "@/lib/palette";

/** Hues of the accent and the detail, in degrees from the main color */
const HARMONIES = [
  [180, 30],
  [180, 210],
  [150, 210],
  [120, 240],
  [60, 180],
  [90, 200],
  [40, 80],
];

/** How many of the closest shades one is drawn from, so that the same hue does not always give the same palette */
const CHOICES = 4;

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const getDistance = (a: BankColor, b: BankColor) =>
  Math.hypot(a.lab[0] - b.lab[0], a.lab[1] - b.lab[1], a.lab[2] - b.lab[2]);

/** Yellow turns to mud when it is dark */
const isYellow = (hue: number) => {
  const angle = ((hue % 360) + 360) % 360;
  return angle > 62 && angle < 122;
};

const pickHue = (isDark: boolean) => {
  let hue = between(0, 360);
  // The main color of a light palette is dark enough to stand out
  while (!isDark && isYellow(hue)) hue = between(0, 360);
  return hue;
};

/** Lightness, chroma and hue to look for, in OKLCH */
type Target = [lightness: number, chroma: number, hue: number];

const createTargets = (hue: number, [accent, detail]: number[], isDark: boolean): Target[] => {
  const pale: Target = [between(0.94, 0.985), between(0.005, 0.035), hue + pick([0, accent])];
  const deep: Target = [between(0.2, 0.32), between(0.02, 0.09), hue];
  return [
    isDark ? deep : pale,
    isDark ? pale : deep,
    [isDark ? between(0.62, 0.74) : between(0.48, 0.62), 0.21, hue],
    [between(0.76, 0.88), 0.17, hue + accent],
    [isYellow(hue + detail) ? between(0.8, 0.88) : between(0.6, 0.72), 0.2, hue + detail],
  ];
};

const findShade = (pool: BankColor[], [lightness, chroma, hue]: Target, taken: BankColor[]) => {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  // Kept in order while reading the pool once: sorting every shade each time took up to 50 times longer
  const closest: { color: BankColor; distance: number }[] = [];
  let limit = Infinity;
  for (const color of pool) {
    const { lab } = color;
    // Most shades stop at the first test, which keeps the first request to the API fast
    const lightnessGap = lab[0] - lightness;
    if (lightnessGap * lightnessGap >= limit) continue;
    const distance = lightnessGap * lightnessGap + (lab[1] - a) ** 2 + (lab[2] - b) ** 2;
    if (distance >= limit || taken.includes(color)) continue;
    const position = closest.findIndex((other) => distance < other.distance);
    closest.splice(position < 0 ? closest.length : position, 0, { color, distance });
    if (closest.length > CHOICES) closest.pop();
    if (closest.length === CHOICES) limit = closest[CHOICES - 1].distance;
  }
  return pick(closest).color;
};

/** From 0 to 1: readable text, a main color that stands out, and three vivid colors that differ */
const rate = ([background, text, main, accent, detail]: BankColor[]) =>
  Math.min(
    1,
    getContrastRatio(background.hex, text.hex) / 7,
    getContrastRatio(background.hex, main.hex) / 3,
    getDistance(main, accent) / 0.2,
    getDistance(accent, detail) / 0.14,
    getDistance(main, detail) / 0.14,
    getDistance(background, accent) / 0.14
  );

/**
 * Draws a palette of official shades, one per role. The locked colors keep their role,
 * and the others are chosen to go with them. More attempts give a better palette, and take longer.
 */
export const generatePalette = (
  colors: (BankColor | undefined)[],
  lockedIds: string[],
  framework: string,
  attempts = 60
) => {
  const pool = framework === "all" ? bank : bank.filter((color) => color.framework === framework);
  const locked = colors.map((color) => (lockedIds.includes(color?.id) ? color : undefined));
  const kept = locked.filter(Boolean);
  const [background, text, main, accent, detail] = locked;

  const attempt = () => {
    const isDark = background ? background.lab[0] < 0.6 : text ? text.lab[0] > 0.6 : Math.random() < 0.3;
    const harmony = pick(HARMONIES);
    const hue =
      main?.hue ??
      (accent ? accent.hue - harmony[0] : undefined) ??
      (detail ? detail.hue - harmony[1] : undefined) ??
      background?.hue ??
      pickHue(isDark);
    const palette: BankColor[] = [];
    createTargets(hue, harmony, isDark).forEach((target, role) => {
      palette.push(locked[role] ?? findShade(pool, target, [...kept, ...palette]));
    });
    return palette;
  };

  let best: BankColor[] = [];
  let bestScore = -1;
  for (let i = 0; i < attempts && bestScore < 1; i++) {
    const palette = attempt();
    const score = rate(palette);
    if (score > bestScore) [best, bestScore] = [palette, score];
  }
  // Locked colors that have no role stay after the others
  return [...best, ...locked.slice(ROLES.length).filter(Boolean)];
};
