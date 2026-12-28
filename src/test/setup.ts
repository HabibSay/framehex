import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// jsdom has no matchMedia, which next-themes and sonner both read
window.matchMedia = (query) =>
  ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  }) as unknown as MediaQueryList;

// Chrome returns a promise: an effect must not pass it on to React
window.scrollTo = (() => Promise.resolve()) as unknown as typeof window.scrollTo;

// Tests never reach the network
window.fetch = async () => new Response(null, { status: 503 });

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});
