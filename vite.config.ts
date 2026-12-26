import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

// Full address of the site, set when it is deployed. Empty, link previews get a relative image
process.env.VITE_SITE_URL ??= "";

// https://vitejs.dev/config/
export default defineConfig({
  // Set when the site is not at the root of its domain, as on GitHub Pages: "/color-harmony-library"
  base: `${process.env.BASE_PATH ?? ""}/`,
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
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
