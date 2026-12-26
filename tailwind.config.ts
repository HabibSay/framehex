import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // From here on, the selected color gets its own column
      screens: { desk: "1024px" },
      fontFamily: { sans: ["Archivo", "Arial", "sans-serif"] },
      // Pure greys only: a tinted interface would distort how the colors look
      colors: {
        ground: "var(--ground)",
        field: "var(--field)",
        ink: "var(--ink)",
      },
    },
  },
  plugins: [],
} satisfies Config;
