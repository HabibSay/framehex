import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { beforeEach, describe, expect, it, vi } from "vitest";

const github = "https://example.com/code";

const getLinks = async (contact: { linkedIn: string; email: string }) => {
  vi.doMock("@/data/author", () => ({ AUTHOR: { name: "Ada", github, ...contact } }));
  const { default: Footer } = await import("./Footer");
  render(<Footer />, { wrapper: MemoryRouter });
  return screen.getAllByRole("link").map((link) => [link.textContent, link.getAttribute("href")]);
};

describe("footer", () => {
  beforeEach(() => vi.resetModules());

  it("names the author and links to every contact", async () => {
    expect(await getLinks({ linkedIn: "https://example.com/in/ada", email: "ada@example.com" })).toEqual([
      ["Ada", github],
      ["API", "/api"],
      ["LinkedIn", "https://example.com/in/ada"],
      ["ada@example.com", "mailto:ada@example.com"],
    ]);
    expect(screen.getByRole("contentinfo")).toHaveTextContent(`© 2025–${new Date().getFullYear()} Developed by Ada`);
  });

  it("leaves out a contact without an address", async () => {
    expect(await getLinks({ linkedIn: "", email: "" })).toEqual([
      ["Ada", github],
      ["API", "/api"],
    ]);
  });
});
