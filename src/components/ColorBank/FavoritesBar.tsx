import { Button } from "@/components/ui/button";
import type { ColorData } from "@/data/colors";
import { copyToClipboard } from "@/lib/clipboard";
import { EXPORT_FORMATS, exportPalette } from "@/lib/export";

interface FavoritesBarProps {
  favorites: ColorData[];
  onClear: () => void;
}

const FavoritesBar = ({ favorites, onClear }: FavoritesBarProps) => {
  if (favorites.length === 0) return null;
  const count = `${favorites.length} ${favorites.length === 1 ? "color" : "colors"}`;

  return (
    <div className="mb-8 flex flex-wrap justify-center items-center gap-2">
      <span className="text-sm text-gray-600 dark:text-gray-400">Copy {count} as</span>
      {EXPORT_FORMATS.map(({ id, label }) => (
        <Button
          key={id}
          variant="outline"
          size="sm"
          onClick={() => copyToClipboard(exportPalette(favorites, id), `${count} as ${label}`)}
        >
          {label}
        </Button>
      ))}
      <Button variant="ghost" size="sm" onClick={onClear}>
        Remove all
      </Button>
    </div>
  );
};

export default FavoritesBar;
