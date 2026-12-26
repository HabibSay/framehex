import { useEffect } from "react";
import { createFavicon, LOGO_BAR, LOGO_SIZE, LOGO_TILES } from "@/lib/logo";

const { x, y, width, height } = LOGO_BAR;

const Logo = ({ color }: { color: string }) => {
  useEffect(() => {
    document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.setAttribute("href", createFavicon(color));
  }, [color]);

  return (
    <div className="flex items-center gap-3">
      <svg aria-hidden="true" viewBox={`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`} className="h-[30px] w-[30px] shrink-0" shapeRendering="crispEdges">
        {LOGO_TILES.map((tile) => (
          <rect key={tile.fill} {...tile} />
        ))}
        {/* Same marker as the selected tile on the wall */}
        <rect x={x - 3} y={y - 3} width={width + 6} height={height + 6} fill="#000" />
        <rect x={x - 1.5} y={y - 1.5} width={width + 3} height={height + 3} fill="#fff" />
        <rect {...LOGO_BAR} fill={color} />
      </svg>
      <span className="type-widest text-[22px] font-extrabold">Huewall</span>
    </div>
  );
};

export default Logo;
