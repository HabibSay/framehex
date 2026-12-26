import { Star } from "lucide-react";
import ColorDetails from "@/components/ColorDetails";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { getFrameworkName, type ColorData } from "@/data/colors";
import { copyToClipboard } from "@/lib/clipboard";
import { formatColor, getContrastColor, type ColorFormat } from "@/lib/color";
import { cn } from "@/lib/utils";

export interface ColorItemProps {
  color: ColorData;
  format: ColorFormat;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

const ColorCard = (item: ColorItemProps) => {
  const { color, format, isFavorite, onToggleFavorite } = item;
  const textColor = getContrastColor(color.hex);
  const frameworkName = getFrameworkName(color.framework);
  const code = formatColor(color, format);

  return (
    <Dialog>
      <div className="group relative bg-white dark:bg-gray-900 dark:ring-1 dark:ring-gray-800 rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105">
        {/* The ::after layer makes the whole card open the dialog */}
        <DialogTrigger asChild>
          <button
            type="button"
            aria-label={`View details of ${color.name}, ${frameworkName}`}
            className="group/swatch h-32 w-full flex items-center justify-center focus:outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring"
            style={{ backgroundColor: color.hex }}
          >
            <span
              className="text-sm font-medium opacity-0 group-hover:opacity-100 group-focus-visible/swatch:opacity-100 transition-opacity duration-300"
              style={{ color: textColor }}
            >
              Click to view details
            </span>
          </button>
        </DialogTrigger>
        <button
          type="button"
          aria-label={`${isFavorite ? "Remove" : "Add"} ${color.name}, ${frameworkName} ${isFavorite ? "from" : "to"} favorites`}
          className={cn(
            "absolute right-1 top-1 z-10 p-2 rounded-full transition-opacity hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current",
            isFavorite ? "opacity-100" : "opacity-60"
          )}
          style={{ color: textColor }}
          onClick={onToggleFavorite}
        >
          <Star className={cn("h-4 w-4", isFavorite && "fill-current")} />
        </button>
        <div className="p-4">
          <h3 className="font-medium text-gray-900 dark:text-gray-50">{color.name}</h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{frameworkName}</p>
          <button
            type="button"
            aria-label={`Copy ${code}`}
            title={code}
            className="relative z-10 mt-1 block max-w-full truncate text-sm text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-50 cursor-copy rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={() => copyToClipboard(code)}
          >
            {code}
          </button>
        </div>
      </div>
      <ColorDetails {...item} />
    </Dialog>
  );
};

export default ColorCard;
