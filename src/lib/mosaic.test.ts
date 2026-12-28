import { expect, it } from "vitest";
import { mosaic } from "@/lib/mosaic";

const HEXES = ["#f0f9ff", "#162456", "#0f62fe", "#ffd43b", "#e54d2e"];

it.each([2, 3, 4, 5])("shows every shape with only the colors of the palette: %d colors", (count) => {
  const hexes = HEXES.slice(0, count);
  const tiles = mosaic(hexes);
  expect(tiles).toHaveLength(20);
  for (const { ground, front, inner } of tiles) {
    expect(front).not.toBe(ground);
    expect(inner).not.toBe(front);
    if (count > 2) expect(inner).not.toBe(ground);
  }
  expect(new Set(tiles.flatMap(({ ground, front }) => [ground, front]))).toEqual(new Set(hexes));
});
