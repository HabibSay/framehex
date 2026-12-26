import ColorDetails from "@/components/ColorDetails";
import type { ColorItemProps } from "@/components/ColorCard";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { getColorFamily, getFrameworkName } from "@/data/colors";
import { formatColor, getContrastColor } from "@/lib/color";

interface ColorSwatchProps extends ColorItemProps {
  /** Inside a family, "500" says enough: the row already shows the family name */
  isFamily: boolean;
}

const ColorSwatch = ({ isFamily, ...item }: ColorSwatchProps) => {
  const { color, format } = item;
  const shade = color.name.slice(getColorFamily(color.name).length).trim();
  const frameworkName = getFrameworkName(color.framework);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          title={`${color.name}, ${frameworkName}, ${formatColor(color, format)}`}
          aria-label={`View details of ${color.name}, ${frameworkName}`}
          className="h-14 min-w-0 px-1 text-xs font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-current"
          style={{ backgroundColor: color.hex, color: getContrastColor(color.hex) }}
        >
          <span className="block truncate">{isFamily ? shade || color.name : color.name}</span>
          {!isFamily && <span className="block truncate font-normal">{frameworkName}</span>}
        </button>
      </DialogTrigger>
      <ColorDetails {...item} />
    </Dialog>
  );
};

export default ColorSwatch;
