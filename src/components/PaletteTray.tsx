import { X } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { describeSource, type BankColor } from "@/lib/bank";
import { getContrastColor } from "@/lib/color";
import { exportPalette } from "@/lib/export";

interface PaletteTrayProps {
  palette: BankColor[];
  onSelect: (color: BankColor) => void;
  onRemove: (color: BankColor) => void;
  onClear: () => void;
  onOpen: () => void;
  onGenerate: () => void;
}

const PaletteTray = ({ palette, onSelect, onRemove, onClear, onOpen, onGenerate }: PaletteTrayProps) => (
  // The bottom padding leaves room for the bar that shows the selected color on a phone
  <section
    aria-label="My palette"
    className="z-10 col-start-1 row-start-2 flex min-w-0 flex-wrap items-center gap-x-5 gap-y-3 self-end bg-field px-4 pb-28 pt-5 desk:sticky desk:bottom-0 desk:row-start-1 desk:px-8 desk:py-3.5"
  >
    <div className="flex items-center justify-between max-desk:w-full desk:flex-col desk:items-start">
      <h2 className="type-wide text-[17px] font-bold leading-[22px]">My palette</h2>
      {/* Not in the list, which scrolls. On a wide screen it reaches into the padding, to be easier to hit */}
      {palette.length > 1 && (
        <button
          type="button"
          onClick={onClear}
          className="h-11 underline underline-offset-[3px] desk:-mb-3.5 desk:h-10 desk:pb-3.5"
        >
          Remove all
        </button>
      )}
    </div>
    {palette.length === 0 ? (
      <>
        <p className="flex min-h-12 min-w-0 flex-[1_1_240px] items-center">
          Choose a color, then “Add to my palette”. Or start from a palette made for you.
        </p>
        <button type="button" onClick={onGenerate} className="button bg-ink text-field">
          Generate a palette
        </button>
      </>
    ) : (
      <>
        <ul className="flex w-full min-w-0 flex-wrap gap-1.5 [scrollbar-width:thin] desk:flex-[999_1_140px] desk:flex-nowrap desk:overflow-x-auto">
          {palette.map((color) => (
            <li
              key={color.id}
              className="flex shrink-0"
              style={{ backgroundColor: color.hex, color: getContrastColor(color.hex) }}
            >
              <button
                type="button"
                translate="no"
                aria-label={`${color.name}, ${describeSource(color)}`}
                onClick={() => onSelect(color)}
                className="tile min-h-12 whitespace-nowrap pl-3 pr-1 text-sm font-semibold"
              >
                {color.name}
              </button>
              <button
                type="button"
                aria-label={`Remove ${color.name}, ${describeSource(color)}, from my palette`}
                onClick={() => onRemove(color)}
                className="tile grid w-11 flex-none place-items-center"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
        {/* The page of the palette has the other formats */}
        <div className="flex gap-1.5">
          <CopyButton
            text={exportPalette(palette, "css")}
            label="Copy my palette as CSS"
            className="button min-w-24 border border-ink"
          >
            {(isCopied) => (isCopied ? "Copied" : "Copy CSS")}
          </CopyButton>
          <button type="button" onClick={onOpen} className="button bg-ink text-field">
            See it in use
          </button>
        </div>
      </>
    )}
  </section>
);

export default PaletteTray;
