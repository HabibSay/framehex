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

  return (
    <div
      className="group relative bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer hover:scale-105"
      onClick={copyToClipboard}
    >
      <div
        className="h-32 w-full transition-transform duration-300"
        style={{ backgroundColor: color.hex }}
      />
      <div className="p-4">
        <h3 className="font-medium text-gray-900">{color.name}</h3>
        <p className="text-sm text-gray-500 mt-1">{color.hex}</p>
        <span className="absolute top-2 right-2 bg-white/80 backdrop-blur-sm text-xs px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          Click to copy
        </span>
      </div>
    </div>
  );
};

export default ColorCard;