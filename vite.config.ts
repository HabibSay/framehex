import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { copyFileSync } from "fs";
import path from "path";
import { apiPlugin } from "./scripts/vite-api.ts";

// Full address of the site, for search engines and link previews
process.env.VITE_SITE_URL ??= "https://framehex.pages.dev";

// Hosts serve this file for unknown addresses: the app then shows its own page
const notFoundPage: Plugin = {
  name: "not-found-page",
  writeBundle: ({ dir = "dist" }) => copyFileSync(path.join(dir, "index.html"), path.join(dir, "404.html")),
};

// https://vitejs.dev/config/
export default defineConfig({
  // Set when the site is not at the root of its domain, such as "/framehex"
  base: `${process.env.BASE_PATH ?? ""}/`,
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), notFoundPage, apiPlugin],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
});
