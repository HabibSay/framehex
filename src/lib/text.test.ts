import { expect, it } from "vitest";
import { bank } from "@/lib/bank";
import { fitText, splitName } from "@/lib/text";

it("splits long names close to their middle", () => {
  expect(splitName("Tomato 12")).toEqual(["Tomato 12"]);
  expect(splitName("Indigo Cool Vivid 80")).toEqual(["Indigo Cool", "Vivid 80"]);
  for (const { name } of bank) expect(splitName(name).join(" ")).toBe(name);
});

it("shrinks a text until it fits, and never grows it", () => {
  expect(fitText("Sky 50", 1000, 40)).toBe(40);
  expect(fitText("Sky 50", 100, 40)).toBeLessThan(40);
  expect(fitText("", 100, 40)).toBe(40);
});
