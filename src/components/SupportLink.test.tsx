import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const open = async (SUPPORT_URL: string) => {
  vi.doMock("@/data/links", () => ({ SUPPORT_URL }));
  const { default: SupportLink } = await import("./SupportLink");
  return render(<SupportLink />);
};

describe("support link", () => {
  beforeEach(() => vi.resetModules());

  it("is not there before visitors have a way to give", async () => {
    const { container } = await open("");
    expect(container).toBeEmptyDOMElement();
  });

  it("leads to the page where visitors can give", async () => {
    await open("https://example.com/give");
    expect(screen.getByRole("link", { name: "Support it" })).toHaveAttribute("href", "https://example.com/give");
  });
});
