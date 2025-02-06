
import { useColorFiltering } from "@/hooks/useColorFiltering";
import Header from "@/components/ColorBank/Header";
import Filters from "@/components/ColorBank/Filters";
import ColorGrid from "@/components/ColorBank/ColorGrid";

const Index = () => {
  const {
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
  } = useColorFiltering();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container py-8 px-4 sm:px-6 lg:px-8">
        <Header 
          uniqueShadeCategories={getUniqueShadeCategories()}
          selectedFramework={selectedFramework}
        />

        <Filters
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedFramework={selectedFramework}
          onFrameworkChange={handleFrameworkChange}
          selectedShade={selectedShade}
          onShadeChange={setSelectedShade}
          selectedTheme={selectedTheme}
          onThemeChange={setSelectedTheme}
        />

        <ColorGrid
          processedEntries={processedEntries}
          filteredColors={filteredColors}
          selectedFramework={selectedFramework}
          randomColorsCount={randomColorsCount}
          onLoadMore={handleLoadMore}
        />
      </div>
    </div>
  );
};

export default Index;
