import { useState, useEffect } from "react";
import { colors, frameworks, type ColorData } from "@/data/colors";
import ColorCard from "@/components/ColorCard";
import SearchInput from "@/components/SearchInput";
import FrameworkSelect from "@/components/FrameworkSelect";
import ShadeSelect from "@/components/ShadeSelect";
import ThemeSelect from "@/components/ThemeSelect";
import { Button } from "@/components/ui/button";

const INITIAL_RANDOM_COLORS = 20; // 4 rows × 5 colors per row
const LOAD_MORE_COUNT = 5; // Number of additional colors to load

type GroupedColors = Record<string, ColorData[]>;

const Index = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFramework, setSelectedFramework] = useState("all");
  const [selectedShade, setSelectedShade] = useState("all");
  const [selectedTheme, setSelectedTheme] = useState("light");
  const [randomColorsCount, setRandomColorsCount] = useState(INITIAL_RANDOM_COLORS);
  const [existingRandomColors, setExistingRandomColors] = useState<ColorData[]>([]);

  // Handle framework change
  const handleFrameworkChange = (framework: string) => {
    setSelectedFramework(framework);
    setSelectedShade("all"); // Reset shade to "all" when framework changes
  };

  const filteredColors = colors.filter((color) => {
    // Basic filtering conditions
    const frameworkMatch = selectedFramework === "all" || color.framework === selectedFramework;
    const shadeMatch = selectedShade === "all" || color.name.split(" ")[0] === selectedShade;
    const searchMatch = color.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      color.hex.toLowerCase().includes(searchTerm.toLowerCase());

    // Special handling for Spectrum colors
    if (color.framework === "spectrum") {
      const isLightColor = color.category.startsWith("Light/");
      const isDarkColor = color.category.startsWith("Dark/");
      return frameworkMatch && shadeMatch && searchMatch && 
        ((selectedTheme === "light" && isLightColor) || 
         (selectedTheme === "dark" && isDarkColor));
    }

    // For other frameworks, return based on basic conditions
    return frameworkMatch && shadeMatch && searchMatch;
  });

  // Calculate unique shade categories for the selected framework
  const getUniqueShadeCategories = () => {
    const frameworkColors = colors.filter(
      color => selectedFramework === "all" || color.framework === selectedFramework
    );
    const uniqueCategories = new Set(
      frameworkColors.map(color => color.name.split(" ")[0])
    );
    return uniqueCategories.size;
  };

  // Group colors by their base name (without the shade number)
  const groupedColors = filteredColors.reduce<GroupedColors>((acc, color) => {
    if (selectedFramework === "all") {
      // When "All Frameworks" is selected, put everything under "Random Colors"
      if (!acc["Random Colors"]) {
        acc["Random Colors"] = [];
      }
      acc["Random Colors"].push(color);
    } else {
      const baseName = color.name.split(" ")[0];
      if (!acc[baseName]) {
        acc[baseName] = [];
      }
      acc[baseName].push(color);
    }
    return acc;
  }, {});

  // Get sorted entries
  const sortedEntries = Object.entries(groupedColors).sort(([a], [b]) => a.localeCompare(b));

  useEffect(() => {
    if (selectedFramework === "all" && groupedColors["Random Colors"]) {
      const colorList = groupedColors["Random Colors"];
      
      if (existingRandomColors.length === 0) {
        // Initial load - shuffle all colors and store them
        const shuffledColors = [...colorList]
          .sort(() => Math.random() - 0.5)
          .slice(0, randomColorsCount);
        setExistingRandomColors(shuffledColors);
      } else if (randomColorsCount > existingRandomColors.length) {
        // Load more - keep existing colors and only shuffle new ones
        const remainingColors = colorList.filter(
          color => !existingRandomColors.some(
            existing => existing.framework === color.framework && 
                       existing.name === color.name && 
                       existing.hex === color.hex
          )
        );
        const newRandomColors = [...remainingColors]
          .sort(() => Math.random() - 0.5)
          .slice(0, randomColorsCount - existingRandomColors.length);
        setExistingRandomColors([...existingRandomColors, ...newRandomColors]);
      }
    }
  }, [selectedFramework, randomColorsCount, groupedColors]);
  
  // Process entries based on framework selection
  const processedEntries = sortedEntries.map(([category, colorList]): [string, ColorData[]] => {
    if (category === "Random Colors") {
      return [category, existingRandomColors];
    }
    return [category, colorList];
  });

  const handleLoadMore = () => {
    setRandomColorsCount(prev => prev + LOAD_MORE_COUNT);
  };

  const selectedFrameworkData = frameworks.find(f => f.id === selectedFramework);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Web UI Framework Color Bank
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-6">
            Browse and copy beautiful colors for your next web project. Click any color
            to copy its HEX code to your clipboard.
          </p>
          {selectedFramework !== "all" && (
            <div className="flex items-center justify-center gap-2 mb-4">
              <span className="px-4 py-2 bg-white rounded-lg shadow-sm border border-gray-200">
                <span className="font-medium text-gray-900">
                  {getUniqueShadeCategories()}
                </span>
                <span className="ml-1 text-gray-600">
                  unique color {getUniqueShadeCategories() === 1 ? 'category' : 'categories'}
                </span>
              </span>
            </div>
          )}
          {selectedFrameworkData?.sourceUrl && (
            <a
              href={selectedFrameworkData.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-blue-600 hover:text-blue-800 underline"
            >
              View {selectedFrameworkData.name} Color Documentation
            </a>
          )}
        </div>

        <div className="mb-8 flex flex-col sm:flex-row justify-center items-center gap-4">
          <FrameworkSelect
            value={selectedFramework}
            onChange={handleFrameworkChange}
          />
          <ShadeSelect
            value={selectedShade}
            onChange={setSelectedShade}
            framework={selectedFramework}
          />
          {selectedFramework === "spectrum" && (
            <ThemeSelect
              value={selectedTheme}
              onChange={setSelectedTheme}
            />
          )}
          <SearchInput value={searchTerm} onChange={setSearchTerm} />
        </div>

        {processedEntries.map(([baseName, colorGroup]) => (
          <div key={baseName} className="mb-12">
            <h2 className="text-2xl font-semibold text-gray-800 mb-4">{baseName}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {colorGroup.map((color, index) => (
                <ColorCard
                  key={`${color.framework}-${color.name}-${color.hex}-${index}`}
                  color={color}
                />
              ))}
            </div>
          </div>
        ))}

        {selectedFramework === "all" && filteredColors.length > randomColorsCount && (
          <div className="flex justify-center mt-8 mb-12">
            <Button
              onClick={handleLoadMore}
              variant="outline"
              className="px-6 py-2"
            >
              Load More Colors
            </Button>
          </div>
        )}

        {filteredColors.length === 0 && (
          <div className="text-center text-gray-500 mt-8">
            No colors found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
