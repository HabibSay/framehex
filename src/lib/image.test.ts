import { expect, it } from "vitest";
import { getFileName } from "@/lib/image";

it.each([
  ["My palette", "framehex-my-palette.png"],
  ["  Été à la piscine! ", "framehex-ete-a-la-piscine.png"],
  ["", "framehex-palette.png"],
  ["色", "framehex-palette.png"],
])("names the file after the palette: %s", (title, name) => {
  expect(getFileName(title)).toBe(name);
});
