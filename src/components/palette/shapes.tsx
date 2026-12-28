import type { ReactNode } from "react";

// The pieces that the examples and the images are drawn with, seen from above

interface LabelProps {
  x: number;
  y: number;
  size: number;
  fill: string;
  weight?: number;
  /** In percent, see the font of the page */
  stretch?: number;
  spacing?: number;
  anchor?: "middle" | "end";
  opacity?: number;
  children: ReactNode;
}

export const Label = ({ size, weight = 500, stretch, spacing, anchor, children, ...rest }: LabelProps) => (
  <text
    {...rest}
    fontSize={size}
    fontWeight={weight}
    letterSpacing={spacing}
    textAnchor={anchor}
    // Narrow words need a clearer space between them
    style={stretch ? { fontStretch: `${stretch}%`, wordSpacing: stretch < 100 ? "0.06em" : undefined } : undefined}
  >
    {children}
  </text>
);

interface LineProps {
  d: string;
  color: string;
  width: number;
  opacity?: number;
}

export const Line = ({ d, color, width, opacity }: LineProps) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={width}
    strokeOpacity={opacity}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

interface PlaceProps {
  x: number;
  y: number;
  /** In degrees */
  turn?: number;
  scale?: number;
}

const place = ({ x, y, turn = 0, scale = 1 }: PlaceProps) => `translate(${x} ${y}) rotate(${turn}) scale(${scale})`;

interface TwoColors {
  color: string;
  otherColor: string;
}

const PANELS = 8;

export const Parasol = ({ x, y, r, turn = 0, color, otherColor }: PlaceProps & TwoColors & { r: number }) => {
  const point = (panel: number, radius = r) => {
    const angle = (panel / PANELS) * 2 * Math.PI;
    return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
  };
  // The edge of each panel curves in a little, like stretched cloth
  const drawPanels = (first: number) =>
    Array.from({ length: PANELS / 2 }, (_, i) => first + i * 2)
      .map((panel) => `M0 0L${point(panel)}Q${point(panel + 0.5, r * 0.97)} ${point(panel + 1)}Z`)
      .join("");

  return (
    <g transform={place({ x, y })}>
      <circle cx={r * 0.2} cy={r * 0.26} r={r * 0.97} fillOpacity={0.16} />
      <g transform={`rotate(${turn})`}>
        <path d={drawPanels(0)} fill={color} />
        <path d={drawPanels(1)} fill={otherColor} />
        <circle r={r * 0.08} fill={otherColor} />
      </g>
    </g>
  );
};

export const Ring = ({ x, y, r, turn = 0, color, otherColor }: PlaceProps & TwoColors & { r: number }) => {
  const width = r * 0.52;
  const length = 2 * Math.PI * r;
  return (
    <g transform={place({ x, y, turn })} fill="none" strokeWidth={width}>
      <circle cx={r * 0.16} cy={r * 0.2} r={r} stroke="#000" strokeOpacity={0.16} />
      <circle r={r} stroke={otherColor} />
      <circle r={r} stroke={color} strokeDasharray={length / 8} />
      <circle
        r={r}
        stroke="#fff"
        strokeOpacity={0.3}
        strokeWidth={width * 0.16}
        strokeDasharray={`${length * 0.2} ${length}`}
        transform="rotate(190) scale(0.92)"
      />
    </g>
  );
};

interface SwimmerProps extends PlaceProps {
  suit: string;
  cap: string;
  wake: string;
}

export const Swimmer = ({ suit, cap, wake, ...position }: SwimmerProps) => (
  <g transform={place(position)}>
    <Line d="M-74 -13q-22 -7 -46 -5M-74 13q-22 7 -46 5M-82 0h-44" color={wake} width={4} />
    <Line d="M8 -12L58 -10M6 12Q-6 25 -26 22" color={suit} width={7.5} />
    <path d="M12 -14C16 -8 16 8 12 14C-4 15 -20 10 -34 7L-34 -7C-20 -10 -4 -15 12 -14Z" fill={suit} />
    <Line d="M-32 -3.5L-66 -6M-32 3.5L-66 5" color={suit} width={7} />
    <circle cx={20} r={10.5} fill={cap} />
    <Line d="M23 -6q4 6 0 12" color="#fff" width={2} opacity={0.55} />
  </g>
);

interface DuckProps extends PlaceProps {
  body: string;
  beak: string;
  eyes: string;
}

export const Duck = ({ body, beak, eyes, ...position }: DuckProps) => (
  <g transform={place(position)}>
    <path d="M-25 11C-25 -9 -3 -15 13 -11C27 -7 31 11 21 23C9 35 -25 31 -25 11Z" fillOpacity={0.16} />
    <path d="M-34 -4C-26 -20 -4 -24 10 -18C24 -12 26 6 14 16C0 26 -28 22 -34 -4Z" fill={body} />
    <path d="M22 -5L40 0L22 5Z" fill={beak} />
    <circle cx={14} r={14} fill={body} />
    <circle cx={19} cy={-6} r={2.2} fill={eyes} />
    <circle cx={19} cy={6} r={2.2} fill={eyes} />
    <Line d="M-20 2q10 8 20 2" color="#000" width={2.5} opacity={0.2} />
  </g>
);

interface RipplesProps {
  /** Where each one starts, and its size */
  at: [x: number, y: number, size?: number][];
  color: string;
  width: number;
}

export const Ripples = ({ at, color, width }: RipplesProps) => (
  <Line
    d={at
      .map(([x, y, size = 1]) => `M${x} ${y}q${9 * size} ${-8 * size} ${18 * size} 0t${18 * size} 0t${18 * size} 0`)
      .join("")}
    color={color}
    width={width}
  />
);

/** The floating line between two lanes */
export const Rope = ({ d, width, color, otherColor }: TwoColors & { d: string; width: number }) => (
  <g fill="none" strokeWidth={width}>
    <path d={d} stroke={color} />
    <path d={d} stroke={otherColor} strokeDasharray={26} />
  </g>
);
