// SVG text does not wrap or shrink by itself, so its size is worked out from the letters

const WIDTHS: [letters: RegExp, width: number][] = [
  [/[ijl.,:;'|!I]/, 0.32],
  [/[frt()/\-\s]/, 0.42],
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

/** A long name takes two lines, cut at the space closest to its middle */
export const splitName = (name: string) => {
  if (name.length < 12) return [name];
  const middle = name.length / 2;
  const cut = [...name.matchAll(/ /g)]
    .map(({ index }) => index)
    .sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle))[0];
  return cut === undefined ? [name] : [name.slice(0, cut), name.slice(cut + 1)];
};
