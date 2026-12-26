import { Copy, Star } from "lucide-react";
import type { ColorItemProps } from "@/components/ColorCard";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { getFrameworkName } from "@/data/colors";
import { copyToClipboard } from "@/lib/clipboard";
import { COLOR_FORMATS, formatColor, getContrastColor } from "@/lib/color";

// Spectrum categories are "<theme>/<family>" instead of a usage
const getUsage = (category: string) => {
  const [, family] = category.split("/");
  if (!family) return category;
  return family === "Gray" || family === "Silver" ? "neutral" : "primary";
};

const ColorDetails = ({ color, isFavorite, onToggleFavorite }: ColorItemProps) => {
  const textColor = getContrastColor(color.hex);
  const frameworkName = getFrameworkName(color.framework);
  const usage = getUsage(color.category);

  return (
    <DialogContent className="sm:max-w-[800px] h-[80vh] flex flex-col">
      <DialogHeader>
        <DialogTitle className="text-2xl font-bold">{color.name}</DialogTitle>
        <DialogDescription className="sr-only">
          Codes, usage examples and suggested uses for {color.name} from {frameworkName}
        </DialogDescription>
      </DialogHeader>

      <div className="flex-1 min-h-0 overflow-y-auto sm:overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:gap-6 sm:h-full">
          {/* Left side - Color Preview */}
          <div className="sm:w-2/4 space-y-4 sm:overflow-y-auto p-4">
            <div
              className="w-full h-32 sm:h-48 rounded-lg shadow-inner"
              style={{ backgroundColor: color.hex }}
            />
            <Button variant="outline" className="w-full" aria-pressed={isFavorite} onClick={onToggleFavorite}>
              <Star className={isFavorite ? "fill-current" : ""} />
              {isFavorite ? "Remove from favorites" : "Add to favorites"}
            </Button>
            {COLOR_FORMATS.map(({ id, label }) => {
              const code = formatColor(color, id);
              return (
                <div key={id}>
                  <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</h4>
                  <button
                    type="button"
                    aria-label={`Copy ${code}`}
                    className="mt-1 w-full flex items-center justify-between gap-2 text-left text-sm font-mono bg-gray-100 dark:bg-gray-800 p-2 rounded cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    onClick={() => copyToClipboard(code)}
                  >
                    <span className="break-all">{code}</span>
                    <Copy className="h-4 w-4 shrink-0 text-gray-400" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right side - Information */}
          <div className="sm:w-2/4 space-y-6 sm:overflow-y-auto p-4">
            <div>
              <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Framework Source</h4>
              <p className="mt-1 text-lg">{frameworkName}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Category</h4>
              <p className="mt-1 text-lg capitalize">{color.category}</p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Live Examples</h4>
              <div className="mt-3 space-y-4">
                {/* Example 1: Text Color */}
                <div className="rounded-lg border p-4">
                  <h5 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Text Color</h5>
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
                  <h5 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Border & Accent</h5>
                  <div
                    className="p-3 rounded-lg transition-all duration-300"
                    style={{
                      border: `2px solid ${color.hex}`,
                      boxShadow: `0 2px 4px ${color.hex}40`
                    }}
                  >
                    <p className="text-gray-600 dark:text-gray-300">
                      Example of using the color for borders and subtle shadows
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">Suggested Uses</h4>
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
  );
};

export default ColorDetails;
