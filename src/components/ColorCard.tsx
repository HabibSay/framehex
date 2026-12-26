import { toast } from "sonner";
import { getFrameworkName, type ColorData } from "@/data/colors";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ColorCardProps {
  color: ColorData;
}

// WCAG relative luminance of a #rrggbb color
const getLuminance = (hexColor: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hexColor.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Black or white, whichever has the higher WCAG contrast ratio (always at least 4.5:1)
const getContrastColor = (hexColor: string) => {
  const luminance = getLuminance(hexColor);
  const contrastWithBlack = (luminance + 0.05) / 0.05;
  const contrastWithWhite = 1.05 / (luminance + 0.05);
  return contrastWithBlack > contrastWithWhite ? '#000000' : '#FFFFFF';
};

// Spectrum categories are "<theme>/<family>" instead of a usage
const getUsage = (category: string) => {
  const [, family] = category.split("/");
  if (!family) return category;
  return family === "Gray" || family === "Silver" ? "neutral" : "primary";
};

const ColorCard = ({ color }: ColorCardProps) => {
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(color.hex);
      toast.success("Color code copied to clipboard!", {
        description: `${color.hex} has been copied to your clipboard.`,
      });
    } catch {
      toast.error("Could not copy the color code", {
        description: `Your browser blocked access to the clipboard. Copy ${color.hex} manually.`,
      });
    }
  };

  const textColor = getContrastColor(color.hex);
  const frameworkName = getFrameworkName(color.framework);
  const usage = getUsage(color.category);

  return (
    <Dialog>
      <div className="group relative bg-white rounded-xl shadow-md overflow-hidden transition-all duration-300 hover:shadow-xl hover:scale-105">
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
        <div className="p-4">
          <h3 className="font-medium text-gray-900">{color.name}</h3>
          <p className="text-xs text-gray-500 mt-0.5">{frameworkName}</p>
          <button
            type="button"
            aria-label={`Copy ${color.hex}`}
            className="relative z-10 mt-1 text-sm text-gray-500 hover:text-gray-900 cursor-copy rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={copyToClipboard}
          >
            {color.hex}
          </button>
        </div>
      </div>

      <DialogContent className="sm:max-w-[800px] h-[80vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{color.name}</DialogTitle>
        </DialogHeader>

        <div className="flex-1 min-h-0 overflow-y-auto sm:overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:gap-6 sm:h-full">
            {/* Left side - Color Preview */}
            <div className="sm:w-2/4 space-y-4 sm:overflow-y-auto p-4 bg-white">
              <div
                className="w-full h-32 sm:h-auto sm:aspect-square rounded-lg shadow-inner"
                style={{ backgroundColor: color.hex }}
              />
              <div>
                <h4 className="text-sm font-medium text-gray-500">Hex Code</h4>
                <button
                  type="button"
                  aria-label={`Copy ${color.hex}`}
                  className="mt-1 w-full text-left text-lg font-mono bg-gray-100 p-2 rounded cursor-pointer hover:bg-gray-200 transition-colors"
                  onClick={copyToClipboard}
                >
                  {color.hex}
                </button>
              </div>
            </div>

            {/* Right side - Information */}
            <div className="sm:w-2/4 space-y-6 sm:overflow-y-auto p-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Framework Source</h4>
                <p className="mt-1 text-lg">{frameworkName}</p>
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
                  {usage === "primary" && (
                    <>
                      <li>Primary buttons and CTAs</li>
                      <li>Main navigation elements</li>
                      <li>Important UI highlights</li>
                    </>
                  )}
                  {usage === "neutral" && (
                    <>
                      <li>Text and typography</li>
                      <li>Backgrounds and borders</li>
                      <li>Secondary UI elements</li>
                    </>
                  )}
                  {usage === "feedback" && (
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
  );
};

export default ColorCard;

