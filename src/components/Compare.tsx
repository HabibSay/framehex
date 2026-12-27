import PageTitle from "@/components/PageTitle";
import ShadeStrip from "@/components/ShadeStrip";
import { getFrameworkName } from "@/data/colors";
import { describeDistance, type BankColor, type Match } from "@/lib/bank";
import { getContrastColor } from "@/lib/color";

interface CompareProps {
  selected: BankColor;
  matches: Match[];
  onSelect: (color: BankColor) => void;
}

const Compare = ({ selected, matches, onSelect }: CompareProps) => (
  <>
    <div className="flex flex-col gap-2">
      <PageTitle>{`${selected.name} in ${matches.length} frameworks`}</PageTitle>
      <p className="text-base">
        Each match touches the color you chose. The harder the edge is to see, the closer they are.
      </p>
    </div>

    {/* No right margin on a wide screen: the matches have to touch the panel */}
    <div className="flex flex-col gap-3 desk:-mr-8 desk:gap-1.5">
      {matches.map(({ color, distance }) => (
        <div key={color.framework} className="flex flex-col gap-0.5 desk:flex-row desk:items-center">
          <h2 translate="no" className="font-semibold desk:w-[118px] desk:shrink-0">{getFrameworkName(color.framework)}</h2>
          <div className="flex min-w-0 flex-1">
            <ShadeStrip family={color.family} markedId={color.id} onSelect={onSelect} className="h-[52px] max-desk:text-[0px]" />
            <button
              type="button"
              onClick={() => onSelect(color)}
              className="tile ml-3 h-[52px] w-[116px] flex-none px-2.5 text-left text-[13px] leading-tight desk:w-[150px]"
              style={{ backgroundColor: color.hex, color: getContrastColor(color.hex) }}
            >
              <strong translate="no" className="block">
                {color.name}
              </strong>
              <span>{describeDistance(distance)}</span>
            </button>
            <span className="w-6 shrink-0 desk:hidden" style={{ backgroundColor: selected.hex }} />
          </div>
        </div>
      ))}
    </div>
  </>
);

export default Compare;
