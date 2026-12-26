import { getColorId, type ColorData } from "@/data/colors";

export const COLOR_FORMATS = [
  { id: "hex", label: "HEX" },
  { id: "rgb", label: "RGB" },
  { id: "hsl", label: "HSL" },
  { id: "oklch", label: "OKLCH" },
  { id: "css", label: "CSS variable" },
] as const;

export type ColorFormat = (typeof COLOR_FORMATS)[number]["id"];

type Triplet = [number, number, number];

/** Drops trailing zeros: 60.0 -> "60", 0.1880 -> "0.188" */
const round = (value: number, digits: number) => String(Number(value.toFixed(digits)));

export const hexToRgb = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Triplet;

const hexToLinearRgb = (hex: string) =>
  hexToRgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Triplet;

const hexToOklab = (hex: string): Triplet => {
  const [r, g, b] = hexToLinearRgb(hex);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
};

const toHsl = (hex: string) => {
  const [r, g, b] = hexToRgb(hex).map((value) => value / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const lightness = (max + min) / 2;
  const saturation = delta === 0 ? 0 : delta / (1 - Math.abs(2 * lightness - 1));
  let hue = 0;
  if (delta !== 0) {
    if (max === r) hue = ((g - b) / delta + 6) % 6;
    else if (max === g) hue = (b - r) / delta + 2;
    else hue = (r - g) / delta + 4;
  }
  return `hsl(${round(hue * 60, 1)} ${round(saturation * 100, 1)}% ${round(lightness * 100, 1)}%)`;
};

const toOklch = (hex: string) => {
  const [lightness, a, b] = hexToOklab(hex);
  const chroma = Math.hypot(a, b);
  // Greys have no hue: rounding noise would otherwise print a random one
  const hue = chroma < 0.0005 ? 0 : ((Math.atan2(b, a) * 180) / Math.PI + 360) % 360;
  return `oklch(${round(lightness * 100, 2)}% ${round(chroma, 4)} ${round(hue, 2)})`;
};

export const getCssVariableName = (color: ColorData) => `--${getColorId(color)}`;

export const formatColor = (color: ColorData, format: ColorFormat) => {
  switch (format) {
    case "rgb":
      return `rgb(${hexToRgb(color.hex).join(" ")})`;
    case "hsl":
      return toHsl(color.hex);
    case "oklch":
      return toOklch(color.hex);
    case "css":
      return `${getCssVariableName(color)}: ${color.hex};`;
    default:
      return color.hex;
  }
};

/** Black or white, whichever has the higher WCAG contrast ratio (always at least 4.5:1) */
export const getContrastColor = (hex: string) => {
  const [r, g, b] = hexToLinearRgb(hex);
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  return contrastWithBlack > contrastWithWhite ? "#000000" : "#ffffff";
};

/**
 * Reads a complete HEX code out of a search. The "#" is required for the short
 * form, because "500" is far more likely to be a shade than a color.
 */
export const parseHex = (text: string) => {
  const value = text.trim().toLowerCase();
  if (/^#?[0-9a-f]{6}$/.test(value)) return `#${value.replace("#", "")}`;
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return `#${[...value.slice(1)].map((digit) => digit + digit).join("")}`;
  }
  return null;
};

/** Closest colors first, compared in OKLab so the order matches what the eye sees */
export const sortByDistance = (colors: ColorData[], hex: string) => {
  const target = hexToOklab(hex);
  return colors
    .map((color) => {
      const lab = hexToOklab(color.hex);
      return { color, distance: Math.hypot(...lab.map((value, i) => value - target[i])) };
    })
    .sort((a, b) => a.distance - b.distance)
    .map(({ color }) => color);
};
