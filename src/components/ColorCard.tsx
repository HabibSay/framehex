import { toast } from "sonner";
import { ColorData } from "@/data/colors";

interface ColorCardProps {
  color: ColorData;
}

const ColorCard = ({ color }: ColorCardProps) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(color.hex);
    toast.success("Color code copied to clipboard!", {
      description: `${color.hex} has been copied to your clipboard.`,
    });
  };

  const getContrastColor = (hexColor: string) => {
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 128 ? '#000000' : '#FFFFFF';
  };

  const textColor = getContrastColor(color.hex);

  return (
    <div
      className="group relative bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer hover:scale-105"
      onClick={copyToClipboard}
    >
      <div
        className="h-32 w-full transition-transform duration-300 flex items-center justify-center"
        style={{ backgroundColor: color.hex }}
      >
        <span
          className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ color: textColor }}
        >
          Click to copy
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-medium text-gray-900">{color.name}</h3>
        <p className="text-sm text-gray-500 mt-1">{color.hex}</p>
      </div>
    </div>
  );
};

export default ColorCard;