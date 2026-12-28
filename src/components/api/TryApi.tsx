import TryRequest from "@/components/api/TryRequest";
import { getFrameworkName } from "@/data/colors";
import { describePalette, findClosest, readHex } from "@/lib/api";
import { findColor } from "@/lib/bank";
import { getContrastColor } from "@/lib/color";
import { ROLES } from "@/lib/palette";

const EXAMPLE = "3b82f6";
/** One of the answers to `palette?hex=3b82f6` */
const EXAMPLE_PALETTE = [
  "prime-sky-50",
  "tailwind-sky-950",
  `custom-${EXAMPLE}`,
  "tailwind-fuchsia-300",
  "tailwind-amber-400",
];

export const EXAMPLES = [
  { id: "closest", label: "Closest colors" },
  { id: "palette", label: "Palette" },
] as const;

export type Example = (typeof EXAMPLES)[number]["id"];

interface TryApiProps {
  example: Example;
  /** Address that all the others start with */
  start: string;
  onColorChange: (hex: string) => void;
}

const paint = (hex: string) => ({ backgroundColor: hex, color: getContrastColor(hex) });

const TryApi = ({ example, start, onColorChange }: TryApiProps) =>
  example === "closest" ? (
    <TryRequest
      key={example}
      start={start}
      prefix="closest?hex="
      initialText={EXAMPLE}
      initialAnswer={findClosest(`#${EXAMPLE}`)}
      getPath={(text) => readHex(text)?.replace("#", "closest?hex=")}
      getColor={({ hex }) => hex}
      onColorChange={onColorChange}
    >
      {/* The color is the frame of its matches: the harder an edge is to see, the closer they are */}
      {({ closest }) => (
        <ol aria-label="Closest colors" className="flex flex-col">
          {closest.map(({ name, hex, framework, match }) => (
            <li
              key={framework}
              className="flex h-10 items-center gap-2 whitespace-nowrap px-3.5 text-[15px]"
              style={paint(hex)}
            >
              <strong translate="no">{name}</strong>
              <span translate="no" className="mr-auto min-w-0 truncate">
                {getFrameworkName(framework)}
              </span>
              <span translate="no" className="tabular-nums max-sm:hidden">
                {hex}
              </span>
              <span className="text-right sm:w-[118px]">{match}</span>
            </li>
          ))}
        </ol>
      )}
    </TryRequest>
  ) : (
    <TryRequest
      key={example}
      start={start}
      prefix="palette?hex="
      initialText={EXAMPLE}
      initialAnswer={describePalette(EXAMPLE_PALETTE.map(findColor), window.location.origin)}
      // Without a color, the API chooses all five
      getPath={(text) => (text.trim() ? readHex(text)?.replace("#", "palette?hex=") : "palette")}
      getColor={({ colors }) => colors[2].hex}
      onColorChange={onColorChange}
    >
      {({ colors }) => (
        <ol aria-label="Palette" className="flex flex-col">
          {colors.map(({ name, hex, framework, role }, i) => (
            <li
              key={role}
              className="flex h-[72px] items-center justify-between gap-3 whitespace-nowrap px-3.5 leading-snug desk:h-[120px] desk:px-5"
              style={paint(hex)}
            >
              <span className="min-w-0">
                <strong translate="no" className="block truncate text-lg desk:text-[22px]">
                  {name}
                </strong>
                <span translate="no" className="block truncate">
                  {getFrameworkName(framework)}
                </span>
              </span>
              <span className="shrink-0 text-right">
                <span className="block font-semibold">{ROLES[i]}</span>
                <span translate="no" className="block tabular-nums">
                  {hex}
                </span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </TryRequest>
  );

export default TryApi;
