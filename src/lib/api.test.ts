import { describe, expect, it } from "vitest";
import { colors, frameworks } from "@/data/colors";
import { onRequest } from "../../functions/api/v1/closest";
import { buildApiFiles, readHex } from "./api";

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
