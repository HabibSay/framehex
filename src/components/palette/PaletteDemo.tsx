import PoolApp from "@/components/palette/PoolApp";
import PoolSite from "@/components/palette/PoolSite";
import { simulateVision, type Vision } from "@/lib/color";
import { paint } from "@/lib/palette";

const SHADOW = "0 2.2cqw 4.4cqw rgb(0 0 0 / 0.36)";

/** The palette at work, on a computer and on a phone. Sizes follow the width of the stage (cqw) */
const PaletteDemo = ({ hexes, vision }: { hexes: string[]; vision: Vision }) => {
  const colors = paint(hexes, (hex) => simulateVision(hex, vision));

  return (
    <div
      role="img"
      aria-label="The website of a swimming pool and its booking app, in the colors of the palette"
      translate="no"
      style={{ backgroundColor: colors.accent }}
    >
      <div className="relative mx-auto aspect-[390/816] max-w-[1376px] overflow-hidden [container-type:inline-size] sm:aspect-[1376/830]">
        <div
          className="absolute left-[4%] top-[2.7%] w-[92%] overflow-hidden rounded-[3cqw] sm:top-[6%] sm:w-[73%] sm:rounded-[1.2cqw]"
          style={{ boxShadow: SHADOW }}
        >
          <PoolSite paint={colors} />
        </div>
        <div
          className="absolute left-[18%] top-[29%] w-[64%] overflow-hidden rounded-[12.5cqw] border-[2.2cqw] border-black sm:left-[72.5%] sm:top-[13.5%] sm:w-[22.4%] sm:rounded-[3.6cqw] sm:border-[0.65cqw]"
          style={{ backgroundColor: colors.text, boxShadow: SHADOW }}
        >
          <PoolApp paint={colors} />
        </div>
      </div>
    </div>
  );
};

export default PaletteDemo;
