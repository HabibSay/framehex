// SVG text does not wrap or shrink by itself, so its size is worked out from the letters

const WIDTHS: [letters: RegExp, width: number][] = [
  [/[ijl.,:;'|!I]/, 0.32],
  [/\s/, 0.29],
  [/[frt()/-]/, 0.42],
  [/[mwMW@%&]/, 0.98],
  [/[A-Z#]/, 0.79],
  [/[a-z0-9]/, 0.63],
];

/** Close to the width of the text at a size of 1, and never under it. Unknown letters count as wide ones */
export const estimateWidth = (text: string) =>
  [...text].reduce((sum, letter) => sum + (WIDTHS.find(([letters]) => letters.test(letter))?.[1] ?? 1), 0);

/** The largest size, up to `max`, at which the text fits on one line. `stretch` is 1 for the normal width of the font */
export const fitText = (text: string, width: number, max: number, stretch = 1) =>
  Math.floor(Math.min(max, width / (Math.max(1, estimateWidth(text)) * stretch)) * 10) / 10;

/** The font of the page goes down to this width, in percent */
const NARROWEST = 62;

/** Letters lose a little less width than `stretch` says: 84% of it at least, measured on every name of the bank */
const LOSS = 0.84;

/** Narrows the letters until the text takes `ems` times its size, or until the font cannot go further */
export const narrowText = (text: string, ems: number) => {
  const normal = estimateWidth(text);
  const stretch =
    normal <= ems ? 100 : Math.max(NARROWEST, Math.floor(100 * (1 - (1 - ems / normal) / LOSS)));
  return { stretch, ems: normal * (1 - LOSS * (1 - stretch / 100)) };
};

/** A name on one line. A long one gets narrow letters first, then it shrinks */
export const fitName = (name: string, width: number, max: number) => {
  const size = fitText(name, width, max);
  const smallest = max * 0.8;
  if (size >= smallest) return { size, stretch: 100 };
  const { stretch, ems } = narrowText(name, width / smallest);
  return { size: Math.floor(Math.min(smallest, width / ems) * 10) / 10, stretch };
};
