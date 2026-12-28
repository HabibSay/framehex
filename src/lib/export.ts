import { getColorId, type ColorData } from "@/data/colors";
import { getCssVariableName } from "@/lib/color";

export const EXPORT_FORMATS = [
  { id: "css", label: "CSS" },
  { id: "tailwind", label: "Tailwind v4" },
  { id: "tailwind3", label: "Tailwind v3" },
  { id: "scss", label: "SCSS" },
  { id: "json", label: "JSON" },
] as const;

export type ExportFormat = (typeof EXPORT_FORMATS)[number]["id"];

export const exportPalette = (colors: ColorData[], format: ExportFormat) => {
  const list = (write: (id: string, color: ColorData) => string) =>
    colors.map((color) => write(getColorId(color), color)).join("\n");

  switch (format) {
    case "tailwind":
      return `@theme {\n${list((id, { hex }) => `  --color-${id}: ${hex};`)}\n}`;
    case "tailwind3":
      return `module.exports = {\n  theme: {\n    extend: {\n      colors: {\n${list(
        (id, { hex }) => `        "${id}": "${hex}",`
      )}\n      },\n    },\n  },\n};`;
    case "scss":
      return list((id, { hex }) => `$${id}: ${hex};`);
    case "json":
      return JSON.stringify(Object.fromEntries(colors.map((c) => [getColorId(c), c.hex])), null, 2);
    default:
      return `:root {\n${list((_, color) => `  ${getCssVariableName(color)}: ${color.hex};`)}\n}`;
  }
};
