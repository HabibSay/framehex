
import { toast } from "sonner";
import { ColorData } from "@/data/colors";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useState } from "react";

interface ColorCardProps {
  color: ColorData;
}

const ColorCard = ({ color }: ColorCardProps) => {
  const [dialogOpen, setDialogOpen] = useState(false);

  const copyToClipboard = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent dialog from opening when copying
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
    <>
      <div
        className="group relative bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl cursor-pointer hover:scale-105"
        onClick={() => setDialogOpen(true)}
      >
        <div
          className="h-32 w-full transition-transform duration-300 flex items-center justify-center"
          style={{ backgroundColor: color.hex }}
        >
          <span
            className="text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ color: textColor }}
          >
            Click to view details
          </span>
        </div>
        <div className="p-4">
          <h3 className="font-medium text-gray-900">{color.name}</h3>
          <p className="text-sm text-gray-500 mt-1 cursor-copy" onClick={copyToClipboard}>
            {color.hex}
          </p>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">{color.name}</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Big color preview */}
            <div 
              className="w-full h-40 rounded-lg shadow-inner"
              style={{ backgroundColor: color.hex }}
            />
            
            {/* Color information */}
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Framework Source</h4>
                <p className="mt-1 text-lg capitalize">{color.framework}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Category</h4>
                <p className="mt-1 text-lg capitalize">{color.category}</p>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500">Hex Code</h4>
                <div 
                  className="mt-1 text-lg font-mono bg-gray-100 p-2 rounded cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={copyToClipboard}
                >
                  {color.hex}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium text-gray-500">Suggested Uses</h4>
                <ul className="mt-1 list-disc list-inside space-y-1">
                  {color.category === "primary" && (
                    <>
                      <li>Primary buttons and CTAs</li>
                      <li>Main navigation elements</li>
                      <li>Important UI highlights</li>
                    </>
                  )}
                  {color.category === "neutral" && (
                    <>
                      <li>Text and typography</li>
                      <li>Backgrounds and borders</li>
                      <li>Secondary UI elements</li>
                    </>
                  )}
                  {color.category === "feedback" && (
                    <>
                      <li>Status indicators</li>
                      <li>Alert messages</li>
                      <li>System feedback</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ColorCard;

