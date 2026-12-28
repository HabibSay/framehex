export const LOGO_SIZE = 48;

/** The # of a HEX code, drawn as a frame. Its sides are multiples of 3, to stay sharp at 16 and 32 pixels */
export const LOGO_FRAME = "M6 0h9v6h18v-6h9v6h6v9h-6v18h6v9h-6v6h-9v-6h-18v6h-9v-6h-6v-9h6v-18h-6v-9h6z";

/** The color inside the frame: the selected one */
export const LOGO_CENTER = { x: 15, y: 15, width: 18, height: 18 };

/** The logo as an icon for the browser tab. The frame turns white in a dark browser */
export const createFavicon = (hex: string) => {
  const { x, y, width, height } = LOGO_CENTER;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO_SIZE} ${LOGO_SIZE}" shape-rendering="crispEdges"><style>@media (prefers-color-scheme: dark) { path { fill: #fff } }</style><path d="${LOGO_FRAME}"/><rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${hex}"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};
