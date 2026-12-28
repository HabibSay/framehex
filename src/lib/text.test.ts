import { expect, it } from "vitest";
import { bank } from "@/lib/bank";
import { estimateWidth, fitName, fitText, narrowText } from "@/lib/text";

it("shrinks a text until it fits, and never grows it", () => {
  expect(fitText("Sky 50", 1000, 40)).toBe(40);
  expect(fitText("Sky 50", 100, 40)).toBeLessThan(40);
  expect(fitText("", 100, 40)).toBe(40);
});

it("narrows the letters of a long name before it shrinks it", () => {
  expect(fitName("Sky 50", 174, 40)).toEqual({ size: 40, stretch: 100 });
  const long = fitName("Magenta 50", 174, 40);
  expect(long.size).toBe(32);
  expect(long.stretch).toBeGreaterThan(62);
  expect(long.stretch).toBeLessThan(100);
  const longest = fitName("Orange Warm Vivid 80", 174, 40);
  expect(longest.stretch).toBe(62);
  expect(longest.size).toBeGreaterThan(fitText("Orange Warm Vivid 80", 174, 40));
});

it("gives every name of the bank a width it stays within", () => {
  for (const { name } of bank) {
    const { stretch, ems } = narrowText(name, 6.6);
    expect(ems).toBeLessThanOrEqual(estimateWidth(name));
    if (stretch > 62) expect(ems).toBeLessThanOrEqual(6.6);
  }
});
