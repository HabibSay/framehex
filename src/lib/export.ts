import { getColorId, type ColorData } from "@/data/colors";
import { getCssVariableName } from "@/lib/color";

export const EXPORT_FORMATS = [
  { id: "css", label: "CSS" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "json", label: "JSON" },
] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number]["id"];

export const exportPalette = (colors: ColorData[], format: ExportFormat) => {
  switch (format) {
    case "tailwind":
      return `@theme {\n${colors.map((c) => `  --color-${getColorId(c)}: ${c.hex};`).join("\n")}\n}`;
    case "json":
      return JSON.stringify(Object.fromEntries(colors.map((c) => [getColorId(c), c.hex])), null, 2);
    default:
      return `:root {\n${colors.map((c) => `  ${getCssVariableName(c)}: ${c.hex};`).join("\n")}\n}`;
  }
};
