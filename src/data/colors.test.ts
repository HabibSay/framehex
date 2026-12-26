import { readFileSync } from "node:fs";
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

  it("is described in full to visitors and robots that do not run JavaScript", () => {
    const page = readFileSync("index.html", "utf8").replace(/\s+/g, " ");
    const names = frameworks.filter(({ id }) => id !== "all").map(({ name }) => name);
    expect(names.filter((name) => !page.split("<noscript>")[1].includes(name))).toEqual([]);
  });

  it.each(["spectrum", "primer"])("has a light and a dark version of every %s color", (framework) => {
    const names = (theme: string) =>
      colors.filter((c) => c.framework === framework && c.category.startsWith(theme)).map((c) => c.name);
    expect(names("Light/").length).toBeGreaterThan(0);
    expect(names("Light/")).toEqual(names("Dark/"));
  });

  // Checked against the documentation or the npm package of each framework
  it.each([
    ["primer-light-blue-5", "#0969da"],
    ["primer-dark-blue-5", "#1f6feb"],
    ["uswds-blue-50", "#2378c3"],
    ["uswds-blue-vivid-30", "#58b4ff"],
    ["uswds-red-warm-50", "#c3512c"],
    ["angular-azure-40", "#005cbb"],
    ["angular-spring-green-80", "#00e472"],
  ])("knows the official value of %s", (id, hex) => {
    expect(colors.find((color) => getColorId(color) === id)?.hex).toBe(hex);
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
