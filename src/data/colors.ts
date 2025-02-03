import { materialColors } from "./frameworks/material";
import { chakraColors } from "./frameworks/chakra";
import { tailwindColors } from "./frameworks/tailwind";
import { radixColors } from "./frameworks/radix";
import { fluentColors } from "./frameworks/fluent";
import { primeColors } from "./frameworks/prime";
import { openColors } from "./frameworks/open";
import { spectrumColors } from "./frameworks/spectrum";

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
  ...materialColors,
  ...chakraColors,
  ...tailwindColors,
  ...radixColors,
  ...fluentColors,
  ...primeColors,
  ...openColors,
  ...spectrumColors,
  
  // Tocas UI Colors - Light Gray
  { name: "Light Gray 50", hex: "#ffffff", category: "neutral", framework: "tocas" },
  { name: "Light Gray 75", hex: "#fafafa", category: "neutral", framework: "tocas" },
  { name: "Light Gray 100", hex: "#f2f2f2", category: "neutral", framework: "tocas" },
  { name: "Light Gray 200", hex: "#eeeeee", category: "neutral", framework: "tocas" },
  { name: "Light Gray 300", hex: "#e1e1e1", category: "neutral", framework: "tocas" },
  { name: "Light Gray 400", hex: "#d7d7d7", category: "neutral", framework: "tocas" },
  { name: "Light Gray 500", hex: "#767676", category: "neutral", framework: "tocas" },
  { name: "Light Gray 600", hex: "#5a5a5a", category: "neutral", framework: "tocas" },
  { name: "Light Gray 700", hex: "#464646", category: "neutral", framework: "tocas" },
  { name: "Light Gray 800", hex: "#373737", category: "neutral", framework: "tocas" },
  { name: "Light Gray 900", hex: "#303030", category: "neutral", framework: "tocas" },

  // Tocas UI Colors - Dark Gray
  { name: "Dark Gray 50", hex: "#272727", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 75", hex: "#2f2f2f", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 100", hex: "#333333", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 200", hex: "#383838", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 300", hex: "#474747", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 400", hex: "#5c5c5c", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 500", hex: "#bdbdbd", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 600", hex: "#e5e5e5", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 700", hex: "#e9e9e9", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 800", hex: "#eeeeee", category: "neutral", framework: "tocas" },
  { name: "Dark Gray 900", hex: "#ffffff", category: "neutral", framework: "tocas" },

  // Tocas UI Colors - Primary
  { name: "Primary 400", hex: "#40a9ff", category: "primary", framework: "tocas" },
  { name: "Primary 500", hex: "#1890ff", category: "primary", framework: "tocas" },
  { name: "Primary 600", hex: "#096dd9", category: "primary", framework: "tocas" },
  { name: "Primary 700", hex: "#0050b3", category: "primary", framework: "tocas" },
  { name: "Primary 800", hex: "#003a8c", category: "primary", framework: "tocas" },
  { name: "Primary 900", hex: "#002766", category: "primary", framework: "tocas" },

  // Tocas UI Colors - Warning
  { name: "Warning 400", hex: "#ffec3d", category: "feedback", framework: "tocas" },
  { name: "Warning 500", hex: "#fadb14", category: "feedback", framework: "tocas" },
  { name: "Warning 600", hex: "#d4b106", category: "feedback", framework: "tocas" },
  { name: "Warning 700", hex: "#ad8b00", category: "feedback", framework: "tocas" },
  { name: "Warning 800", hex: "#876800", category: "feedback", framework: "tocas" },
  { name: "Warning 900", hex: "#614700", category: "feedback", framework: "tocas" },

  // Tocas UI Colors - Positive
  { name: "Positive 400", hex: "#73d13d", category: "feedback", framework: "tocas" },
  { name: "Positive 500", hex: "#52c41a", category: "feedback", framework: "tocas" },
  { name: "Positive 600", hex: "#389e0d", category: "feedback", framework: "tocas" },
  { name: "Positive 700", hex: "#237804", category: "feedback", framework: "tocas" },
  { name: "Positive 800", hex: "#135200", category: "feedback", framework: "tocas" },
  { name: "Positive 900", hex: "#092b00", category: "feedback", framework: "tocas" },

  // Tocas UI Colors - Negative
  { name: "Negative 400", hex: "#ff4d4f", category: "feedback", framework: "tocas" },
  { name: "Negative 500", hex: "#f5222d", category: "feedback", framework: "tocas" },
  { name: "Negative 600", hex: "#cf1322", category: "feedback", framework: "tocas" },
  { name: "Negative 700", hex: "#a8071a", category: "feedback", framework: "tocas" },
  { name: "Negative 800", hex: "#820014", category: "feedback", framework: "tocas" },
  { name: "Negative 900", hex: "#5c0011", category: "feedback", framework: "tocas" }
];

export const frameworks: Framework[] = [
  { id: "all", name: "All Frameworks", sourceUrl: "" },
  { id: "tailwind", name: "Tailwind CSS", sourceUrl: "https://tailwindcss.com/docs/customizing-colors" },
  { id: "material", name: "Material UI", sourceUrl: "https://mui.com/material-ui/customization/color/" },
  { id: "chakra", name: "Chakra UI", sourceUrl: "https://www.chakra-ui.com/docs/theming/colors" },
  { id: "radix", name: "Radix UI", sourceUrl: "https://www.radix-ui.com/colors" },
  { id: "fluent", name: "Fluent UI", sourceUrl: "https://react.fluentui.dev/?path=/docs/theme-colors--docs" },
  { id: "prime", name: "PrimeReact", sourceUrl: "https://primereact.org/colors/" },
  { id: "open", name: "Open Color", sourceUrl: "https://yeun.github.io/open-color/" },
  { id: "spectrum", name: "React Spectrum", sourceUrl: "https://react-spectrum.adobe.com/react-spectrum/styling.html#color-values" },
  { id: "tocas", name: "Tocas UI", sourceUrl: "https://tocas-ui.com/5.0/en-us/colors.html" },
  { id: "grommet", name: "Grommet", sourceUrl: "https://v2.grommet.io/color" }
];