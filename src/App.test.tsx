import { readFileSync } from "node:fs";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { colors, frameworks } from "./data/colors";
import { LOGO_CENTER } from "./lib/logo";

const frameworkCount = frameworks.length - 1;
const fullTitle = `${colors.length.toLocaleString("en-US")} colors from ${frameworkCount} frameworks`;

const open = (url: string) => {
  window.history.replaceState(null, "", url);
  return render(<App />);
};
const title = () => screen.getByRole("heading", { level: 1 }).textContent;
const listTitle = () => within(screen.getByRole("region", { name: "Shades" })).getByRole("heading", { level: 2 }).textContent;
const familyNames = () =>
  within(screen.getByRole("region", { name: "Shades" }))
    .queryAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent.trim());
const panel = () => within(screen.getByRole("complementary", { name: "Selected color" }));
const selectedName = () => panel().getByRole("heading", { level: 2 }).textContent;
const palette = () => within(screen.getByRole("region", { name: "My palette" }));
const wall = () => within(screen.getByRole("group", { name: "Color wall" }));
const search = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });
const click = (name: string | RegExp) => userEvent.click(screen.getByRole("button", { name }));
const params = () => Object.fromEntries(new URLSearchParams(window.location.search));

describe("browsing", () => {
  it("starts with every color, one selected, and the families of its zone", () => {
    open("/");
    expect(title()).toBe(fullTitle);
    expect(selectedName()).toBe("Blue 500");
    expect(listTitle()).toMatch(/^Blue, \d+ families$/);
    expect(wall().getByRole("button", { name: "Blue" })).toHaveAttribute("aria-pressed", "true");
  });

  it("opens the families of a color name", async () => {
    open("/");
    await userEvent.click(wall().getByRole("button", { name: "Pink" }));
    expect(listTitle()).toMatch(/^Pink, \d+ families$/);
    expect(familyNames()).toContain("Pink Tailwind CSS");
    expect(params()).toEqual({ zone: "pink" });
  });

  it("selects a shade without moving its family", async () => {
    open("/");
    const before = familyNames();
    await click("Sky 300, Tailwind CSS, #74d4ff");
    expect(selectedName()).toBe("Sky 300");
    expect(familyNames()).toEqual(before);
    expect(params()).toEqual({ color: "tailwind-sky-300" });
  });

  it("moves on the wall with the arrow keys, and the list follows", async () => {
    open("/");
    const marked = wall().getByRole("button", { name: /^Blue 500, Tailwind CSS/ });
    marked.focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(selectedName()).not.toBe("Blue 500");
    expect(document.activeElement).toHaveAttribute("tabindex", "0");
    expect(document.activeElement).toHaveAccessibleName(new RegExp(`^${selectedName()}, `));
    const [first] = within(screen.getByRole("region", { name: "Shades" })).getAllByRole("button", { pressed: true });
    expect(first).toHaveAccessibleName(new RegExp(`^${selectedName()}, `));
  });

  it("shows one framework at a time, with its documentation", async () => {
    open("/");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Framework" }), "Radix UI");
    expect(title()).toBe(`${colors.filter(({ framework }) => framework === "radix").length} Radix UI colors`);
    expect(listTitle()).toBe("31 families");
    expect(screen.getByRole("link", { name: "Official documentation" })).toHaveAttribute(
      "href",
      "https://www.radix-ui.com/colors"
    );
    await userEvent.click(wall().getByRole("button", { name: "Brown" }));
    expect(familyNames()).toEqual(["Bronze", "Gold", "Brown"]);
    await click("Show every family");
    expect(listTitle()).toBe("31 families");
  });

  it("shows long lists in two steps", async () => {
    open("/?zone=gray");
    expect(familyNames()).toHaveLength(30);
    await click(/^Show all \d+ families$/);
    expect(familyNames().length).toBeGreaterThan(30);
  });
});

describe("search", () => {
  it("filters by name, in the current framework or everywhere", () => {
    open("/?framework=mantine");
    search("teal");
    expect(title()).toBe("10 colors matching “teal” in Mantine");
    expect(familyNames()).toEqual(["Teal"]);
    expect(params()).toEqual({ framework: "mantine", q: "teal" });
  });

  it("says what to do when nothing matches", () => {
    open("/?framework=mantine");
    search("no such color");
    expect(screen.getByText(/Choose “All \d+ frameworks” to search everywhere, or paste a HEX code/)).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "Color wall" })).not.toBeInTheDocument();
  });

  it("selects a typed HEX code and finds the closest colors", () => {
    open("/");
    search("#2b7ffe");
    expect(title()).toBe(fullTitle);
    expect(selectedName()).toBe("#2b7ffe");
    expect(panel().getByText("Your color")).toBeInTheDocument();
    expect(panel().getByRole("button", { name: /^Blue 500 ?Tailwind CSS/ })).toBeInTheDocument();
    expect(params()).toEqual({ q: "#2b7ffe", color: "custom-2b7ffe" });
  });
});

describe("compare", () => {
  it("shows the closest color of every framework", async () => {
    open("/?color=tailwind-red-500");
    await click(`Compare all ${frameworkCount} frameworks`);
    expect(title()).toBe(`Red 500 in ${frameworkCount} frameworks`);
    expect(screen.getAllByRole("heading", { level: 2 }).map((heading) => heading.textContent)).toContain("Tocas UI");
    expect(params()).toEqual({ color: "tailwind-red-500", view: "compare" });
  });

  it("goes back to the wall for a name, not for a HEX code", () => {
    open("/?view=compare");
    search("#ff5722");
    expect(title()).toBe(`#ff5722 in ${frameworkCount} frameworks`);
    search("teal");
    expect(title()).toMatch(/^\d+ colors matching “teal”$/);
  });
});

describe("the URL", () => {
  it("restores a whole view", () => {
    open("/?framework=carbon&zone=gray&color=carbon-cool-gray-50");
    expect(title()).toMatch(/^\d+ IBM Carbon colors$/);
    expect(selectedName()).toBe("Cool Gray 50");
    expect(familyNames()[0]).toBe("Cool Gray");
  });

  it("ignores values that do not exist", () => {
    open("/?framework=nope&zone=nope&color=nope&view=nope");
    expect(title()).toBe(fullTitle);
    expect(selectedName()).toBe("Blue 500");
  });

  it("keeps the color of the logo, whatever the selected color", () => {
    open("/?color=tailwind-pink-500");
    const getFill = () => screen.getByRole("banner").querySelector("svg rect").getAttribute("fill");
    expect(getFill()).toBe(LOGO_CENTER.fill);
    search("#123456");
    expect(getFill()).toBe(LOGO_CENTER.fill);
    expect(readFileSync("public/favicon.svg", "utf8")).toContain(`fill="${LOGO_CENTER.fill}"`);
  });

  it("goes to the page of the API and back with the menu", async () => {
    open("/?color=tailwind-pink-500");
    const menu = () => within(screen.getByRole("navigation", { name: "Main" }));
    expect(menu().getByRole("link", { name: "API" })).not.toHaveAttribute("aria-current");
    await userEvent.click(menu().getByRole("link", { name: "API" }));
    await screen.findByRole("heading", { level: 1, name: "Color API" }, { timeout: 5000 });
    expect(menu().getByRole("link", { name: "API" })).toHaveAttribute("aria-current", "page");
    expect(menu().queryByRole("button", { pressed: true })).toBeNull();
    // Even after a second click on the same item
    await userEvent.click(menu().getByRole("link", { name: "API" }));
    await userEvent.click(menu().getByRole("button", { name: "Compare" }));
    expect(menu().getByRole("button", { name: "Compare" })).toHaveAttribute("aria-pressed", "true");
    expect(params()).toEqual({ color: "tailwind-pink-500", view: "compare" });
  });

  it("shows a page for unknown addresses", async () => {
    open("/nope");
    expect(title()).toBe("Page not found");
    await userEvent.click(screen.getByRole("link", { name: "Back to FrameHex" }));
    expect(title()).toBe(fullTitle);
  });
});

describe("copying", () => {
  it("copies a code and confirms it", async () => {
    const user = userEvent.setup();
    open("/");
    await user.click(screen.getByRole("button", { name: "Copy RGB rgb(43 127 255)" }));
    expect(await navigator.clipboard.readText()).toBe("rgb(43 127 255)");
    expect(panel().getAllByText("Copied").length).toBeGreaterThan(0);
  });

  it("explains a refusal instead of confirming", async () => {
    const user = userEvent.setup();
    open("/");
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    await user.click(screen.getByRole("button", { name: "Copy HEX #2b7fff" }));
    expect(await screen.findByText(/Copy #2b7fff manually/)).toBeInTheDocument();
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
  });
});

describe("my palette", () => {
  it("keeps colors after a reload, newest first, and exports them", async () => {
    const user = userEvent.setup();
    const { unmount } = open("/");
    await user.click(screen.getByRole("button", { name: "Add to my palette" }));
    search("#ff5722");
    await user.click(screen.getByRole("button", { name: "Add to my palette" }));
    unmount();

    open("/");
    expect(palette().getAllByRole("listitem").map((item) => item.textContent)).toEqual(["#ff5722", "Blue 500"]);
    await user.click(screen.getByRole("button", { name: "Copy my palette as CSS" }));
    expect(await navigator.clipboard.readText()).toBe(
      ":root {\n  --custom-ff5722: #ff5722;\n  --tailwind-blue-500: #2b7fff;\n}"
    );
  });

  it("empties from outside the list, which scrolls", async () => {
    localStorage.setItem("favorite-colors", JSON.stringify(["tailwind-red-500", "tailwind-blue-500"]));
    open("/");
    expect(within(palette().getByRole("list")).queryByRole("button", { name: "Remove all" })).toBeNull();
    await click("Remove all");
    expect(palette().queryAllByRole("listitem")).toEqual([]);
  });

  it("removes one color or all of them", async () => {
    localStorage.setItem("favorite-colors", JSON.stringify(["tailwind-red-500", "tailwind-blue-500", "gone", 3]));
    open("/");
    await click("Remove Red 500, Tailwind CSS, from my palette");
    expect(palette().getAllByRole("listitem")).toHaveLength(1);
    await click("Remove from my palette");
    expect(palette().getByText(/^Choose a color/)).toBeInTheDocument();
    expect(localStorage.getItem("favorite-colors")).toBe("[]");
  });

  it("starts empty when the saved palette cannot be read", () => {
    localStorage.setItem("favorite-colors", "{broken");
    open("/");
    expect(palette().queryAllByRole("listitem")).toEqual([]);
  });
});

describe("the page of my palette", () => {
  const POOL = ["tailwind-sky-50", "tailwind-blue-950", "carbon-blue-60", "mantine-yellow-4", "radix-tomato-9"];
  const save = (ids: string[]) => localStorage.setItem("favorite-colors", JSON.stringify(ids));
  const saved = () => JSON.parse(localStorage.getItem("favorite-colors"));
  // Loaded on demand, so the first test has to wait for it
  const openPalette = async (search = "") => {
    const page = open(`/?view=palette${search}`);
    await screen.findByRole("button", { name: "Generate" }, { timeout: 5000 });
    return page;
  };
  const tiles = () =>
    within(screen.getByRole("list", { name: "Colors" }))
      .getAllByRole("heading", { level: 2 })
      .map((heading) => heading.textContent);
  const code = () => screen.getByLabelText("Code").textContent;

  it("opens from the palette bar, with a role for each color", async () => {
    save(POOL);
    open("/");
    await click("See it in use");
    expect(await screen.findByRole("heading", { level: 1, name: "My palette" })).toBeInTheDocument();
    expect(tiles().slice(0, 3)).toEqual(["Sky 50", "Blue 950", "Blue 60"]);
    expect(screen.getByText("3 of 10 pairs pass")).toBeInTheDocument();
    expect(screen.queryByRole("complementary", { name: "Selected color" })).not.toBeInTheDocument();
    expect(params()).toEqual({ view: "palette" });
  });

  it("exchanges two roles and remembers them", async () => {
    save(POOL);
    const { unmount } = await openPalette();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Role of Sky 50, Tailwind CSS" }), "Text");
    expect(tiles().slice(0, 2)).toEqual(["Blue 950", "Sky 50"]);
    unmount();
    await openPalette();
    expect(tiles().slice(0, 2)).toEqual(["Blue 950", "Sky 50"]);
  });

  it("gives a new color the next role, without moving the others", async () => {
    save(POOL.slice(0, 3));
    const { unmount } = await openPalette();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Role of Sky 50, Tailwind CSS" }), "Text");
    const before = tiles();
    unmount();
    open("/?color=radix-tomato-9");
    await click("Add to my palette");
    await click("My palette");
    await screen.findByRole("button", { name: "Generate" });
    expect(tiles()).toEqual([...before, "Tomato 9"]);
  });

  it("replaces a shade to make a pair readable", async () => {
    save(["mantine-yellow-4", "radix-tomato-9"]);
    await openPalette();
    expect(screen.getByText("0 of 1 pairs pass")).toBeInTheDocument();
    await click("Use Tomato 12 in place of Tomato 9, to pass AA");
    expect(screen.getByText("1 of 1 pairs pass")).toBeInTheDocument();
    expect(saved()).toContain("radix-tomato-12");
    expect(saved()).not.toContain("radix-tomato-9");
  });

  it("shows the code in every format, and copies it", async () => {
    save(POOL);
    const user = userEvent.setup();
    await openPalette();
    await user.click(screen.getByRole("button", { name: "SCSS" }));
    expect(code()).toMatch(/^\$tailwind-sky-50: #f0f9ff;/);
    await user.click(screen.getByRole("button", { name: "Copy the code" }));
    expect(await navigator.clipboard.readText()).toBe(code());
  });

  it("shares a link that opens the same palette", async () => {
    save(POOL);
    const user = userEvent.setup();
    const { unmount } = await openPalette();
    const before = tiles();
    await user.click(screen.getByRole("button", { name: "Copy the link" }));
    const link = new URL(await navigator.clipboard.readText());
    unmount();
    localStorage.clear();
    await openPalette(`&colors=${link.searchParams.get("colors")}`);
    expect(tiles()).toEqual(before);
  });

  it("never touches the saved palette when a link is opened, until the visitor asks for it", async () => {
    save(["tailwind-red-500"]);
    await openPalette(`&colors=${POOL.join()},nope,${POOL[0]}`);
    expect(title()).toBe("Unsaved palette");
    expect(tiles()).toHaveLength(5);
    await click("Remove Tomato 9, Radix UI");
    expect(tiles()).toHaveLength(4);
    expect(saved()).toEqual(["tailwind-red-500"]);
    await click("Replace my palette");
    expect(title()).toBe("My palette");
    expect(tiles()).toHaveLength(4);
    expect(saved()).toEqual(POOL.slice(0, 4));
    expect(params()).toEqual({ view: "palette" });
  });

  it("generates colors around the locked ones, and goes back with the browser", async () => {
    await openPalette(`&colors=${POOL.join()}`);
    await click("Lock Blue 60, IBM Carbon");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Generate from" }), "Radix UI");
    await click("Generate");
    expect(tiles()[2]).toBe("Blue 60");
    expect(tiles()).toHaveLength(5);
    const ids = params().colors.split(",");
    expect(ids.filter((id) => id.startsWith("radix-"))).toHaveLength(4);
    expect(screen.getByRole("button", { name: "Lock Blue 60, IBM Carbon" })).toHaveAttribute("aria-pressed", "true");
    window.history.back();
    await waitFor(() => expect(params().colors).toBe(POOL.join()));
  });

  it("starts from a generated palette when there is none", async () => {
    open("/");
    await click("Generate a palette");
    await screen.findByRole("button", { name: "Keep this palette" });
    const generated = tiles();
    expect(generated).toHaveLength(5);
    await click("Keep this palette");
    expect(title()).toBe("My palette");
    expect(tiles()).toEqual(generated);
    expect(saved()).toHaveLength(5);
  });

  it("explains itself with no color, and with one", async () => {
    const { unmount } = await openPalette();
    expect(screen.getByText(/^Generate one from the official shades/)).toBeInTheDocument();
    unmount();
    save(["tailwind-red-500"]);
    await openPalette();
    expect(screen.getByText(/^Lock this color/)).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "See it in use" })).not.toBeInTheDocument();
    await click("Choose on the wall");
    expect(title()).toBe(fullTitle);
  });

  it("keeps the colors that have no role in the code only", async () => {
    await openPalette(`&colors=${POOL.join()},tailwind-gray-500,custom-ff5722`);
    expect(tiles()).toHaveLength(7);
    expect(screen.getByText(/^3 of 10/)).toBeInTheDocument();
    expect(code()).toContain("--custom-ff5722: #ff5722;");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Role of #ff5722, Your color" }), "Main");
    expect(tiles()[2]).toBe("#ff5722");
    expect(tiles()[6]).toBe("Blue 60");
  });

  it("writes the name on the three images", async () => {
    save(POOL);
    await openPalette();
    fireEvent.change(screen.getByRole("textbox", { name: "Name on the image" }), { target: { value: "Pool day" } });
    const images = within(screen.getByRole("group", { name: "Style of the image" }));
    expect(images.getAllByText("Pool day")).toHaveLength(3);
    // The pool belongs to the examples: an image to share only shows the palette
    expect(images.getAllByRole("button").map((button) => button.getAttribute("aria-label"))).toEqual([
      "Wall image",
      "Stack image",
      "Mosaic image",
    ]);
    await click("Stack image");
    expect(images.getByRole("button", { pressed: true })).toHaveAccessibleName("Stack image");
  });

  it("keeps a long name on one line on the three images", async () => {
    await openPalette("&colors=uswds-indigo-cool-vivid-80,tailwind-sky-50");
    const images = within(screen.getByRole("group", { name: "Style of the image" }));
    expect(images.getAllByText("Indigo Cool Vivid 80")).toHaveLength(3);
    // One size for all the names of the stack
    const stack = within(screen.getByRole("button", { name: "Stack image" }));
    const size = (name: string) => stack.getByText(name).getAttribute("font-size");
    expect(size("Indigo Cool Vivid 80")).toBe(size("Sky 50"));
  });

  it("explains when the image cannot be created", async () => {
    save(POOL);
    // jsdom draws no image
    vi.stubGlobal("Image", class { decode = () => Promise.reject(new Error("no image")); });
    await openPalette();
    await click("Download the image");
    expect(await screen.findByText("Could not create the image")).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it("leaves for the wall when a color is searched", async () => {
    await openPalette(`&colors=${POOL.join()}`);
    fireEvent.change(screen.getByRole("textbox", { name: "Color name or HEX code" }), { target: { value: "teal" } });
    expect(title()).toMatch(/^\d+ colors matching “teal”$/);
    expect(params()).toEqual({ q: "teal" });
  });
});

describe("dark mode", () => {
  it("switches and stays", async () => {
    const { unmount } = open("/");
    await click("Switch to dark mode");
    expect(document.documentElement).toHaveClass("dark");
    unmount();
    open("/");
    expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
  });
});
