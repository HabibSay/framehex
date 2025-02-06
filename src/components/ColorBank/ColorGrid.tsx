
import { ColorData } from "@/data/colors";
import ColorCard from "@/components/ColorCard";
import { Button } from "@/components/ui/button";

interface ColorGridProps {
  processedEntries: [string, ColorData[]][];
  filteredColors: ColorData[];
  selectedFramework: string;
  randomColorsCount: number;
  onLoadMore: () => void;
}

const ColorGrid = ({
  processedEntries,
  filteredColors,
  selectedFramework,
  randomColorsCount,
  onLoadMore
}: ColorGridProps) => {
  if (filteredColors.length === 0) {
    return (
      <div className="text-center text-gray-500 mt-8">
        No colors found matching your search.
      </div>
    );
  }

  return (
    <>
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
            onClick={onLoadMore}
            variant="outline"
            className="px-6 py-2"
          >
            Load More Colors
          </Button>
        </div>
      )}
    </>
  );
};

export default ColorGrid;
