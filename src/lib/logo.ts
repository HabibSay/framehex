export const LOGO_SIZE = 45;

// Two columns of the wall, drawn from Tailwind CSS shades
const COLUMNS = [
  { x: 0, colors: ["#ffdf20", "#ff8904", "#fb2c36", "#c70036", "#460809"] },
  { x: 30, colors: ["#a2f4fd", "#00bcff", "#155dfc", "#372aac", "#1e1a4d"] },
];

export const LOGO_TILES = COLUMNS.flatMap(({ x, colors }) =>
  colors.map((fill, index) => ({ x, y: index * 9, width: 15, height: 9, fill }))
);

/** The tile that joins both columns into an H takes the selected color */
export const LOGO_BAR = { x: 15, y: 18, width: 15, height: 9 };

/** The logo as an icon for the browser tab, on a grid that stays sharp at 16 pixels */
export const createFavicon = (hex: string) => {
  const rects = [...LOGO_TILES, { ...LOGO_BAR, fill: hex }].map(
    ({ x, y, width, height, fill }) => `<path fill="${fill}" d="M${x} ${y}h${width}v${height}h-${width}z"/>`
  );
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" shape-rendering="crispEdges">${rects.join("")}</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
