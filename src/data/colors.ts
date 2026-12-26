
import { materialColors } from "./frameworks/material";
import { chakraColors } from "./frameworks/chakra";
import { tailwindColors } from "./frameworks/tailwind";
import { radixColors } from "./frameworks/radix";
import { primeColors } from "./frameworks/prime";
import { openColors } from "./frameworks/open";
import { spectrumColors } from "./frameworks/spectrum";
import { antdColors } from "./frameworks/antd";
import { bootstrapColors } from "./frameworks/bootstrap";
import { carbonColors } from "./frameworks/carbon";
import { mantineColors } from "./frameworks/mantine";
import { tocasColors } from "./frameworks/tocas";
import { primerColors } from "./frameworks/primer";
import { uswdsColors } from "./frameworks/uswds";
import { angularColors } from "./frameworks/angular";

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

// "Deep Purple A100" -> "Deep Purple", "Cool Gray 50" -> "Cool Gray", "Black" -> "Black"
export const getColorFamily = (name: string) => name.replace(/ A?\d+$/, "");

/** A color typed by the visitor, as opposed to one from the bank */
export const CUSTOM_FRAMEWORK = "custom";

/** Unique and stable: "tailwind-blue-500", "spectrum-dark-blue-500", "custom-3b82f6" */
export const getColorId = ({ framework, category, name, hex }: ColorData) => {
  if (framework === CUSTOM_FRAMEWORK) return `custom-${hex.slice(1)}`;
  const theme = category.includes("/") ? `${category.split("/")[0]}-` : "";
  return `${framework}-${theme}${name}`.toLowerCase().replace(/ /g, "-");
};

export const colors: ColorData[] = [
  ...materialColors,
  ...chakraColors,
  ...tailwindColors,
  ...radixColors,
  ...primeColors,
  ...openColors,
  ...spectrumColors,
  ...antdColors,
  ...bootstrapColors,
  ...carbonColors,
  ...mantineColors,
  ...tocasColors,
  ...primerColors,
  ...uswdsColors,
  ...angularColors,
];

export const frameworks: Framework[] = [
  { id: "all", name: "All Frameworks", sourceUrl: "" },
  { id: "tailwind", name: "Tailwind CSS", sourceUrl: "https://tailwindcss.com/docs/colors" },
  { id: "material", name: "Material UI", sourceUrl: "https://mui.com/material-ui/customization/color/" },
  { id: "angular", name: "Angular Material", sourceUrl: "https://material.angular.dev/guide/theming" },
  { id: "chakra", name: "Chakra UI", sourceUrl: "https://www.chakra-ui.com/docs/theming/colors" },
  { id: "radix", name: "Radix UI", sourceUrl: "https://www.radix-ui.com/colors" },
  { id: "prime", name: "PrimeReact", sourceUrl: "https://primereact.dev/docs/styled/guides/theming/styled" },
  { id: "open", name: "Open Color", sourceUrl: "https://yeun.github.io/open-color/" },
  { id: "spectrum", name: "React Spectrum", sourceUrl: "https://react-spectrum.adobe.com/style-macro" },
  { id: "antd", name: "Ant Design", sourceUrl: "https://ant.design/docs/spec/colors" },
  { id: "bootstrap", name: "Bootstrap", sourceUrl: "https://getbootstrap.com/docs/5.3/customize/color/" },
  { id: "carbon", name: "IBM Carbon", sourceUrl: "https://www.carbondesignsystem.com/building-blocks/foundations/color/overview" },
  { id: "primer", name: "GitHub Primer", sourceUrl: "https://primer.style/product/getting-started/foundations/color-usage/" },
  { id: "mantine", name: "Mantine", sourceUrl: "https://mantine.dev/theming/colors/" },
  { id: "tocas", name: "Tocas UI", sourceUrl: "https://tocas-ui.com/5.0/en-us/colors.html" },
  { id: "uswds", name: "USWDS", sourceUrl: "https://designsystem.digital.gov/design-tokens/color/system-tokens/" },
];

export const getFrameworkName = (id: string) =>
  id === CUSTOM_FRAMEWORK ? "Your color" : (frameworks.find((framework) => framework.id === id)?.name ?? id);

