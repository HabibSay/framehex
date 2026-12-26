import { describe, expect, it } from "vitest";
import { colors, frameworks } from "@/data/colors";
import {
  bank,
  buildWall,
  describeDistance,
  describeSource,
  families,
  findColor,
  findMatches,
  getZone,
  ZONES,
} from "./bank";
import { hexToOklab } from "./color";

describe("families", () => {
  it("hold every color of the bank exactly once", () => {
    expect(bank).toHaveLength(colors.length);
    expect(new Set(bank.map(({ id }) => id)).size).toBe(colors.length);
  });

  it("keep the two Spectrum themes apart", () => {
    const blues = families.filter(({ framework, name }) => framework === "spectrum" && name.startsWith("Blue"));
    expect(blues.map(({ name }) => name).sort()).toEqual(["Blue, dark", "Blue, light"]);
    expect(describeSource(blues.find(({ name }) => name === "Blue, dark").colors[0])).toBe("React Spectrum, dark theme");
  });
});

describe("getZone", () => {
  it.each([
    ["Blue Grey", "#607d8b", "Gray"],
    ["Geek Blue", "#2f54eb", "Blue"],
    ["Deep Orange", "#ff5722", "Orange"],
    ["Indigo", "#6366f1", "Blue"],
    ["Amber", "#f59e0b", "Orange"],
    ["Slate", "#64748b", "Gray"],
    ["Bronze", "#a18072", "Brown"],
    ["Rose", "#f43f5e", "Red"],
  ])("puts %s (%s) in %s", (name, hex, zone) => expect(getZone(name, hexToOklab(hex))).toBe(zone));

  it("leaves no zone empty", () => {
    expect(new Set(bank.map(({ zone }) => zone))).toEqual(new Set(ZONES));
  });
});

describe("buildWall", () => {
  const wall = buildWall(bank, 922, 300, 58);

  it("shows every color once, whatever the size", () => {
    for (const parts of [wall, buildWall(bank, 330, 116, 58)]) {
      const shown = parts.flatMap(({ columns }) => columns.flat());
      expect(shown).toHaveLength(bank.length);
      expect(new Set(shown).size).toBe(bank.length);
    }
  });

  it("has no empty column and goes from light to dark", () => {
    for (const column of wall.flatMap(({ columns }) => columns)) {
      expect(column.length).toBeGreaterThan(0);
      const lightness = column.map(({ lab }) => lab[0]);
      expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
    }
  });

  it("leaves out zones without colors", () => {
    expect(buildWall([findColor("tailwind-blue-500")], 922, 300, 58).map(({ zone }) => zone)).toEqual(["Blue"]);
    expect(buildWall([], 922, 300, 58)).toEqual([]);
  });
});

describe("findColor", () => {
  it("finds colors of the bank and rebuilds typed ones", () => {
    expect(findColor("tailwind-blue-500").hex).toBe("#2b7fff");
    expect(findColor("custom-3b82f7")).toMatchObject({ id: "custom-3b82f7", hex: "#3b82f7", zone: "Blue" });
  });

  it.each([null, "", "nope", "custom-12345", "custom-3b82f7x"])("does not know %j", (id) =>
    expect(findColor(id)).toBeUndefined()
  );
});

describe("findMatches", () => {
  it("returns one color per framework, and the color itself for its own", () => {
    const blue = findColor("tailwind-blue-500");
    const matches = findMatches(blue);
    expect(matches.map(({ color }) => color.framework)).toEqual(
      frameworks.map(({ id }) => id).filter((id) => id !== "all")
    );
    expect(matches.find(({ color }) => color.framework === "tailwind")).toEqual({ color: blue, distance: 0 });
  });

  it("finds the real closest color", () => {
    const target = findColor("custom-ff5722");
    const { color, distance } = findMatches(target).find((match) => match.color.framework === "material");
    expect(color.hex).toBe("#ff5722");
    expect(describeDistance(distance)).toBe("Same color");
  });
});
