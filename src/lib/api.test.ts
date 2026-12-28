import { describe, expect, it } from "vitest";
import { colors, frameworks } from "@/data/colors";
import { onRequest } from "../../functions/api/v1/closest";
import { onRequest as onPaletteRequest } from "../../functions/api/v1/palette";
import { buildApiFiles, readHex } from "./api";
import { findColor } from "./bank";

const files = new Map(buildApiFiles());
const read = (path: string) => JSON.parse(JSON.stringify(files.get(path)));
const frameworkCount = frameworks.length - 1;
const ask = (query: string) =>
  onRequest({ request: new Request(`https://framehex.pages.dev/api/v1/closest${query}`) });

// Programs of other people read these fields: a failure here means that v1 would break for them
describe("API files", () => {
  it("has one file per color and per framework, with names that are safe in an address", () => {
    expect(files.size).toBe(colors.length + frameworkCount + 2);
    expect([...files.keys()].filter((path) => !/^[a-z0-9-]+(\/[a-z0-9-]+)?\.json$/.test(path))).toEqual([]);
  });

  it("lists the frameworks", () => {
    const list = read("frameworks.json").frameworks;
    expect(list).toHaveLength(frameworkCount);
    expect(list[0]).toEqual({
      id: "tailwind",
      name: "Tailwind CSS",
      documentation: "https://tailwindcss.com/docs/colors",
      colorCount: colors.filter(({ framework }) => framework === "tailwind").length,
    });
  });

  it("lists every color, and the colors of one framework", () => {
    const all = read("colors.json").colors;
    expect(all).toHaveLength(colors.length);
    const tailwind = read("frameworks/tailwind.json");
    expect(tailwind.colors).toHaveLength(tailwind.colorCount);
    expect(tailwind.colors).toEqual(all.filter((color) => color.framework === "tailwind"));
  });

  it("describes a color in full", () => {
    const { closest, ...color } = read("colors/tailwind-blue-500.json");
    expect(color).toEqual({
      id: "tailwind-blue-500",
      name: "Blue 500",
      hex: "#2b7fff",
      framework: "tailwind",
      family: "Blue",
      shade: "500",
      theme: null,
      group: "Blue",
      rgb: "rgb(43 127 255)",
      hsl: "hsl(216.2 100% 58.4%)",
      oklch: "oklch(61.87% 0.2067 259.23)",
      contrast: { white: 3.76, black: 5.58 },
    });
    expect(new Set(closest.map(({ framework }) => framework)).size).toBe(frameworkCount - 1);
    expect(closest.some(({ framework }) => framework === "tailwind")).toBe(false);
  });

  it("tells the two themes of a framework apart", () => {
    expect(read("colors/primer-dark-blue-5.json")).toMatchObject({ family: "Blue", shade: "5", theme: "dark" });
    expect(read("colors/primer-light-blue-5.json")).toMatchObject({ theme: "light" });
  });

  it("has no shade for a color without a number", () => {
    expect(read("colors.json").colors.find(({ name }) => name === "Black")).toMatchObject({
      family: "Black",
      shade: null,
    });
  });
});

describe("closest", () => {
  it("answers with one color per framework, the nearest first, to any website", async () => {
    const response = ask("?hex=3b82f6");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    const { hex, closest } = await response.json();
    expect(hex).toBe("#3b82f6");
    expect(closest).toHaveLength(frameworkCount);
    const distances = closest.map(({ distance }) => distance);
    expect(distances).toEqual([...distances].sort((a, b) => a - b));
    expect(closest.find(({ framework }) => framework === "tailwind")).toEqual({
      id: "tailwind-blue-500",
      name: "Blue 500",
      hex: "#2b7fff",
      framework: "tailwind",
      family: "Blue",
      shade: "500",
      theme: null,
      group: "Blue",
      distance: 0.0193,
      match: "Very close",
    });
  });

  it.each([
    ["3b82f6", "#3b82f6"],
    ["#3B82F6", "#3b82f6"],
    [" 3b82f6 ", "#3b82f6"],
    ["f00", "#ff0000"],
    ["#f00", "#ff0000"],
  ])("reads %j", (text, hex) => expect(readHex(text)).toBe(hex));

  it.each(["", "?hex=", "?hex=blue", "?hex=3b82f", "?hex=3b82f6ff", "?hex=%23"])("explains what is wrong with %j", async (query) => {
    const response = ask(query);
    expect(response.status).toBe(400);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("cache-control")).toBeNull();
    expect((await response.json()).error).toContain("?hex=3b82f6");
  });
});

describe("palette", () => {
  const askPalette = (query: string) =>
    onPaletteRequest({ request: new Request(`https://framehex.pages.dev/api/v1/palette${query}`) });

  it("generates five colors of one framework, each with a role", async () => {
    const response = askPalette("?framework=tailwind");
    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    // A new palette each time: nobody should keep it
    expect(response.headers.get("cache-control")).toBe("no-store");
    const { colors, pairs, link } = await response.json();
    expect(colors.map(({ role }) => role)).toEqual(["background", "text", "main", "accent", "detail"]);
    expect(colors.every(({ framework }) => framework === "tailwind")).toBe(true);
    expect(pairs).toHaveLength(10);
    expect(link).toBe(`https://framehex.pages.dev/?view=palette&colors=${colors.map(({ id }) => id).join(",")}`);
  });

  it.each(["3b82f6", "%233B82F6"])("keeps the color %s as the main one", async (hex) => {
    for (let i = 0; i < 10; i++) {
      const { colors } = await askPalette(`?hex=${hex}&framework=carbon`).json();
      expect(colors[2]).toEqual({
        id: "custom-3b82f6",
        name: "#3b82f6",
        hex: "#3b82f6",
        framework: "custom",
        family: null,
        shade: null,
        theme: null,
        group: "Blue",
        role: "main",
      });
      expect(new Set(colors.map(({ id }) => id)).size).toBe(5);
      expect(colors.filter(({ framework }) => framework === "carbon")).toHaveLength(4);
    }
  });

  it.each(["", "?framework=&hex=", "?framework=bootstrap", "?hex=ffff00", "?hex=000"])("writes readable text: %j", async (query) => {
    for (let i = 0; i < 10; i++) {
      const { colors, pairs } = await askPalette(query).json();
      const ids = [colors[0].id, colors[1].id];
      expect(pairs.find((pair) => ids.every((id) => pair.colors.includes(id))).readable).toBe(true);
    }
  });

  it("checks the pairs of given colors, and proposes a shade that fixes them", async () => {
    const response = askPalette("?colors=open-red-5,FFF");
    expect(response.headers.get("cache-control")).toContain("max-age");
    const { colors, pairs } = await response.json();
    expect(colors.map(({ id, role }) => [id, role])).toEqual([
      ["open-red-5", "background"],
      ["custom-ffffff", "text"],
    ]);
    expect(pairs).toEqual([
      {
        colors: ["open-red-5", "custom-ffffff"],
        contrast: 2.77,
        readable: false,
        fix: { replace: "open-red-5", with: expect.objectContaining({ framework: "open", family: "Red" }) },
      },
    ]);
    const fixed = await askPalette(`?colors=${pairs[0].fix.with.id},fff`).json();
    expect(fixed.pairs[0]).toMatchObject({ readable: true, fix: null });
  });

  it("gives no role to the colors after the fifth", async () => {
    const ids = read("frameworks/open.json").colors.slice(0, 7).map(({ id }) => id);
    const { colors } = await askPalette(`?colors=${ids}`).json();
    expect(colors.slice(4).map(({ role }) => role)).toEqual(["detail", null, null]);
  });

  it.each([
    ["css", "text/css", ":root {\n  --tailwind-blue-500: #2b7fff;"],
    ["tailwind", "text/css", "@theme {\n  --color-tailwind-blue-500: #2b7fff;"],
    ["tailwind3", "text/plain", "module.exports"],
    ["scss", "text/plain", "$tailwind-blue-500: #2b7fff;"],
  ])("writes the code in %s", async (format, type, start) => {
    const response = askPalette(`?colors=tailwind-blue-500,radix-tomato-9&format=${format}`);
    expect(response.headers.get("content-type")).toContain(type);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    const code = await response.text();
    expect(code.startsWith(start)).toBe(true);
    expect(code).toContain(findColor("radix-tomato-9").hex);
  });

  it.each([
    ["?framework=nope", "frameworks.json"],
    ["?framework=all", "frameworks.json"],
    ["?hex=blue", "HEX code"],
    ["?colors=tailwind-blue-500", "2 to 10"],
    ["?colors=fff,fff", "2 to 10"],
    ["?colors=000,111,222,333,444,555,666,777,888,999,aaa", "2 to 10"],
    ["?colors=fff,nope", "Unknown color: nope"],
    ["?colors=fff,000&hex=3b82f6", "colors alone"],
    ["?format=png", "css, tailwind, tailwind3, scss, json"],
  ])("explains what is wrong with %s", async (query, error) => {
    const response = askPalette(query);
    expect(response.status).toBe(400);
    expect(response.headers.get("cache-control")).toBeNull();
    expect((await response.json()).error).toContain(error);
  });
});
