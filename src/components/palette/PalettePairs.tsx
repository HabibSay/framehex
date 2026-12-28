import SectionTitle from "@/components/palette/SectionTitle";
import type { BankColor } from "@/lib/bank";
import { describeContrast, formatRatio } from "@/lib/color";
import { countReadable, listPairs } from "@/lib/palette";

interface PalettePairsProps {
  colors: BankColor[];
  onReplace: (from: BankColor, to: BankColor) => void;
}

const PalettePairs = ({ colors, onReplace }: PalettePairsProps) => {
  const pairs = listPairs(colors);

  return (
    <section aria-label="Readable together" className="flex flex-col gap-3.5">
      <SectionTitle title="Readable together">
        <span>{`${countReadable(pairs)} of ${pairs.length} pairs pass`}</span>
      </SectionTitle>
      <ul
        className="grid desk:auto-cols-fr desk:grid-flow-col desk:gap-x-12"
        style={{ gridTemplateRows: `repeat(${Math.ceil(pairs.length / 2)}, auto)` }}
      >
        {pairs.map(({ background, text, ratio, fix }) => (
          <li
            key={`${background.id} ${text.id}`}
            className="grid min-h-16 grid-cols-[72px_minmax(0,1fr)_auto] content-center items-center gap-x-3.5 desk:min-h-14"
          >
            <span
              aria-hidden
              translate="no"
              className="row-span-2 grid min-h-16 place-items-center self-stretch text-2xl font-bold desk:min-h-14"
              style={{ backgroundColor: background.hex, color: text.hex }}
            >
              Aa
            </span>
            {/* On a phone the names have the whole line, so that long ones stay in one piece */}
            <span className="col-span-2 self-end text-balance font-semibold desk:col-span-1">
              <span translate="no">{text.name}</span> on <span translate="no">{background.name}</span>
            </span>
            <span className="col-start-2 row-start-2 self-start tabular-nums">
              {`${formatRatio(ratio)}, ${describeContrast(ratio)}`}
            </span>
            {fix && (
              <button
                type="button"
                aria-label={`Use ${fix.to.name} in place of ${fix.from.name}, to pass AA`}
                onClick={() => onReplace(fix.from, fix.to)}
                className="col-start-3 row-start-2 -my-[11px] min-h-11 self-start whitespace-nowrap font-semibold underline underline-offset-[3px] desk:row-span-2 desk:row-start-1 desk:my-0 desk:self-center desk:rounded-md desk:border desk:border-ink desk:px-3.5 desk:no-underline"
              >
                Use <span translate="no">{fix.to.name}</span>
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default PalettePairs;
