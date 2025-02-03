import { ColorData } from "../colors";

// Light theme colors
const lightColors: ColorData[] = [
  // Gray
  { name: "Gray 50", hex: "#fff", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 75", hex: "#fdfdfd", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 100", hex: "#f8f8f8", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 200", hex: "#e6e6e6", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 300", hex: "#d5d5d5", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 400", hex: "#b1b1b1", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 500", hex: "#909090", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 600", hex: "#6d6d6d", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 700", hex: "#464646", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 800", hex: "#222", category: "Light/Gray", framework: "spectrum" },
  { name: "Gray 900", hex: "#000", category: "Light/Gray", framework: "spectrum" },

  // Red
  { name: "Red 100", hex: "#ffebe7", category: "Light/Red", framework: "spectrum" },
  { name: "Red 200", hex: "#ffddd6", category: "Light/Red", framework: "spectrum" },
  { name: "Red 300", hex: "#ffcdc3", category: "Light/Red", framework: "spectrum" },
  { name: "Red 400", hex: "#ffb7a9", category: "Light/Red", framework: "spectrum" },
  { name: "Red 500", hex: "#ff9b88", category: "Light/Red", framework: "spectrum" },
  { name: "Red 600", hex: "#ff7c65", category: "Light/Red", framework: "spectrum" },
  { name: "Red 700", hex: "#f75c46", category: "Light/Red", framework: "spectrum" },
  { name: "Red 800", hex: "#ea3829", category: "Light/Red", framework: "spectrum" },
  { name: "Red 900", hex: "#d31510", category: "Light/Red", framework: "spectrum" },
  { name: "Red 1000", hex: "#b40000", category: "Light/Red", framework: "spectrum" },
  { name: "Red 1100", hex: "#930000", category: "Light/Red", framework: "spectrum" },
  { name: "Red 1200", hex: "#740000", category: "Light/Red", framework: "spectrum" },
  { name: "Red 1300", hex: "#590000", category: "Light/Red", framework: "spectrum" },
  { name: "Red 1400", hex: "#430000", category: "Light/Red", framework: "spectrum" },

  // Orange
  { name: "Orange 100", hex: "#ffeccc", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 200", hex: "#ffdfad", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 300", hex: "#fdd291", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 400", hex: "#ffbb63", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 500", hex: "#ffa037", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 600", hex: "#f68511", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 700", hex: "#e46f00", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 800", hex: "#cb5d00", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 900", hex: "#b14c00", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 1000", hex: "#953d00", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 1100", hex: "#7a2f00", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 1200", hex: "#612300", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 1300", hex: "#491901", category: "Light/Orange", framework: "spectrum" },
  { name: "Orange 1400", hex: "#351201", category: "Light/Orange", framework: "spectrum" },

  // Continue with all other light theme colors...
];

// Dark theme colors
const darkColors: ColorData[] = [
  // Gray
  { name: "Gray Dark 50", hex: "#000", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 75", hex: "#0e0e0e", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 100", hex: "#1d1d1d", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 200", hex: "#303030", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 300", hex: "#4b4b4b", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 400", hex: "#6a6a6a", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 500", hex: "#8d8d8d", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 600", hex: "#b0b0b0", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 700", hex: "#d0d0d0", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 800", hex: "#ebebeb", category: "Dark/Gray", framework: "spectrum" },
  { name: "Gray Dark 900", hex: "#fff", category: "Dark/Gray", framework: "spectrum" },

  // Continue with all other dark theme colors...
];

export const spectrumColors: ColorData[] = [...lightColors, ...darkColors];
