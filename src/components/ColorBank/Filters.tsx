import { LayoutGrid, Rows3, Star } from "lucide-react";
import FilterSelect from "@/components/FilterSelect";
import SearchInput from "@/components/SearchInput";
import { Button } from "@/components/ui/button";
import { frameworks } from "@/data/colors";
import type { useColorFiltering } from "@/hooks/useColorFiltering";
import { COLOR_FORMATS } from "@/lib/color";

interface FiltersProps {
  filters: ReturnType<typeof useColorFiltering>;
  favoriteCount: number;
}

const FRAMEWORK_OPTIONS = frameworks.map(({ id, name }) => ({ id, label: name }));
const THEME_OPTIONS = [
  { id: "light", label: "Light Theme" },
  { id: "dark", label: "Dark Theme" },
];

const Filters = ({ filters, favoriteCount }: FiltersProps) => (
  <div className="mb-8 space-y-4">
    <div className="flex flex-col sm:flex-row sm:flex-wrap justify-center items-center gap-4">
      <FilterSelect
        label="Framework"
        value={filters.framework}
        onChange={filters.setFramework}
        options={FRAMEWORK_OPTIONS}
      />
      <FilterSelect
        label="Shade"
        value={filters.shade}
        onChange={filters.setShade}
        options={[{ id: "all", label: "All Shades" }, ...filters.families.map((id) => ({ id, label: id }))]}
      />
      {filters.framework === "spectrum" && (
        <FilterSelect
          label="Spectrum theme"
          value={filters.theme}
          onChange={filters.setTheme}
          options={THEME_OPTIONS}
        />
      )}
      <SearchInput value={filters.searchTerm} onChange={filters.setSearchTerm} />
    </div>
    <div className="flex flex-wrap justify-center items-center gap-4">
      <FilterSelect
        label="Copy format"
        value={filters.format}
        onChange={filters.setFormat}
        options={COLOR_FORMATS}
      />
      <Button
        variant="outline"
        aria-pressed={filters.view === "compact"}
        onClick={() => filters.setView(filters.view === "compact" ? "cards" : "compact")}
      >
        {filters.view === "compact" ? <LayoutGrid /> : <Rows3 />}
        {filters.view === "compact" ? "Card view" : "Compact view"}
      </Button>
      <Button
        variant={filters.showFavorites ? "default" : "outline"}
        aria-pressed={filters.showFavorites}
        onClick={() => filters.setShowFavorites(!filters.showFavorites)}
      >
        <Star className={filters.showFavorites ? "fill-current" : ""} />
        Favorites ({favoriteCount})
      </Button>
    </div>
  </div>
);

export default Filters;
