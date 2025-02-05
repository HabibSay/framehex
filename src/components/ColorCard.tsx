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
        <DialogContent className="sm:max-w-[800px] h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold">{color.name}</DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 h-screen overflow-hidden">
            <div className="flex gap-6 h-full">
              {/* Left side - Color Preview */}
              <div className="w-2/4 space-y-4 sticky top-0 h-screen overflow-y-auto p-4 bg-white">
                <div 
                  className="w-full aspect-square rounded-lg shadow-inner"
                  style={{ backgroundColor: color.hex }}
                />
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Hex Code</h4>
                  <div 
                    className="mt-1 text-lg font-mono bg-gray-100 p-2 rounded cursor-pointer hover:bg-gray-200 transition-colors"
                    onClick={copyToClipboard}
                  >
                    {color.hex}
                  </div>
                </div>
              </div>

              {/* Right side - Information */}
              <div className="w-2/4 space-y-6 overflow-y-auto p-4">
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Framework Source</h4>
                  <p className="mt-1 text-lg capitalize">{color.framework}</p>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium text-gray-500">Category</h4>
                  <p className="mt-1 text-lg capitalize">{color.category}</p>
                </div>

                <div>
                  <h4 className="text-sm font-medium text-gray-500">Live Examples</h4>
                  <div className="mt-3 space-y-4">
                    {/* Example 1: Text Color */}
                    <div className="rounded-lg border p-4">
                      <h5 className="text-sm font-medium text-gray-500 mb-2">Text Color</h5>
                      <p style={{ color: color.hex }} className="text-lg font-medium">
                        This is how your text would look using this color
                      </p>
                    </div>

                    {/* Example 2: Background with Contrasting Text */}
                    <div 
                      className="rounded-lg p-4"
                      style={{ 
                        backgroundColor: color.hex,
                      }}
                    >
                      <h5 className="text-sm font-medium mb-2" style={{ color: textColor }}>
                        Background Color
                      </h5>
                      <p className="text-lg" style={{ color: textColor }}>
                        Text with proper contrast on this background
                      </p>
                    </div>

                    {/* Example 3: Border and Accent */}
                    <div className="rounded-lg border p-4">
                      <h5 className="text-sm font-medium text-gray-500 mb-2">Border & Accent</h5>
                      <div 
                        className="p-3 rounded-lg transition-all duration-300"
                        style={{ 
                          border: `2px solid ${color.hex}`,
                          boxShadow: `0 2px 4px ${color.hex}40`
                        }}
                      >
                        <p className="text-gray-600">
                          Example of using the color for borders and subtle shadows
                        </p>
                      </div>
                    </div>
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
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ColorCard;

