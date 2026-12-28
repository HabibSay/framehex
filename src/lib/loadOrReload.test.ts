import { afterEach, expect, it, vi } from "vitest";
import { loadOrReload } from "@/lib/loadOrReload";

const fail = () => Promise.reject(new Error("The file is gone"));

afterEach(() => {
  sessionStorage.clear();
  vi.restoreAllMocks();
});

it("reloads the page once when a file is gone, then reports the error", async () => {
  const reload = vi.fn();
  void loadOrReload(fail, reload);
  await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
  await expect(loadOrReload(fail, reload)).rejects.toThrow("The file is gone");
  expect(reload).toHaveBeenCalledTimes(1);
});

it("can reload again after the next update", async () => {
  const reload = vi.fn();
  void loadOrReload(fail, reload);
  await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
  expect(await loadOrReload(() => Promise.resolve("page"), reload)).toBe("page");
  void loadOrReload(fail, reload);
  await vi.waitFor(() => expect(reload).toHaveBeenCalledTimes(2));
});

it("does not reload without a network", async () => {
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false);
  const reload = vi.fn();
  await expect(loadOrReload(fail, reload)).rejects.toThrow();
  expect(reload).not.toHaveBeenCalled();
});
