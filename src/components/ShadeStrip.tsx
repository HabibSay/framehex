import { describeSource, type BankColor, type Family } from "@/lib/bank";
import { getContrastColor } from "@/lib/color";

interface ShadeStripProps {
  family: Family;
  markedId: string;
  onSelect: (color: BankColor) => void;
  className: string;
}

/** The shades of one family, side by side */
const ShadeStrip = ({ family, markedId, onSelect, className }: ShadeStripProps) => (
  <div className="flex min-w-0 flex-1">
    {family.colors.map((color) => {
      const textColor = getContrastColor(color.hex);
      const isMarked = color.id === markedId;
      return (
        <button
          key={color.id}
          type="button"
          aria-label={`${color.name}, ${describeSource(color)}, ${color.hex}`}
          aria-pressed={isMarked}
          onClick={() => onSelect(color)}
          className={`tile type-narrow text-[13px] ${className}`}
          style={{
            backgroundColor: color.hex,
            color: textColor,
            boxShadow: isMarked ? `inset 0 0 0 3px ${textColor}` : undefined,
          }}
        >
          {/* More than twelve numbers do not fit across a phone */}
          <span className={family.colors.length > 12 ? "max-md:hidden" : ""}>{color.shade || color.name}</span>
        </button>
      );
    })}
  </div>
);

export default ShadeStrip;
