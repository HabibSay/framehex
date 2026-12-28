import type { BankColor } from "@/lib/bank";
import { getContrastColor, getContrastRatio, mixColors } from "@/lib/color";

/** What the colors of a palette do in the examples, in their order. The others only go into the code */
export const ROLES = ["Background", "Text", "Main", "Accent", "Detail"] as const;

/** Text needs this contrast to pass WCAG AA */
export const READABLE = 4.5;
/** Shapes and large text need this one */
const VISIBLE = 3;

const getChroma = ({ lab: [, a, b] }: BankColor) => Math.hypot(a, b);

/** Gives colors in no particular order the roles that suit them: a calm background, readable text, a vivid main color */
export const arrange = (colors: BankColor[]) => {
  let best = colors;
  let bestScore = -Infinity;
  for (const background of colors) {
    for (const text of colors) {
      if (text === background) continue;
      for (const main of colors.length > 2 ? colors : [text]) {
        if (main === background || (main === text && colors.length > 2)) continue;
        const score =
          3 * Math.min(1, getContrastRatio(background.hex, text.hex) / 7) +
          2 * Math.min(1, getContrastRatio(background.hex, main.hex) / VISIBLE) +
          3 * (getChroma(main) - getChroma(background));
        if (score <= bestScore) continue;
        bestScore = score;
        const first = [...new Set([background, text, main])];
        best = [...first, ...colors.filter((color) => !first.includes(color))];
      }
    }
  }
  return best;
};

const isUsable = ([background, text, main]: BankColor[]) =>
  getContrastRatio(background.hex, text.hex) >= READABLE &&
  (!main || getContrastRatio(background.hex, main.hex) >= VISIBLE);

/** Other roles for the same colors, with readable text whenever the palette allows it */
export const shuffle = (colors: BankColor[]) => {
  const orders = Array.from({ length: 200 }, () => {
    const order = [...colors];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
  }).filter((order) => order.some((color, i) => color !== colors[i] && i < ROLES.length));
  return orders.find(isUsable) ?? orders[0] ?? colors;
};

export interface Fix {
  from: BankColor;
  to: BankColor;
}

export interface Pair {
  background: BankColor;
  text: BankColor;
  ratio: number;
  /** The smallest change of shade that makes the pair readable */
  fix?: Fix;
}

const MAX_FIX_STEPS = 3;

const findFix = (pair: [BankColor, BankColor], palette: BankColor[]): Fix | undefined =>
  [pair, [pair[1], pair[0]]]
    .flatMap(([from, other]) => {
      const shades = from.family?.colors ?? [];
      return shades
        .filter((to) => getContrastRatio(to.hex, other.hex) >= READABLE && !palette.includes(to))
        .map((to) => ({ from, to, steps: Math.abs(shades.indexOf(to) - shades.indexOf(from)) }));
    })
    .filter(({ steps }) => steps <= MAX_FIX_STEPS)
    .sort((a, b) => a.steps - b.steps)[0];

/** Every pair of colors, the most readable first */
export const listPairs = (colors: BankColor[]): Pair[] =>
  colors
    .flatMap((background, i) =>
      colors.slice(i + 1).map((text) => {
        const ratio = getContrastRatio(background.hex, text.hex);
        return { background, text, ratio, fix: ratio < READABLE ? findFix([text, background], colors) : undefined };
      })
    )
    .sort((a, b) => b.ratio - a.ratio);

export const countReadable = (pairs: Pair[]) => pairs.filter(({ ratio }) => ratio >= READABLE).length;

/** The colors of the drawings: the ones of the palette, and a few mixed from them */
export const paint = (hexes: string[], see = (hex: string) => hex) => {
  // Writes on a color with the most readable one of the palette, or else in black or white
  const writeOn = (hex: string) => {
    const best = hexes.reduce((a, b) => (getContrastRatio(b, hex) > getContrastRatio(a, hex) ? b : a));
    return getContrastRatio(best, hex) >= READABLE ? best : getContrastColor(hex);
  };
  const [bg, text = getContrastColor(bg), main = text] = hexes;
  const pale = getContrastColor(bg) === "#000000" ? bg : text;
  const accent = hexes[3] ?? mixColors(main, pale, 0.6);
  const detail = hexes[4] ?? mixColors(accent, main === text ? bg : text, 0.45);
  const colors = {
    bg,
    text,
    main,
    accent,
    detail,
    /** On the water: the background takes over when the text cannot be told from the main color */
    swimmer: getContrastRatio(text, main) < 1.3 ? bg : text,
    onMain: writeOn(main),
    onAccent: writeOn(accent),
    onDetail: writeOn(detail),
    /** The frame of the browser, and the buttons on it */
    chrome: mixColors(bg, text, 0.1),
    edge: mixColors(bg, text, 0.3),
    /** The edge of the pool, its waves and the free lane */
    rim: mixColors(bg, text, 0.12),
    ripple: mixColors(main, pale, 0.3),
    lane: mixColors(main, pale, 0.28),
    /** Raised on the text color, which fills the app */
    raised: mixColors(text, bg, 0.14),
  };
  return Object.fromEntries(Object.entries(colors).map(([name, hex]) => [name, see(hex)])) as typeof colors;
};

export type Paint = ReturnType<typeof paint>;
