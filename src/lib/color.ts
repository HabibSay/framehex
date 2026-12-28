import { getColorId, type ColorData } from "@/data/colors";

export const COLOR_FORMATS = [
  { id: "hex", label: "HEX" },
  { id: "rgb", label: "RGB" },
  { id: "hsl", label: "HSL" },
  { id: "oklch", label: "OKLCH" },
  { id: "css", label: "CSS variable" },
] as const;

export type ColorFormat = (typeof COLOR_FORMATS)[number]["id"];

export type Triplet = [number, number, number];

/** Drops trailing zeros: 60.0 -> "60", 0.1880 -> "0.188" */
const round = (value: number, digits: number) => String(Number(value.toFixed(digits)));

export const hexToRgb = (hex: string) =>
  [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16)) as Triplet;

const rgbToHex = (rgb: number[]) =>
  `#${rgb.map((value) => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, "0")).join("")}`;

/** `amount` goes from 0, only the first color, to 1, only the second */
export const mixColors = (from: string, to: string, amount: number) => {
  const target = hexToRgb(to);
  return rgbToHex(hexToRgb(from).map((value, i) => value + (target[i] - value) * amount));
};

const hexToLinearRgb = (hex: string) =>
  hexToRgb(hex).map((value) => {
    const channel = value / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as Triplet;

export const hexToOklab = (hex: string): Triplet => {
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

const getLuminance = (hex: string) => {
  const [r, g, b] = hexToLinearRgb(hex);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio of two colors, from 1 to 21 */
export const getContrastRatio = (a: string, b: string) => {
  const [dark, light] = [getLuminance(a), getLuminance(b)].sort((x, y) => x - y);
  return (light + 0.05) / (dark + 0.05);
};

/** WCAG contrast ratios of white and black text on a color */
export const getContrastRatios = (hex: string) => ({
  white: getContrastRatio(hex, "#ffffff"),
  black: getContrastRatio(hex, "#000000"),
});

/** Rounded down, so a ratio never looks better than it is */
export const formatRatio = (ratio: number) => (Math.floor(ratio * 10) / 10).toFixed(1);

export const describeContrast = (ratio: number) => {
  if (ratio >= 7) return "passes AAA";
  if (ratio >= 4.5) return "passes AA";
  if (ratio >= 3) return "large text only";
  return "too low";
};

/** Black or white, whichever is easier to read (always at least 4.5:1) */
export const getContrastColor = (hex: string) => {
  const { white, black } = getContrastRatios(hex);
  return black > white ? "#000000" : "#ffffff";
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

export const VISIONS = [
  { id: "normal", label: "Full color vision" },
  { id: "protan", label: "Protanopia (no red)" },
  { id: "deutan", label: "Deuteranopia (no green)" },
  { id: "tritan", label: "Tritanopia (no blue)" },
] as const;

export type Vision = (typeof VISIONS)[number]["id"];

// Machado, Oliveira and Fernandes, "A physiologically-based model for simulation of color vision deficiency" (2009)
const VISION_MATRICES: Record<Exclude<Vision, "normal">, Triplet[]> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
};

/** A color as someone with this vision sees it */
export const simulateVision = (hex: string, vision: Vision) => {
  if (vision === "normal") return hex;
  const rgb = hexToLinearRgb(hex);
  return rgbToHex(
    VISION_MATRICES[vision].map((row) => {
      const value = row.reduce((sum, factor, i) => sum + factor * rgb[i], 0);
      return 255 * (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);
    })
  );
};
