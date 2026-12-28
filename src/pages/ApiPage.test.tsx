import { readFileSync } from "node:fs";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "@/App";
import { API_ADDRESSES } from "@/data/api";
import { frameworks } from "@/data/colors";
import { API_PAGE, HOME_TITLE } from "@/data/pages";
import { answerClosest, answerPalette, buildApiFiles } from "@/lib/api";

const open = async () => {
  window.history.replaceState(null, "", API_PAGE.path);
  render(<App />);
  await screen.findByRole("heading", { level: 1, name: "Color API" }, { timeout: 5000 });
};
const rows = () => within(screen.getByRole("list", { name: "Closest colors" })).getAllByRole("listitem");
const answer = () => JSON.parse(screen.getByLabelText("Answer").textContent);
const send = async (text: string) => {
  const field = screen.getByRole("textbox", { name: "HEX code" });
  await userEvent.clear(field);
  await userEvent.type(field, `${text}{Enter}`);
};

describe("page of the API", () => {
  it("starts with an example, without a request", async () => {
    const fetch = vi.spyOn(window, "fetch");
    await open();
    expect(rows()).toHaveLength(frameworks.length - 1);
    expect(rows()[2]).toHaveTextContent("Blue 500Tailwind CSS#2b7fffVery close");
    expect(answer().hex).toBe("#3b82f6");
    expect(fetch.mock.calls.filter(([address]) => String(address).includes("api/v1"))).toEqual([]);
  });

  it("sends the color to the API and shows its answer", async () => {
    const fetch = vi.spyOn(window, "fetch").mockImplementation(async (address) => answerClosest(String(address)));
    await open();
    await send("#F52");
    await waitFor(() => expect(answer().hex).toBe("#ff5522"));
    expect(fetch).toHaveBeenLastCalledWith(`${window.location.origin}/api/v1/closest?hex=ff5522`);
    expect(rows()[0]).toHaveTextContent(answer().closest[0].name);
  });

  it("explains a wrong code without sending it", async () => {
    const fetch = vi.spyOn(window, "fetch");
    await open();
    await send("blue");
    expect(screen.getByRole("alert")).toHaveTextContent("Type a HEX code of 3 or 6 digits");
    expect(fetch.mock.calls.filter(([address]) => String(address).includes("api/v1"))).toEqual([]);
  });

  it("keeps the last answer when the API does not respond", async () => {
    await open();
    await send("ff5522");
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("midnight UTC"));
    expect(answer().hex).toBe("#3b82f6");
    expect(screen.getByRole("button", { name: "Send" })).toBeEnabled();
  });

  it("generates a palette around a color, or without one", async () => {
    const fetch = vi.spyOn(window, "fetch").mockImplementation(async (address) => answerPalette(String(address)));
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Palette" }));
    const names = () =>
      within(screen.getByRole("list", { name: "Palette" }))
        .getAllByRole("listitem")
        .map((row) => row.textContent);
    expect(names()).toHaveLength(5);
    expect(names()[2]).toBe("#3b82f6Your colorMain#3b82f6");
    await send("ff5722");
    await waitFor(() => expect(names()[2]).toBe("#ff5722Your colorMain#ff5722"));
    expect(fetch).toHaveBeenLastCalledWith(`${window.location.origin}/api/v1/palette?hex=ff5722`);
    await userEvent.clear(screen.getByRole("textbox", { name: "HEX code" }));
    await userEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(fetch).toHaveBeenLastCalledWith(`${window.location.origin}/api/v1/palette`);
    await waitFor(() => expect(names()[2]).not.toContain("Your color"));
  });

  it("only documents addresses, options and fields that exist", async () => {
    await open();
    const files = new Map(buildApiFiles());
    const ask = (path: string) =>
      (path.startsWith("palette") ? answerPalette : answerClosest)(`${window.location.origin}/api/v1/${path}`);
    const live = /^(closest|palette)\?/;
    const paths = API_ADDRESSES.map(({ path }) => path);
    expect(paths.filter((path) => !(live.test(path) ? ask(path).ok : files.has(path)))).toEqual([]);

    const section = (name: string) => within(screen.getByRole("region", { name }));
    const [terms, values] = ["term", "definition"].map((role) =>
      section("Options of a palette").getAllByRole(role).map(({ textContent }) => textContent)
    );
    // Each option has two definitions: an example, and what it means
    const options = terms.map((name, i) => `palette?${name}=${values[2 * i]}`);
    expect(options).toHaveLength(4);
    expect(options.filter((path) => !ask(path).ok)).toEqual([]);

    const documented = section("What you get").getAllByRole("term").flatMap((term) => term.textContent.split(/, |\./));
    const color = JSON.parse(JSON.stringify(files.get("colors/tailwind-blue-500.json")));
    const palette = await ask("palette").json();
    const fields = [color, color.closest[0], color.contrast, palette, palette.colors[0], palette.pairs[0]].flatMap(Object.keys);
    expect(new Set(documented)).toEqual(new Set(fields));
  });

  it("has its own title, and gives the first one back on the wall", async () => {
    await open();
    expect(document.title).toBe(API_PAGE.title);
    await userEvent.click(screen.getByRole("button", { name: "Compare" }));
    expect(window.location.search).toBe("?view=compare");
    expect(document.title).toBe(HOME_TITLE);
    expect(readFileSync("index.html", "utf8")).toContain(`<title>${HOME_TITLE}</title>`);
  });
});
