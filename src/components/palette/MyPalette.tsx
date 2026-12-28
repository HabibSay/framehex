import { useState } from "react";
import FrameworkSelect from "@/components/FrameworkSelect";
import PageTitle from "@/components/PageTitle";
import PaletteCode from "@/components/palette/PaletteCode";
import PaletteDemo from "@/components/palette/PaletteDemo";
import PalettePairs from "@/components/palette/PalettePairs";
import PaletteShare from "@/components/palette/PaletteShare";
import PaletteTiles, { EmptyTiles } from "@/components/palette/PaletteTiles";
import SectionTitle from "@/components/palette/SectionTitle";
import type { BankColor } from "@/lib/bank";
import { VISIONS, type Vision } from "@/lib/color";
import { generatePalette } from "@/lib/generate";
import { ROLES, shuffle } from "@/lib/palette";

interface MyPaletteProps {
  /** In the order of their roles */
  colors: BankColor[];
  /** Whether the colors are the visitor's own, or come from a link or from the generator */
  isSaved: boolean;
  /** Whether keeping these colors replaces others */
  hasOwnPalette: boolean;
  onChange: (colors: BankColor[]) => void;
  onGenerate: (colors: BankColor[]) => void;
  onKeep: () => void;
  onBrowse: () => void;
}

const getIntroduction = (count: number, isSaved: boolean, hasOwnPalette: boolean) => {
  if (count === 0) return "Generate one from the official shades, or choose your colors one by one on the wall.";
  if (count === 1) return "Lock this color and generate the others, or choose them on the wall.";
  if (isSaved) return "Each color has a role in the examples below. Change it on the color itself.";
  return `${
    hasOwnPalette ? "Your own palette has not changed. " : ""
  }Lock the colors you like and generate the others, then keep the palette.`;
};

const MyPalette = ({ colors, isSaved, hasOwnPalette, onChange, onGenerate, onKeep, onBrowse }: MyPaletteProps) => {
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [framework, setFramework] = useState("all");
  const [vision, setVision] = useState<Vision>("normal");
  // The examples have one place per role
  const shown = colors.slice(0, ROLES.length);
  const isUsable = colors.length > 1;

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-4 pt-1">
        <div className="mr-auto flex min-w-0 flex-col gap-1.5">
          <PageTitle>{isSaved ? "My palette" : "Unsaved palette"}</PageTitle>
          <p className="text-balance">{getIntroduction(colors.length, isSaved, hasOwnPalette)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {!isSaved && (
            <button type="button" onClick={onKeep} className="button border border-ink max-sm:order-1">
              {hasOwnPalette ? "Replace my palette" : "Keep this palette"}
            </button>
          )}
          {!isUsable && (
            <button type="button" onClick={onBrowse} className="button border border-ink max-sm:order-1">
              Choose on the wall
            </button>
          )}
          <FrameworkSelect label="Generate from" value={framework} onChange={setFramework} />
          <button
            type="button"
            onClick={() => onGenerate(generatePalette(colors, lockedIds, framework))}
            className="button bg-ink text-ground"
          >
            Generate
          </button>
        </div>
      </div>

      {colors.length === 0 ? (
        <EmptyTiles />
      ) : (
        <PaletteTiles
          colors={colors}
          lockedIds={lockedIds}
          onChange={onChange}
          onToggleLock={({ id }) =>
            setLockedIds((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]))
          }
        />
      )}

      {isUsable && (
        <div className="flex flex-col gap-9 pt-2">
          <section aria-label="See it in use" className="flex flex-col gap-3.5">
            <SectionTitle title="See it in use">
              <button
                type="button"
                onClick={() => onChange(shuffle(colors))}
                className="button bg-ink text-ground desk:order-1"
              >
                Shuffle roles
              </button>
              <label className="flex items-center gap-2 max-sm:basis-full">
                <span className="whitespace-nowrap">Seen with</span>
                <select
                  value={vision}
                  onChange={(event) => setVision(event.target.value as Vision)}
                  className="h-11 min-w-0 rounded-md bg-field px-2.5 text-base font-semibold"
                >
                  {VISIONS.map(({ id, label }) => (
                    <option key={id} value={id}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </SectionTitle>
            {colors.length > ROLES.length && (
              <p>{`The examples, the pairs and the images use the first ${ROLES.length} colors. The code has all of them.`}</p>
            )}
            <div className="max-sm:-mx-4">
              <PaletteDemo hexes={shown.map(({ hex }) => hex)} vision={vision} />
            </div>
          </section>
          <PalettePairs
            colors={shown}
            onReplace={(from, to) => onChange(colors.map((color) => (color === from ? to : color)))}
          />
          <PaletteCode colors={colors} />
          <PaletteShare colors={colors} shown={shown} />
        </div>
      )}
    </>
  );
};

export default MyPalette;
