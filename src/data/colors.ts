import { shadcnColors } from "./frameworks/shadcn";
import { materialColors } from "./frameworks/material";
import { chakraColors } from "./frameworks/chakra";
import { tailwindColors } from "./frameworks/tailwind";
import { radixColors } from "./frameworks/radix";

export interface ColorData {
  name: string;
  hex: string;
  category: string;
  framework: string;
}

export interface Framework {
  id: string;
  name: string;
  sourceUrl: string;
}

export const colors: ColorData[] = [
  ...shadcnColors,
  ...materialColors,
  ...chakraColors,
  ...tailwindColors,
  ...radixColors,
  
  // Evergreen Colors
  { name: "Blue 500", hex: "#1070ca", category: "primary", framework: "evergreen" },
  { name: "Green 500", hex: "#47b881", category: "primary", framework: "evergreen" },
  { name: "Red 500", hex: "#ec4c47", category: "primary", framework: "evergreen" },
  { name: "Orange 500", hex: "#d9822b", category: "primary", framework: "evergreen" },

  // Hero UI Colors
  { name: "Primary", hex: "#2563eb", category: "primary", framework: "hero" },
  { name: "Success", hex: "#16a34a", category: "feedback", framework: "hero" },
  { name: "Warning", hex: "#d97706", category: "feedback", framework: "hero" },
  { name: "Danger", hex: "#dc2626", category: "feedback", framework: "hero" },

  { name: "Theme Primary", hex: "#0078d4", category: "primary", framework: "fluent" },
  { name: "Theme Light", hex: "#c7e0f4", category: "primary", framework: "fluent" },
  { name: "Theme Dark", hex: "#005a9e", category: "primary", framework: "fluent" },
  { name: "Theme Darker", hex: "#004578", category: "primary", framework: "fluent" },

  // PrimeReact Colors
  { name: "Primary", hex: "#6366F1", category: "primary", framework: "prime" },
  { name: "Success", hex: "#22C55E", category: "feedback", framework: "prime" },
  { name: "Info", hex: "#3B82F6", category: "feedback", framework: "prime" },
  { name: "Warning", hex: "#F59E0B", category: "feedback", framework: "prime" },

  // Open Color
  { name: "Gray 6", hex: "#868e96", category: "neutral", framework: "open" },
  { name: "Blue 6", hex: "#228be6", category: "primary", framework: "open" },
  { name: "Green 6", hex: "#40c057", category: "primary", framework: "open" },
  { name: "Red 6", hex: "#fa5252", category: "primary", framework: "open" },

  // React Spectrum Colors
  { name: "Blue 500", hex: "#378ef0", category: "primary", framework: "spectrum" },
  { name: "Green 500", hex: "#2d9d78", category: "primary", framework: "spectrum" },
  { name: "Red 500", hex: "#e34850", category: "primary", framework: "spectrum" },
  { name: "Purple 500", hex: "#9256d9", category: "primary", framework: "spectrum" },

  // Tocas UI Colors
  { name: "Primary", hex: "#00a0dc", category: "primary", framework: "tocas" },
  { name: "Success", hex: "#52c41a", category: "feedback", framework: "tocas" },
  { name: "Warning", hex: "#faad14", category: "feedback", framework: "tocas" },
  { name: "Error", hex: "#f5222d", category: "feedback", framework: "tocas" },

  // Grommet Colors
  { name: "Brand", hex: "#7D4CDB", category: "primary", framework: "grommet" },
  { name: "Status OK", hex: "#00C781", category: "feedback", framework: "grommet" },
  { name: "Status Warning", hex: "#FFAA15", category: "feedback", framework: "grommet" },
  { name: "Status Error", hex: "#FF4040", category: "feedback", framework: "grommet" }
];

export const frameworks: Framework[] = [
  { id: "all", name: "All Frameworks", sourceUrl: "" },
  { id: "shadcn", name: "shadcn/ui", sourceUrl: "https://ui.shadcn.com/colors" },
  { id: "material", name: "Material UI", sourceUrl: "https://mui.com/material-ui/customization/color/" },
  { id: "chakra", name: "Chakra UI", sourceUrl: "https://www.chakra-ui.com/docs/theming/colors" },
  { id: "tailwind", name: "Tailwind CSS", sourceUrl: "https://tailwindcss.com/docs/customizing-colors" },
  { id: "radix", name: "Radix UI", sourceUrl: "https://www.radix-ui.com/colors" },
  { id: "evergreen", name: "Evergreen", sourceUrl: "https://evergreen.segment.com/foundations/colors" },
  { id: "hero", name: "Hero UI", sourceUrl: "https://www.heroui.com/docs/customization/colors" },
  { id: "fluent", name: "Fluent UI", sourceUrl: "https://react.fluentui.dev/?path=/docs/theme-colors--docs" },
  { id: "prime", name: "PrimeReact", sourceUrl: "https://primereact.org/colors/" },
  { id: "open", name: "Open Color", sourceUrl: "https://yeun.github.io/open-color/" },
  { id: "spectrum", name: "React Spectrum", sourceUrl: "https://react-spectrum.adobe.com/react-spectrum/styling.html#color-values" },
  { id: "tocas", name: "Tocas UI", sourceUrl: "https://tocas-ui.com/5.0/en-us/colors.html" },
  { id: "grommet", name: "Grommet", sourceUrl: "https://v2.grommet.io/color" }
];
