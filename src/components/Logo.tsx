import { useEffect } from "react";
import { createFavicon, LOGO_CENTER, LOGO_FRAME, LOGO_SIZE } from "@/lib/logo";

const Logo = ({ color }: { color: string }) => {
  useEffect(() => {
    document.querySelector('link[rel="icon"][type="image/svg+xml"]')?.setAttribute("href", createFavicon(color));
  }, [color]);

  return (
    <div className="flex items-center gap-2.5">
      <svg aria-hidden="true" viewBox={`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`} className="h-8 w-8 shrink-0" shapeRendering="crispEdges">
        <path d={LOGO_FRAME} fill="currentColor" />
        <rect {...LOGO_CENTER} fill={color} />
      </svg>
      <span className="type-widest text-[22px] font-extrabold [@container(max-width:700px)]:text-xl">FrameHex</span>
    </div>
  );
};

export default Logo;
