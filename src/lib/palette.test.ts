import { describe, expect, it } from "vitest";
import { findColor } from "@/lib/bank";
import { getContrastRatio } from "@/lib/color";
import { exportPalette } from "@/lib/export";
import { arrange, countReadable, listPairs, paint, shuffle } from "@/lib/palette";

const find = (...ids: string[]) => ids.map((id) => findColor(id));
const pool = find("tailwind-sky-50", "tailwind-blue-950", "carbon-blue-60", "mantine-yellow-4", "radix-tomato-9");
const names = (colors: { name: string }[]) => colors.map(({ name }) => name);

describe("roles", () => {
  it("are guessed the same way whatever the order", () => {
    expect(names(arrange(pool)).slice(0, 3)).toEqual(["Sky 50", "Blue 950", "Blue 60"]);
    expect(names(arrange([...pool].reverse())).slice(0, 3)).toEqual(["Sky 50", "Blue 950", "Blue 60"]);
  });

  it("keep every color, even when there are few", () => {
    expect(arrange([])).toEqual([]);
    expect(arrange(pool.slice(4))).toEqual(pool.slice(4));
    expect(arrange(pool.slice(3))).toHaveLength(2);
    expect(new Set(arrange(pool))).toEqual(new Set(pool));
  });

  it("are shuffled into another order where the text stays readable", () => {
    for (let i = 0; i < 50; i++) {
      const next = shuffle(pool);
      expect(names(next)).not.toEqual(names(pool));
      expect(new Set(next)).toEqual(new Set(pool));
      expect(getContrastRatio(next[0].hex, next[1].hex)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("are shuffled even when no order is readable", () => {
    const pale = find("tailwind-sky-50", "tailwind-pink-50");
    expect(shuffle(pale)).toEqual([pale[1], pale[0]]);
  });
});

describe("pairs", () => {
  it("start with the most readable one", () => {
    const pairs = listPairs(pool);
    expect(pairs).toHaveLength(10);
    expect(pairs[0]).toMatchObject({ background: pool[0], text: pool[1] });
    expect(countReadable(pairs)).toBe(3);
  });

  it("are fixed with the closest official shade", () => {
    const [{ fix }] = listPairs(find("mantine-yellow-4", "radix-tomato-9"));
    expect([fix.from.name, fix.to.name]).toEqual(["Tomato 9", "Tomato 12"]);
    expect(getContrastRatio(fix.to.hex, "#ffd43b")).toBeGreaterThanOrEqual(4.5);
  });

  it("have no fix when they pass, or when the color has no shades", () => {
    expect(listPairs(pool.slice(0, 2))[0].fix).toBeUndefined();
    expect(listPairs(find("custom-777777", "custom-888888"))[0].fix).toBeUndefined();
  });
});

describe("the colors of the drawings", () => {
  it("come from the palette, and are mixed when some are missing", () => {
    const hexes = pool.map(({ hex }) => hex);
    expect(paint(hexes)).toMatchObject({ bg: hexes[0], text: hexes[1], main: hexes[2], accent: hexes[3], detail: hexes[4] });
    for (const count of [1, 2, 3, 4]) {
      for (const hex of Object.values(paint(hexes.slice(0, count)))) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("keep the swimmers visible when the text and the main color are the same", () => {
    expect(paint(["#fb2c36", "#f9fafb"])).toMatchObject({ main: "#f9fafb", swimmer: "#fb2c36" });
    expect(paint(pool.map(({ hex }) => hex)).swimmer).toBe(pool[1].hex);
  });

  it("always leave the text on a color readable", () => {
    const { main, onMain, accent, onAccent, detail, onDetail } = paint(pool.map(({ hex }) => hex));
    for (const [color, ink] of [[main, onMain], [accent, onAccent], [detail, onDetail]]) {
      expect(getContrastRatio(color, ink)).toBeGreaterThanOrEqual(4.5);
    }
  });
});

it("exports the formats of older projects", () => {
  expect(exportPalette(pool.slice(0, 2), "scss")).toBe("$tailwind-sky-50: #f0f9ff;\n$tailwind-blue-950: #162456;");
  expect(exportPalette(pool.slice(0, 1), "tailwind3")).toContain('colors: {\n        "tailwind-sky-50": "#f0f9ff",\n      }');
});
