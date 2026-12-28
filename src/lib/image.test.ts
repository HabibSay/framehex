import { expect, it } from "vitest";
import { getFileName } from "@/lib/image";

it.each([
  ["My palette", "huewall-my-palette.png"],
  ["  Été à la piscine! ", "huewall-ete-a-la-piscine.png"],
  ["", "huewall-palette.png"],
  ["色", "huewall-palette.png"],
])("names the file after the palette: %s", (title, name) => {
  expect(getFileName(title)).toBe(name);
});
