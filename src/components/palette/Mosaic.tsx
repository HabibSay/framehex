import { mosaic, type MosaicShape } from "@/lib/mosaic";

/** Side of a tile. Five of them make the width of an image */
const SIZE = 216;
const HALF = SIZE / 2;

/** Straight edges go this far over the next tile. Without it, a preview smaller than the image shows a line between them */
const BLEED = 1;

const quarter = (radius: number) =>
  `M${-BLEED} ${-BLEED}H${radius}V0A${radius} ${radius} 0 0 1 0 ${radius}H${-BLEED}z`;
const half = (y: number) => `M0 ${y - BLEED}H${SIZE}V${y}A${HALF} ${HALF} 0 0 1 0 ${y}z`;
/** Two opposite corners are square, the two others round */
const LEAF = `M${-BLEED} ${-BLEED}H${HALF}V0A${HALF} ${HALF} 0 0 1 ${SIZE} ${HALF}H${SIZE + BLEED}V${SIZE + BLEED}H${HALF}V${SIZE}A${HALF} ${HALF} 0 0 1 0 ${HALF}H${-BLEED}z`;

const Shape = ({ shape, front, inner }: { shape: MosaicShape; front: string; inner: string }) => {
  switch (shape) {
    case "quarter":
      return <path d={quarter(SIZE)} fill={front} />;
    case "arcs":
      return (
        <>
          <path d={quarter(SIZE)} fill={front} />
          <path d={quarter((SIZE * 2) / 3)} fill={inner} />
          <path d={quarter(SIZE / 3)} fill={front} />
        </>
      );
    case "half":
      return <path d={half(0)} fill={front} />;
    case "halves":
      return <path d={half(0) + half(HALF)} fill={front} />;
    case "leaf":
      return <path d={LEAF} fill={front} />;
    case "circle":
      return <circle cx={HALF} cy={HALF} r={HALF} fill={front} />;
    case "ring":
      return (
        <>
          <circle cx={HALF} cy={HALF} r={HALF} fill={front} />
          <circle cx={HALF} cy={HALF} r={HALF / 2} fill={inner} />
        </>
      );
  }
};

/** A wall of tiles in the colors of the palette, 1080 wide and 864 high */
const Mosaic = ({ hexes }: { hexes: string[] }) => {
  const tiles = mosaic(hexes);
  return (
    <>
      {/* All the grounds first, so that none covers the shape of the tile before it */}
      {tiles.map(({ column, row, ground }) => (
        <rect
          key={`${column}-${row}`}
          x={column * SIZE}
          y={row * SIZE}
          width={SIZE + BLEED}
          height={SIZE + BLEED}
          fill={ground}
        />
      ))}
      {tiles.map(({ column, row, turns, ...tile }) => (
        <g
          key={`${column}-${row}`}
          transform={`translate(${column * SIZE} ${row * SIZE}) rotate(${turns * 90} ${HALF} ${HALF})`}
        >
          <Shape {...tile} />
        </g>
      ))}
    </>
  );
};

export default Mosaic;
