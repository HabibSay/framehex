import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import App from "./App";

/**
 * Does what Google Translate does to a page, but keeps the words: each text goes into new <font> elements.
 * React still holds the old text nodes, so removing one of them crashes and changing one shows nothing.
 */
const translate = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const texts: Text[] = [];
  while (walker.nextNode()) texts.push(walker.currentNode as Text);
  for (const text of texts) {
    if (!text.data.trim() || text.parentElement?.closest("font, style, [translate='no']")) continue;
    const outer = document.createElement("font");
    outer.appendChild(document.createElement("font")).textContent = text.data;
    text.replaceWith(outer);
  }
};

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const pointAt = (zone: string) => () =>
  fireEvent.pointerMove(screen.getAllByRole("button", { name: new RegExp(`^${zone} shades`) })[0], { pointerType: "mouse" });
const click = (name: string | RegExp) => () => userEvent.click(button(name));
const type = (value: string) => () => fireEvent.change(screen.getByRole("textbox"), { target: { value } });
const chooseFramework = (id: string) => () =>
  userEvent.selectOptions(screen.getByRole("combobox", { name: "Framework" }), id);

const steps: [name: string, run: () => unknown][] = [
  ["point at the wall", pointAt("Pink")],
  ["point at another color", pointAt("Green")],
  ["leave the wall", () => fireEvent.pointerLeave(screen.getByRole("group", { name: "Color wall" }))],
  ["choose a color name", click("Purple")],
  ["choose a shade", click(/^Purple 300, Tailwind CSS/)],
  ["add it to the palette", click("Add to my palette")],
  ["choose a second shade", click(/^Purple 900, Tailwind CSS/)],
  ["add it too", click("Add to my palette")],
  ["choose a color name with many families", click("Gray")],
  ["show all families", click(/^Show all \d+ families$/)],
  ["show one framework", chooseFramework("radix")],
  ["show every framework", chooseFramework("all")],
  ["search", type("sky")],
  ["search without a result", type("zzzz")],
  ["search without a result in one framework", chooseFramework("radix")],
  ["search for a HEX code", type("#ff0000")],
  ["compare", click("Compare")],
  ["compare another color", () => userEvent.click(within(screen.getByRole("main")).getAllByRole("button", { name: /500/ })[0])],
  ["go back to the wall", click("Browse")],
  ["search inside a color name", type("blue")],
  ["choose that name", click("Blue")],
  ["show every family", click("Show every family")],
  ["empty the palette", click("Remove all")],
];

const collectTexts = async (afterEachStep: () => void) => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  render(<App />);
  afterEachStep();
  const texts: Record<string, string | null> = {};
  for (const [name, run] of steps) {
    await run();
    texts[name] = document.body.textContent;
    afterEachStep();
  }
  cleanup();
  return texts;
};

it("works and shows the right texts on a translated page", async () => {
  const expected = await collectTexts(() => {});
  const translated = await collectTexts(translate);
  for (const [name] of steps) expect(translated[name], name).toBe(expected[name]);
}, 30_000);
