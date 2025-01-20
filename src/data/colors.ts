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
  // Shadcn UI Colors
  { name: "Slate", hex: "#64748b", category: "neutral", framework: "shadcn" },
  { name: "Stone", hex: "#78716c", category: "neutral", framework: "shadcn" },
  { name: "Red", hex: "#ef4444", category: "primary", framework: "shadcn" },
  { name: "Rose", hex: "#f43f5e", category: "primary", framework: "shadcn" },
  
  // Material UI Colors
  { name: "Primary Blue", hex: "#1976d2", category: "primary", framework: "material" },
  { name: "Secondary Purple", hex: "#9c27b0", category: "primary", framework: "material" },
  { name: "Error Red", hex: "#d32f2f", category: "feedback", framework: "material" },
  { name: "Warning Orange", hex: "#ed6c02", category: "feedback", framework: "material" },
  { name: "Success Green", hex: "#2e7d32", category: "feedback", framework: "material" },
  
  // Chakra UI Colors
  { name: "Teal 500", hex: "#319795", category: "primary", framework: "chakra" },
  { name: "Purple 500", hex: "#805ad5", category: "primary", framework: "chakra" },
  { name: "Pink 500", hex: "#d53f8c", category: "primary", framework: "chakra" },
  { name: "Blue 500", hex: "#3182ce", category: "primary", framework: "chakra" },
  { name: "Green 500", hex: "#38a169", category: "primary", framework: "chakra" },
  
  // Tailwind Colors
  { name: "Sky", hex: "#0ea5e9", category: "primary", framework: "tailwind" },
  { name: "Emerald", hex: "#10b981", category: "primary", framework: "tailwind" },
  { name: "Violet", hex: "#8b5cf6", category: "primary", framework: "tailwind" },
  { name: "Rose", hex: "#f43f5e", category: "primary", framework: "tailwind" },
  { name: "Amber", hex: "#f59e0b", category: "primary", framework: "tailwind" },
  
  // Radix Colors
  { name: "Blue 9", hex: "#1c7ed6", category: "primary", framework: "radix" },
  { name: "Green 9", hex: "#37b24d", category: "primary", framework: "radix" },
  { name: "Purple 9", hex: "#7048e8", category: "primary", framework: "radix" },
  { name: "Red 9", hex: "#e03131", category: "primary", framework: "radix" },
  { name: "Yellow 9", hex: "#f08c00", category: "primary", framework: "radix" },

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

  // Fluent UI Colors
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