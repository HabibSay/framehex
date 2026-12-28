export type MosaicShape = "quarter" | "arcs" | "half" | "halves" | "leaf" | "circle" | "ring";

/** Shape, then the roles of its ground, its front and its inner color, then its quarter turns */
type Tile = [shape: MosaicShape, ground: number, front: number, inner: number, turns: number];

// Every role is a ground and a front about as often as the others. The background fades into the caption below
const ROWS: Tile[][] = [
  [["quarter", 2, 3, 0, 0], ["arcs", 0, 1, 4, 1], ["half", 3, 1, 0, 0], ["quarter", 4, 0, 1, 2], ["ring", 1, 2, 3, 0]],
  [["leaf", 0, 4, 1, 0], ["circle", 2, 0, 1, 0], ["quarter", 1, 4, 0, 3], ["halves", 0, 2, 1, 0], ["quarter", 3, 1, 0, 1]],
  [["quarter", 1, 0, 2, 1], ["halves", 3, 4, 0, 1], ["ring", 0, 1, 2, 0], ["arcs", 4, 3, 1, 3], ["leaf", 2, 0, 1, 1]],
  [["circle", 4, 3, 0, 0], ["quarter", 0, 2, 1, 2], ["leaf", 4, 1, 0, 1], ["quarter", 2, 0, 1, 0], ["half", 0, 4, 1, 3]],
];

/** Only uses the colors of the palette, two at least. With fewer than five, neighbors still differ inside a tile */
export const mosaic = (hexes: string[]) => {
  const pick = (role: number, ...taken: number[]) => {
    const start = role % hexes.length;
    // With two colors, the inner one can only differ from the front
    const free = [0, 1, 2, 3, 4].map((step) => (start + step) % hexes.length);
    return free.find((index) => !taken.includes(index)) ?? free.find((index) => index !== taken[0]) ?? start;
  };

  return ROWS.flatMap((tiles, row) =>
    tiles.map(([shape, groundRole, frontRole, innerRole, turns], column) => {
      const ground = pick(groundRole);
      const front = pick(frontRole, ground);
      const inner = pick(innerRole, front, ground);
      return { shape, column, row, turns, ground: hexes[ground], front: hexes[front], inner: hexes[inner] };
    })
  );
};
