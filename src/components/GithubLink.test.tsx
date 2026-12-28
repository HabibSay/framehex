import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import GithubLink from "./GithubLink";

const answer = (stars: number) =>
  vi.spyOn(window, "fetch").mockImplementation(async () => Response.json({ stargazers_count: stars }));
const link = () => screen.getByRole("link");

describe("GitHub link", () => {
  beforeEach(() => sessionStorage.clear());

  it("shows the stars of the repository", async () => {
    answer(1234);
    render(<GithubLink />);
    expect(await screen.findByText("1.2K")).toBeInTheDocument();
    expect(link()).toHaveAccessibleName("Source code on GitHub, 1234 stars");
    expect(link()).toHaveAttribute("href", "https://github.com/HabibSay/framehex");
  });

  it("asks for the stars once per visit", async () => {
    const request = answer(1);
    render(<GithubLink />).unmount();
    await vi.waitFor(() => expect(sessionStorage.getItem("github-stars")).toBe("1"));
    render(<GithubLink />);
    expect(link()).toHaveAccessibleName("Source code on GitHub, 1 star");
    expect(request).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["there is no star yet", () => answer(0)],
    ["GitHub refuses", () => vi.spyOn(window, "fetch").mockResolvedValue(new Response("", { status: 403 }))],
    ["the network is down", () => vi.spyOn(window, "fetch").mockRejectedValue(new TypeError("Failed to fetch"))],
  ])("shows only the icon when %s", async (_, setUp) => {
    const request = setUp();
    render(<GithubLink />);
    await vi.waitFor(() => expect(request).toHaveBeenCalled());
    await new Promise((resolve) => setTimeout(resolve));
    expect(link()).toHaveAccessibleName("Source code on GitHub");
    expect(link()).toHaveTextContent("");
  });
});
