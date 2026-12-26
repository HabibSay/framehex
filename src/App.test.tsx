import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import App from "./App";

const open = (url: string) => {
  window.history.replaceState(null, "", url);
  return render(<App />);
};
const cardNames = () => screen.queryAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
const groupNames = () => screen.queryAllByRole("heading", { level: 2 }).map((heading) => heading.textContent);
const search = (value: string) => fireEvent.change(screen.getByRole("textbox"), { target: { value } });

describe("home page", () => {
  it("starts with 20 random colors and keeps them when loading more", async () => {
    open("/");
    const first = cardNames();
    expect(first).toHaveLength(20);
    expect(groupNames()).toEqual(["Random Colors"]);
    await userEvent.click(screen.getByRole("button", { name: "Load More Colors" }));
    expect(cardNames()).toHaveLength(40);
    expect(cardNames().slice(0, 20)).toEqual(first);
  });

  it("searches every framework and keeps the search in the URL", () => {
    open("/");
    search("rose");
    expect(groupNames()).toEqual(["Results"]);
    expect(cardNames().length).toBeGreaterThan(0);
    expect(cardNames().every((name) => name.includes("Rose"))).toBe(true);
    expect(window.location.search).toBe("?q=rose");
    search("no such color");
    expect(screen.getByText("No colors found matching your search.")).toBeInTheDocument();
  });

  it("finds the closest colors to a HEX code", () => {
    open("/?framework=tailwind");
    search("#2b7fff");
    expect(groupNames()).toEqual(["Closest to #2b7fff"]);
    expect(cardNames()[0]).toBe("Blue 500");
  });
});

describe("filters in the URL", () => {
  it("restores framework, shade and format", () => {
    open("/?framework=carbon&shade=Cool+Gray&format=rgb");
    expect(groupNames()).toEqual(["Cool Gray"]);
    expect(cardNames()).toHaveLength(10);
    expect(screen.getByRole("button", { name: "Copy rgb(242 244 248)" })).toBeInTheDocument();
  });

  it("ignores values that do not exist", () => {
    open("/?framework=nope&shade=nope&format=nope&view=nope");
    expect(groupNames()).toEqual(["Random Colors"]);
  });

  it("shows the Spectrum theme it is asked for", () => {
    open("/?framework=spectrum&shade=Gray&theme=dark&q=Gray+1000");
    expect(screen.getByRole("button", { name: "Copy #ffffff" })).toBeInTheDocument();
  });
});

describe("compact view", () => {
  it("shows one row per family and opens the details", async () => {
    open("/?framework=mantine&view=compact");
    expect(groupNames()).toHaveLength(14);
    await userEvent.click(screen.getByRole("button", { name: "View details of Blue 6, Mantine" }));
    expect(within(screen.getByRole("dialog")).getByText("--mantine-blue-6: #228be6;")).toBeInTheDocument();
  });
});

describe("favorites", () => {
  it("survive a reload, can be exported, and can be removed", async () => {
    const user = userEvent.setup();
    const { unmount } = open("/?framework=tailwind&shade=Blue");
    await user.click(screen.getByRole("button", { name: "Add Blue 500, Tailwind CSS to favorites" }));
    unmount();

    open("/?favorites=1");
    expect(cardNames()).toEqual(["Blue 500"]);
    await user.click(screen.getByRole("button", { name: "CSS" }));
    expect(await navigator.clipboard.readText()).toBe(":root {\n  --tailwind-blue-500: #2b7fff;\n}");

    await user.click(screen.getByRole("button", { name: "Remove Blue 500, Tailwind CSS from favorites" }));
    expect(screen.getByText(/No favorites yet/)).toBeInTheDocument();
  });

  it("show both Spectrum themes and ignore damaged or outdated storage", () => {
    localStorage.setItem("favorite-colors", '["spectrum-dark-gray-50","spectrum-light-gray-50","gone-blue-1"]');
    const { unmount } = open("/?favorites=1");
    expect(cardNames()).toEqual(["Gray 50", "Gray 50"]);
    unmount();
    localStorage.setItem("favorite-colors", "{not json");
    open("/?favorites=1");
    expect(screen.getByText(/No favorites yet/)).toBeInTheDocument();
  });
});

describe("copying", () => {
  it("confirms a copy", async () => {
    const user = userEvent.setup();
    open("/?framework=tailwind&q=blue+500");
    await user.click(screen.getByRole("button", { name: "Copy #2b7fff" }));
    expect(await navigator.clipboard.readText()).toBe("#2b7fff");
    expect(await screen.findByText("Copied to clipboard!")).toBeInTheDocument();
  });

  it("says so when the browser refuses", async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    open("/?framework=tailwind&q=blue+600");
    await user.click(screen.getByRole("button", { name: "Copy #155dfc" }));
    expect(await screen.findByText("Could not copy to the clipboard")).toBeInTheDocument();
    expect(screen.getByText(/Copy #155dfc manually/)).toBeInTheDocument();
  });
});

describe("page", () => {
  it("switches between light and dark mode", async () => {
    open("/");
    await userEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    await waitFor(() => expect(document.documentElement).toHaveClass("dark"));
    await userEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
    await waitFor(() => expect(document.documentElement).not.toHaveClass("dark"));
  });

  it("explains an unknown address", async () => {
    open("/nope");
    await userEvent.click(screen.getByRole("link", { name: "Back to the color bank" }));
    expect(groupNames()).toEqual(["Random Colors"]);
  });
});
