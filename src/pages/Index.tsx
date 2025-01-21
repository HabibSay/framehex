import { useState } from "react";
import { colors, frameworks } from "@/data/colors";
import ColorCard from "@/components/ColorCard";
import SearchInput from "@/components/SearchInput";
import FrameworkSelect from "@/components/FrameworkSelect";

const Index = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedFramework, setSelectedFramework] = useState("all");

  const filteredColors = colors.filter(
    (color) =>
      (selectedFramework === "all" || color.framework === selectedFramework) &&
      (color.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        color.hex.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const selectedFrameworkData = frameworks.find(f => f.id === selectedFramework);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8 px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Web UI Framework Color Bank
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Browse and copy beautiful colors for your next web project. Click any color
            to copy its HEX code to your clipboard.
          </p>
          {selectedFrameworkData?.sourceUrl && (
            <a
              href={selectedFrameworkData.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-4 text-blue-600 hover:text-blue-800 underline"
            >
              View {selectedFrameworkData.name} Color Documentation
            </a>
          )}
        </div>

        <div className="mb-8 flex flex-col sm:flex-row justify-center items-center gap-4">
          <FrameworkSelect
            value={selectedFramework}
            onChange={setSelectedFramework}
          />
          <SearchInput value={searchTerm} onChange={setSearchTerm} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredColors.map((color, index) => (
            <ColorCard key={`${color.framework}-${color.name}-${color.hex}-${index}`} color={color} />
          ))}
        </div>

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