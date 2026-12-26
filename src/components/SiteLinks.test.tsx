import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const SOURCE_URL = "https://example.com/code";

const open = async (SUPPORT_URL: string) => {
  vi.doMock("@/data/links", () => ({ SOURCE_URL, SUPPORT_URL }));
  const { default: SiteLinks } = await import("./SiteLinks");
  render(<SiteLinks />);
};

describe("site links", () => {
  beforeEach(() => vi.resetModules());

  it("shows no way to give before there is one", async () => {
    await open("");
    expect(screen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([SOURCE_URL]);
  });

  it("links to the page where visitors can give", async () => {
    await open("https://example.com/give");
    expect(screen.getByRole("link", { name: "Support it" })).toHaveAttribute("href", "https://example.com/give");
  });
});
