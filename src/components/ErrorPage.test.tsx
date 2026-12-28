import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import ErrorPage from "./ErrorPage";

it("says what to do after an error, instead of an empty screen", () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  const Broken = () => {
    throw new Error("broken");
  };
  render(
    <ErrorPage>
      <Broken />
    </ErrorPage>
  );
  expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Reload the page" })).toBeInTheDocument();
});
