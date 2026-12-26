import { describe, expect, it } from "vitest";
import { colors, frameworks, getColorFamily, getColorId, getFrameworkName } from "./colors";

describe("color bank", () => {
  it("only holds six-digit lowercase HEX codes", () => {
    expect(colors.filter(({ hex }) => !/^#[0-9a-f]{6}$/.test(hex))).toEqual([]);
  });

  it("gives every color a unique id", () => {
    expect(new Set(colors.map(getColorId)).size).toBe(colors.length);
  });

  it("lists every framework that has colors, and no other", () => {
    const listed = frameworks.map(({ id }) => id).filter((id) => id !== "all");
    expect(new Set(colors.map(({ framework }) => framework))).toEqual(new Set(listed));
  });

  it("has a light and a dark version of every Spectrum color", () => {
    const names = (theme: string) =>
      colors.filter((c) => c.framework === "spectrum" && c.category.startsWith(theme)).map((c) => c.name);
    expect(names("Light/")).toEqual(names("Dark/"));
  });
});

describe("names", () => {
  it.each([
    ["Blue 500", "Blue"],
    ["Deep Purple A100", "Deep Purple"],
    ["Cool Gray 50", "Cool Gray"],
    ["Black", "Black"],
  ])("finds the family of %s", (name, family) => {
    expect(getColorFamily(name)).toBe(family);
  });

  it("separates the two Spectrum themes in ids", () => {
    const blue = { name: "Blue 500", hex: "#000000", framework: "spectrum" };
    expect(getColorId({ ...blue, category: "Dark/Blue" })).toBe("spectrum-dark-blue-500");
  });

  it("falls back to the id of an unknown framework", () => {
    expect(getFrameworkName("antd")).toBe("Ant Design");
    expect(getFrameworkName("unknown")).toBe("unknown");
  });
});
