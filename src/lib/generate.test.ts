import { describe, expect, it } from "vitest";
import { frameworks } from "@/data/colors";
import { findColor } from "@/lib/bank";
import { getContrastRatio } from "@/lib/color";
import { generatePalette } from "@/lib/generate";

describe("the generator", () => {
  it.each(frameworks.map(({ id }) => id))("makes readable palettes of official shades: %s", (framework) => {
    for (let i = 0; i < 20; i++) {
      const palette = generatePalette([], [], framework);
      expect(new Set(palette).size).toBe(5);
      if (framework !== "all") expect(palette.every((color) => color.framework === framework)).toBe(true);
      const [background, text, main] = palette;
      expect(getContrastRatio(background.hex, text.hex)).toBeGreaterThanOrEqual(4.5);
      expect(getContrastRatio(background.hex, main.hex)).toBeGreaterThanOrEqual(2.5);
    }
  });

  it("keeps the locked colors in their role", () => {
    const colors = ["tailwind-sky-50", "tailwind-blue-950", "radix-tomato-9"].map((id) => findColor(id));
    for (let i = 0; i < 20; i++) {
      const palette = generatePalette(colors, ["radix-tomato-9"], "carbon");
      expect(palette[2]).toBe(colors[2]);
      expect(palette).not.toContain(colors[0]);
      expect(palette).toHaveLength(5);
    }
  });

  it("keeps a locked color that has no role", () => {
    const colors = generatePalette([], [], "all").concat(findColor("custom-ff5722"));
    expect(generatePalette(colors, ["custom-ff5722"], "all").map(({ id }) => id).slice(5)).toEqual(["custom-ff5722"]);
  });
});
