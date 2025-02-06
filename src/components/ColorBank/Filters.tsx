
import SearchInput from "@/components/SearchInput";
import FrameworkSelect from "@/components/FrameworkSelect";
import ShadeSelect from "@/components/ShadeSelect";
import ThemeSelect from "@/components/ThemeSelect";

interface FiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  selectedFramework: string;
  onFrameworkChange: (framework: string) => void;
  selectedShade: string;
  onShadeChange: (shade: string) => void;
  selectedTheme: string;
  onThemeChange: (theme: string) => void;
}

const Filters = ({
  searchTerm,
  onSearchChange,
  selectedFramework,
  onFrameworkChange,
  selectedShade,
  onShadeChange,
  selectedTheme,
  onThemeChange
}: FiltersProps) => {
  return (
    <div className="mb-8 flex flex-col sm:flex-row justify-center items-center gap-4">
      <FrameworkSelect
        value={selectedFramework}
        onChange={onFrameworkChange}
      />
      <ShadeSelect
        value={selectedShade}
        onChange={onShadeChange}
        framework={selectedFramework}
      />
      {selectedFramework === "spectrum" && (
        <ThemeSelect
          value={selectedTheme}
          onChange={onThemeChange}
        />
      )}
      <SearchInput value={searchTerm} onChange={onSearchChange} />
    </div>
  );
};

export default Filters;
