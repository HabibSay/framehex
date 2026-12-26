import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "./App";
import { colors, frameworks } from "./data/colors";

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

  it("shows the selected color in the logo of the browser tab", async () => {
    const icon = document.head.appendChild(document.createElement("link"));
    icon.rel = "icon";
    icon.type = "image/svg+xml";
    const { unmount } = open("/?color=tailwind-pink-500");
    expect(decodeURIComponent(icon.href)).toContain('fill="#f6339a"');
    search("#123456");
    expect(decodeURIComponent(icon.href)).toContain('fill="#123456"');
    unmount();
    icon.remove();
  });

  it("shows a page for unknown addresses", async () => {
    open("/nope");
    expect(title()).toBe("Page not found");
    await userEvent.click(screen.getByRole("link", { name: "Back to Huewall" }));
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
