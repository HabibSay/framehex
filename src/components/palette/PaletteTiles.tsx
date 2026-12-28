import type { CSSProperties } from "react";
import { Lock, LockOpen, X } from "lucide-react";
import CopyButton from "@/components/CopyButton";
import { getFrameworkName } from "@/data/colors";
import { describeSource, type BankColor } from "@/lib/bank";
import { getContrastColor } from "@/lib/color";
import { ROLES } from "@/lib/palette";
import { estimateWidth, narrowText } from "@/lib/text";

interface PaletteTilesProps {
  /** In the order of their roles */
  colors: BankColor[];
  lockedIds: string[];
  onChange: (colors: BankColor[]) => void;
  onToggleLock: (color: BankColor) => void;
}

const NO_ROLE = "none";

/** For the class `fit-name`. A name takes 6.6 times its size in the smallest tiles, at 1024 px */
const fit = (name: string) => {
  const { stretch, ems } = narrowText(name, 6.6);
  return {
    "--ems": estimateWidth(name),
    "--narrow-ems": ems,
    "--stretch": `${stretch}%`,
    // Narrow words need a clearer space between them
    "--gap": stretch < 100 ? "0.06em" : "0",
  } as CSSProperties;
};

const swap = (colors: BankColor[], a: number, b: number) =>
  colors.map((color, i) => (i === a ? colors[b] : i === b ? colors[a] : color));

const PaletteTiles = ({ colors, lockedIds, onChange, onToggleLock }: PaletteTilesProps) => (
  <ul aria-label="Colors" className="-mx-4 flex flex-col desk:-mx-8 desk:flex-row desk:flex-wrap">
    {colors.map((color, i) => {
      const name = `${color.name}, ${describeSource(color)}`;
      const isLocked = lockedIds.includes(color.id);
      const LockIcon = isLocked ? Lock : LockOpen;
      return (
        <li
          key={color.id}
          className={`flex min-h-[138px] min-w-0 flex-col justify-between gap-2.5 px-4 pb-0.5 pt-1 desk:flex-[1_1_20%] desk:pb-2 min-[1200px]:px-5 desk:pt-3 ${
            i < ROLES.length ? "desk:min-h-[270px]" : ""
          }`}
          style={{ backgroundColor: color.hex, color: getContrastColor(color.hex) }}
        >
          <div className="flex items-center">
            <select
              aria-label={`Role of ${name}`}
              value={i < ROLES.length ? i : NO_ROLE}
              onChange={({ target: { value } }) =>
                onChange(swap(colors, i, value === NO_ROLE ? ROLES.length : Number(value)))
              }
              className="-ml-1 mr-auto h-11 min-w-0 cursor-pointer bg-transparent text-base font-semibold [field-sizing:content] desk:max-[1200px]:text-[15px]"
            >
              {ROLES.slice(0, colors.length).map((role, index) => (
                <option key={role} value={index} className="bg-white text-black">
                  {role}
                </option>
              ))}
              {colors.length > ROLES.length && (
                <option value={NO_ROLE} className="bg-white text-black">
                  No role
                </option>
              )}
            </select>
            <button
              type="button"
              aria-pressed={isLocked}
              aria-label={`Lock ${name}`}
              onClick={() => onToggleLock(color)}
              className="grid h-11 w-11 shrink-0 place-items-center desk:w-10"
            >
              <LockIcon className={`h-5 w-5 ${isLocked ? "[&>rect]:fill-current" : ""}`} />
            </button>
            <button
              type="button"
              aria-label={`Remove ${name}`}
              onClick={() => onChange(colors.filter((other) => other !== color))}
              className="-mr-3 grid h-11 w-11 shrink-0 place-items-center desk:w-10"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="[container-type:inline-size]">
            <h2
              translate="no"
              className="fit-name font-bold leading-[1.05] tracking-[-0.015em] [--size:28px] desk:[--size:clamp(26px,2.4vw,34px)]"
              style={fit(color.name)}
            >
              {color.name}
            </h2>
            <div className="flex items-center justify-between gap-2">
              <span translate="no" className="whitespace-nowrap desk:max-[1200px]:type-narrow">
                {getFrameworkName(color.framework)}
              </span>
              <CopyButton
                text={color.hex}
                label={`Copy ${color.name} as HEX, ${color.hex}`}
                className="min-h-11 shrink-0 text-base font-semibold tabular-nums underline underline-offset-[3px]"
              >
                {(isCopied) => <span translate="no">{isCopied ? "Copied" : color.hex}</span>}
              </CopyButton>
            </div>
          </div>
        </li>
      );
    })}
  </ul>
);

/** Shows where the colors will go */
export const EmptyTiles = () => (
  <div aria-hidden className="-mx-4 flex flex-col gap-0.5 font-semibold desk:-mx-8 desk:flex-row">
    {ROLES.map((role) => (
      <div key={role} className="flex min-h-16 flex-1 items-center bg-field px-4 text-base desk:min-h-[270px] desk:items-start desk:p-5">
        {role}
      </div>
    ))}
  </div>
);

export default PaletteTiles;
