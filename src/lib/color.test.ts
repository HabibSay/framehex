import { describe, expect, it } from "vitest";
import { colors, getColorId, type ColorData } from "@/data/colors";
import { formatColor, getContrastColor, hexToRgb, parseHex, sortByDistance } from "./color";
import { exportPalette } from "./export";

const make = (hex: string, name = "Blue 500"): ColorData => ({ name, hex, category: "primary", framework: "tailwind" });

describe("formatColor", () => {
  it.each([
    ["#3b82f6", "rgb(59 130 246)", "hsl(217.2 91.2% 59.8%)", "oklch(62.31% 0.188 259.81)"],
    ["#ff0000", "rgb(255 0 0)", "hsl(0 100% 50%)", "oklch(62.8% 0.2577 29.23)"],
    ["#ffffff", "rgb(255 255 255)", "hsl(0 0% 100%)", "oklch(100% 0 0)"],
    ["#000000", "rgb(0 0 0)", "hsl(0 0% 0%)", "oklch(0% 0 0)"],
    ["#808080", "rgb(128 128 128)", "hsl(0 0% 50.2%)", "oklch(59.99% 0 0)"],
  ])("converts %s", (hex, rgb, hsl, oklch) => {
    const color = make(hex);
    expect(formatColor(color, "hex")).toBe(hex);
    expect(formatColor(color, "rgb")).toBe(rgb);
    expect(formatColor(color, "hsl")).toBe(hsl);
    expect(formatColor(color, "oklch")).toBe(oklch);
  });

  it("writes a CSS variable", () => {
    expect(formatColor(make("#3b82f6"), "css")).toBe("--tailwind-blue-500: #3b82f6;");
  });
});

describe("getContrastColor", () => {
  it("is readable on every color of the bank", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = hexToRgb(hex).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };
    const unreadable = colors.filter(({ hex }) => {
      const [dark, light] = [luminance(hex), luminance(getContrastColor(hex))].sort((a, b) => a - b);
      return (light + 0.05) / (dark + 0.05) < 4.5;
    });
    expect(unreadable).toEqual([]);
  });
});

describe("parseHex", () => {
  it.each([
    ["#3B82F6", "#3b82f6"],
    ["3b82f6", "#3b82f6"],
    [" #fff ", "#ffffff"],
  ])("reads %s", (text, hex) => expect(parseHex(text)).toBe(hex));

  it.each(["500", "blue", "#3b82f", "#12345g", ""])("does not take %j for a color", (text) =>
    expect(parseHex(text)).toBeNull()
  );
});

describe("sortByDistance", () => {
  it("puts an exact match first and unrelated colors last", () => {
    const sorted = sortByDistance([make("#ff0000", "Red 500"), make("#3b82f7", "Blue 501"), make("#3b82f6")], "#3b82f6");
    expect(sorted.map(({ name }) => name)).toEqual(["Blue 500", "Blue 501", "Red 500"]);
  });
});

describe("exportPalette", () => {
  const palette = [make("#3b82f6"), make("#ff0000", "Red 500")];

  it("writes CSS, Tailwind and JSON", () => {
    expect(exportPalette(palette, "css")).toBe(":root {\n  --tailwind-blue-500: #3b82f6;\n  --tailwind-red-500: #ff0000;\n}");
    expect(exportPalette(palette, "tailwind")).toBe(
      "@theme {\n  --color-tailwind-blue-500: #3b82f6;\n  --color-tailwind-red-500: #ff0000;\n}"
    );
    expect(JSON.parse(exportPalette(palette, "json"))).toEqual({ "tailwind-blue-500": "#3b82f6", "tailwind-red-500": "#ff0000" });
  });

  it("keeps every color of the bank apart", () => {
    expect(Object.keys(JSON.parse(exportPalette(colors, "json")))).toEqual(colors.map(getColorId));
  });
});
