import { LOGO_CENTER, LOGO_FRAME, LOGO_SIZE } from "@/lib/logo";

const Logo = () => (
  <div className="flex items-center gap-2.5">
    <svg aria-hidden="true" viewBox={`0 0 ${LOGO_SIZE} ${LOGO_SIZE}`} className="h-8 w-8 shrink-0" shapeRendering="crispEdges">
      <path d={LOGO_FRAME} fill="currentColor" />
      <rect {...LOGO_CENTER} />
    </svg>
    <span className="type-widest text-[22px] font-extrabold [@container(max-width:700px)]:text-xl">FrameHex</span>
  </div>
);

export default Logo;
