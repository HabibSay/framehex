
import { useState } from "react";
import { colors, getColorFamily, type ColorData } from "@/data/colors";

const INITIAL_RANDOM_COLORS = 20;
const LOAD_MORE_COUNT = 5;

type GroupedColors = Record<string, ColorData[]>;

const shuffle = (list: ColorData[]) => {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

export const useColorFiltering = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFramework, setSelectedFramework] = useState("all");
  const [selectedShade, setSelectedShade] = useState("all");
  const [selectedTheme, setSelectedTheme] = useState("light");
  const [randomColorsCount, setRandomColorsCount] = useState(INITIAL_RANDOM_COLORS);
  // Shuffled once, so colors already on screen keep their place when loading more
  const [shuffledColors] = useState(() => shuffle(colors));

  const handleFrameworkChange = (framework: string) => {
    setSelectedFramework(framework);
    setSelectedShade("all");
    setSelectedTheme("light");
  };

  const sourceColors = selectedFramework === "all" ? shuffledColors : colors;
  const filteredColors = sourceColors.filter((color) => {
    const frameworkMatch = selectedFramework === "all" || color.framework === selectedFramework;
    const shadeMatch = selectedShade === "all" || getColorFamily(color.name) === selectedShade;
    const searchMatch = color.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      color.hex.toLowerCase().includes(searchTerm.toLowerCase());

    if (color.framework === "spectrum") {
      const isLightColor = color.category.startsWith("Light/");
      const isDarkColor = color.category.startsWith("Dark/");
      return frameworkMatch && shadeMatch && searchMatch && 
        ((selectedTheme === "light" && isLightColor) || 
         (selectedTheme === "dark" && isDarkColor));
    }

    return frameworkMatch && shadeMatch && searchMatch;
  });

  const getUniqueShadeCategories = () => {
    const frameworkColors = colors.filter(
      color => selectedFramework === "all" || color.framework === selectedFramework
    );
    const uniqueCategories = new Set(
      frameworkColors.map(color => getColorFamily(color.name))
    );
    return uniqueCategories.size;
  };

  const groupedColors = filteredColors.reduce<GroupedColors>((acc, color) => {
    if (selectedFramework === "all") {
      if (!acc["Random Colors"]) {
        acc["Random Colors"] = [];
      }
      acc["Random Colors"].push(color);
    } else {
      const baseName = getColorFamily(color.name);
      if (!acc[baseName]) {
        acc[baseName] = [];
      }
      acc[baseName].push(color);
    }
    return acc;
  }, {});

  const handleLoadMore = () => {
    setRandomColorsCount(prev => prev + LOAD_MORE_COUNT);
  };

  const processedEntries = Object.entries(groupedColors)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, colorList]): [string, ColorData[]] => {
      if (category === "Random Colors") {
        return [category, colorList.slice(0, randomColorsCount)];
      }
      return [category, colorList];
    });

  return {
    searchTerm,
    setSearchTerm,
    selectedFramework,
    handleFrameworkChange,
    selectedShade,
    setSelectedShade,
    selectedTheme,
    setSelectedTheme,
    filteredColors,
    processedEntries,
    handleLoadMore,
    randomColorsCount,
    getUniqueShadeCategories
  };
};
