import { useState } from "react";
import CopyButton from "@/components/CopyButton";
import SupportLink from "@/components/SupportLink";
import { getFrameworkName } from "@/data/colors";
import type { View } from "@/hooks/useColorBank";
import { describeDistance, describeSource, type BankColor, type Match } from "@/lib/bank";
import { COLOR_FORMATS, formatColor, getContrastColor, getContrastRatios, getCssVariableName } from "@/lib/color";

interface ColorPanelProps {
  color: BankColor;
  matches: Match[];
  view: View;
  isInPalette: boolean;
  onTogglePalette: () => void;
  onSelect: (color: BankColor) => void;
  onCompare: () => void;
}

const describeContrast = (ratio: number) => {
  if (ratio >= 7) return "passes AAA";
  if (ratio >= 4.5) return "passes AA";
  if (ratio >= 3) return "large text only";
  return "too low";
};

/** The selected color fills its own column, or a bar that opens at the bottom of a phone */
const ColorPanel = ({
  color,
  matches,
  view,
  isInPalette,
  onTogglePalette,
  onSelect,
  onCompare,
}: ColorPanelProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const ink = getContrastColor(color.hex);
  const filled = { backgroundColor: ink, color: ink === "#000000" ? "#ffffff" : "#000000" };
  const ratios = getContrastRatios(color.hex);
  const closest = matches
    .filter((match) => match.color.framework !== color.framework)
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 4);

  return (
    <aside
      aria-label="Selected color"
      onKeyDown={(event) => event.key === "Escape" && setIsOpen(false)}
      className="sticky bottom-0 z-20 col-start-1 row-start-1 row-end-3 max-h-[88dvh] min-w-0 self-end overflow-y-auto transition-colors duration-150 motion-reduce:transition-none desk:static desk:col-start-2 desk:row-end-2 desk:max-h-none desk:self-stretch desk:overflow-visible"
      style={{ backgroundColor: color.hex, color: ink }}
    >
      {/* Follows a long list; on a short screen it stops once its end is visible */}
      <div className="flex flex-col gap-6 px-4 py-3 desk:sticky desk:top-[min(0px,calc(100vh-890px))] desk:p-7">
        <div className="flex items-center gap-2">
          <div aria-live="polite" className="min-w-0 flex-1">
            <h2 translate="no" className="text-[22px] font-bold leading-none tracking-[-0.015em] [overflow-wrap:anywhere] desk:text-[44px]">
              {color.name}
            </h2>
            <p translate="no" className="mt-1 text-sm desk:mt-2 desk:text-[17px]">
              {describeSource(color)}
            </p>
          </div>
          <CopyButton
            key={color.id}
            text={color.hex}
            label={`Copy ${color.hex}`}
            className="button shrink-0 px-3 font-bold desk:hidden"
            style={filled}
          >
            {(isCopied) => <span translate="no">{isCopied ? "Copied" : color.hex}</span>}
          </CopyButton>
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setIsOpen(!isOpen)}
            className="button shrink-0 border-2 border-current px-3 font-bold desk:hidden"
          >
            {isOpen ? "Close" : "Details"}
          </button>
        </div>

        <div className={`flex-col gap-6 desk:flex ${isOpen ? "flex" : "hidden"}`}>
          <button
            type="button"
            onClick={onTogglePalette}
            className="min-h-12 rounded-md text-base font-bold"
            style={filled}
          >
            {isInPalette ? "Remove from my palette" : "Add to my palette"}
          </button>

          <div role="group" aria-label="Color codes">
            {COLOR_FORMATS.map(({ id, label }) => {
              const code = formatColor(color, id);
              return (
                <CopyButton
                  key={`${color.id}-${id}`}
                  text={code}
                  label={`Copy ${label} ${code}`}
                  className="flex min-h-11 w-full items-center justify-between gap-3 border-t text-left"
                  style={{ borderColor: ink === "#000000" ? "rgb(0 0 0 / 0.3)" : "rgb(255 255 255 / 0.4)" }}
                >
                  {(isCopied) => (
                    <>
                      <span translate="no">{label}</span>
                      <strong translate="no" className="text-right font-semibold tabular-nums [overflow-wrap:anywhere]">
                        {isCopied ? "Copied" : id === "css" ? getCssVariableName(color) : code}
                      </strong>
                    </>
                  )}
                </CopyButton>
              );
            })}
          </div>

          <div className="grid grid-cols-2 gap-4">
            {(["white", "black"] as const).map((name) => (
              <div key={name} className="text-sm">
                <div aria-hidden className="mb-1.5 text-[40px] font-bold leading-none" style={{ color: name }}>
                  Aa
                </div>
                <div>{name === "white" ? "White text" : "Black text"}</div>
                {/* Rounded down, so a ratio never looks better than it is */}
                <strong>{(Math.floor(ratios[name] * 10) / 10).toFixed(1)}</strong> <span>{describeContrast(ratios[name])}</span>
              </div>
            ))}
          </div>

          {view === "browse" && (
            <div>
              <h3 className="mb-2.5 font-semibold">Closest in other frameworks</h3>
              <div className="grid grid-cols-2">
                {closest.map((match) => (
                  <button
                    key={match.color.id}
                    type="button"
                    onClick={() => onSelect(match.color)}
                    className="tile min-h-[72px] p-2.5 text-left text-[13px] leading-[1.3]"
                    style={{ backgroundColor: match.color.hex, color: getContrastColor(match.color.hex) }}
                  >
                    <strong translate="no" className="block">
                      {match.color.name}
                    </strong>
                    <span translate="no" className="block">
                      {getFrameworkName(match.color.framework)}
                    </span>
                    <span>{describeDistance(match.distance)}</span>
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onCompare();
                }}
                className="mt-3 min-h-12 w-full rounded-md border-2 border-current font-bold"
              >
                {`Compare all ${matches.length} frameworks`}
              </button>
            </div>
          )}

          <SupportLink />
        </div>
      </div>
    </aside>
  );
};

export default ColorPanel;
