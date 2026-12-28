import type { ReactNode } from "react";
import { Duck, Label, Parasol, Ring, Ripples, Rope, Swimmer } from "@/components/palette/shapes";
import { CUSTOM_FRAMEWORK, getFrameworkName } from "@/data/colors";
import type { BankColor } from "@/lib/bank";
import { getContrastColor, getContrastRatio, mixColors } from "@/lib/color";
import { IMAGE_HEIGHT, IMAGE_WIDTH } from "@/lib/image";
import { LOGO_BAR, LOGO_TILES } from "@/lib/logo";
import { paint } from "@/lib/palette";
import { fitText, splitName } from "@/lib/text";

export const IMAGE_STYLES = [
  { id: "wall", label: "Wall" },
  { id: "fan", label: "Fan" },
  { id: "poster", label: "Poster" },
] as const;

export type ImageStyle = (typeof IMAGE_STYLES)[number]["id"];

interface ImageProps {
  colors: BankColor[];
  title: string;
}

const MARGIN = 56;

const Canvas = ({ background, children }: { background: string; children: ReactNode }) => (
  // The font is written out because the downloaded image leaves the page
  <svg viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`} fontFamily="Archivo, Arial, sans-serif" className="block w-full">
    <rect width={IMAGE_WIDTH} height={IMAGE_HEIGHT} fill={background} />
    {children}
  </svg>
);

const Title = ({ x = MARGIN, y, color, children }: { x?: number; y: number; color: string; children: string }) => (
  <Label x={x} y={y} size={fitText(children, IMAGE_WIDTH - 2 * x, 96, 1.2)} fill={color} weight={800} stretch={125} spacing={-2}>
    {children}
  </Label>
);

/** Logo, name and address of the site. The bar of the logo takes the main color */
const Brand = ({ x = MARGIN, y, ink, bar }: { x?: number; y: number; ink: string; bar: string }) => (
  <>
    <g transform={`translate(${x} ${y - 34})`} shapeRendering="crispEdges">
      {LOGO_TILES.map((tile) => (
        <rect key={tile.fill} {...tile} />
      ))}
      <rect x={LOGO_BAR.x - 3} y={LOGO_BAR.y - 3} width={LOGO_BAR.width + 6} height={LOGO_BAR.height + 6} />
      <rect x={LOGO_BAR.x - 1.5} y={LOGO_BAR.y - 1.5} width={LOGO_BAR.width + 3} height={LOGO_BAR.height + 3} fill="#fff" />
      <rect {...LOGO_BAR} fill={bar} />
    </g>
    <Label x={x + 62} y={y} size={32} fill={ink} weight={800} stretch={125}>
      Huewall
    </Label>
    <Label x={IMAGE_WIDTH - x} y={y} size={24} fill={ink} weight={600} anchor="end">
      huewall.pages.dev
    </Label>
  </>
);

interface SwatchTextProps {
  color: BankColor;
  x: number;
  /** Baselines of the name and of the HEX code */
  y: number;
  hexY: number;
  width: number;
  nameSize: number;
  size: number;
}

/** Name, framework and HEX code. A long name takes two lines instead of leaving its tile */
const SwatchText = ({ color, x, y, hexY, width, nameSize, size }: SwatchTextProps) => {
  const isCustom = color.framework === CUSTOM_FRAMEWORK;
  const lines = splitName(color.name);
  const source = isCustom ? "Custom color" : getFrameworkName(color.framework);
  const fontSize = Math.min(...lines.map((line) => fitText(line, width, nameSize)));
  const ink = getContrastColor(color.hex);
  return (
    <>
      {lines.map((line, i) => (
        <Label key={i} x={x} y={y + i * fontSize} size={fontSize} fill={ink} weight={800} spacing={-0.5}>
          {line}
        </Label>
      ))}
      <Label x={x} y={y + (lines.length - 1) * fontSize + size * 1.45} size={fitText(source, width, size)} fill={ink}>
        {source}
      </Label>
      {/* The name of a custom color is its code already */}
      {!isCustom && (
        <Label x={x} y={hexY} size={fitText(color.hex, width, size * 1.2)} fill={ink} weight={600}>
          {color.hex}
        </Label>
      )}
    </>
  );
};

const getShades = (color: BankColor) => color.family?.colors ?? [color];

/** Every official shade of each color, with the chosen one opened up */
const WallImage = ({ colors, title }: ImageProps) => {
  const top = 208;
  const height = 1018;
  const openHeight = 236;
  const width = IMAGE_WIDTH / colors.length;

  return (
    <Canvas background="#ffffff">
      <Title x={26} y={142} color="#000000">
        {title}
      </Title>
      {colors.map((color, column) => {
        const shades = getShades(color);
        const step = shades.indexOf(color);
        // A color without shades fills its column
        const rowHeight = (height - openHeight) / Math.max(1, shades.length - 1);
        const openY = shades.length > 1 ? step * rowHeight : (height - openHeight) / 2;
        return (
          <g key={color.id} transform={`translate(${column * width} ${top})`}>
            <g shapeRendering="crispEdges">
              {shades.length > 1 ? (
                shades.map(
                  (shade, i) =>
                    shade !== color && (
                      <rect
                        key={shade.id}
                        y={i * rowHeight + (i > step ? openHeight - rowHeight : 0)}
                        width={width + 1}
                        height={rowHeight + 1}
                        fill={shade.hex}
                      />
                    )
                )
              ) : (
                <rect width={width + 1} height={height} fill={color.hex} />
              )}
            </g>
            {/* Same marker as the selected tile on the site */}
            <g transform={`translate(0 ${openY})`}>
              <rect width={width} height={openHeight} />
              <rect x={5} y={5} width={width - 10} height={openHeight - 10} fill="#fff" />
              <rect x={10} y={10} width={width - 20} height={openHeight - 20} fill={color.hex} />
              <SwatchText color={color} x={26} y={58} hexY={206} width={width - 46} nameSize={40} size={21} />
            </g>
          </g>
        );
      })}
      <Brand x={26} y={1302} ink="#000000" bar={(colors[2] ?? colors[0]).hex} />
    </Canvas>
  );
};

/** The closest shades of the same family, from light to dark */
const getNeighbors = (color: BankColor, count: number) => {
  const shades = getShades(color);
  const step = shades.indexOf(color);
  return shades
    .filter((shade) => shade !== color)
    .sort((a, b) => Math.abs(shades.indexOf(a) - step) - Math.abs(shades.indexOf(b) - step))
    .slice(0, count)
    .sort((a, b) => shades.indexOf(a) - shades.indexOf(b));
};

/** Paint chips: every strip carries a color, and its official neighbors below */
const FanImage = ({ colors, title }: ImageProps) => {
  const colorsOfScene = paint(colors.map(({ hex }) => hex));
  // Two colors stay as close as five
  const spread = Math.min(56, 16 * (colors.length - 1));
  const chipHeight = 590;

  return (
    <Canvas background={colorsOfScene.main}>
      <defs>
        <filter id="fan-shadow" x="-30%" y="-10%" width="160%" height="120%">
          <feDropShadow dx={0} dy={6} stdDeviation={12} floodColor="#000" floodOpacity={0.32} />
        </filter>
        <clipPath id="fan-strip">
          <rect x={-96} y={-950} width={192} height={1000} rx={12} />
        </clipPath>
      </defs>
      <Title y={142} color={colorsOfScene.onMain}>
        {title}
      </Title>
      <Brand y={218} ink={colorsOfScene.onMain} bar={colorsOfScene.main} />
      {colors.map((color, i) => {
        const neighbors = getNeighbors(color, 5);
        const angle = colors.length > 1 ? (i / (colors.length - 1) - 0.5) * spread : 0;
        return (
          <g key={color.id} transform={`translate(${IMAGE_WIDTH / 2} 1345) rotate(${angle})`}>
            <rect x={-106} y={-960} width={212} height={1020} rx={20} fill="#fff" filter="url(#fan-shadow)" />
            <g clipPath="url(#fan-strip)">
              <rect x={-106} y={-960} width={212} height={1020} fill={color.hex} />
              {neighbors.length > 0 && <rect x={-106} y={-588} width={212} height={650} fill="#fff" />}
              {neighbors.map((shade, k) => (
                <rect
                  key={shade.id}
                  x={-106}
                  y={-580 + (k * chipHeight) / neighbors.length}
                  width={212}
                  height={chipHeight / neighbors.length - 8}
                  fill={shade.hex}
                />
              ))}
            </g>
            <SwatchText color={color} x={-78} y={-898} hexY={-612} width={156} nameSize={36} size={20} />
          </g>
        );
      })}
    </Canvas>
  );
};

const POOL = "M210 -40H1120V850H400A190 190 0 0 1 210 660Z";

/** The palette at work, with its colors as a caption */
const PosterImage = ({ colors, title }: ImageProps) => {
  const { bg, text, main, accent, detail, swimmer, rim, ripple } = paint(colors.map(({ hex }) => hex));
  const gap = 8;
  const width = (IMAGE_WIDTH - 2 * MARGIN - gap * (colors.length - 1)) / colors.length;

  return (
    <Canvas background={bg}>
      <path d={POOL} fill={rim} transform="translate(-22 22)" />
      <path d={POOL} fill={main} />
      <Ripples
        at={[
          [330, 110, 1.6],
          [640, 70, 1.8],
          [300, 420, 1.6],
          [560, 350, 1.8],
          [880, 480, 1.6],
          [420, 760, 1.6],
          [700, 620, 1.8],
          [930, 780, 1.6],
          [330, 600, 1.4],
        ]}
        color={ripple}
        width={7}
      />
      <Rope d="M210 540H1080" width={15} color={bg} otherColor={accent} />
      <Swimmer x={760} y={700} scale={2} suit={swimmer} cap={accent} wake={ripple} />
      <Ring x={480} y={230} r={92} turn={20} color={detail} otherColor={bg} />
      <Duck x={780} y={330} turn={-160} scale={1.7} body={accent} beak={detail} eyes={text} />
      <Parasol x={1000} y={120} r={210} turn={10} color={accent} otherColor={bg} />
      <Parasol x={158} y={742} r={172} turn={4} color={detail} otherColor={accent} />

      <Title y={1036} color={text}>
        {title}
      </Title>
      {colors.map((color, i) => (
        <g key={color.id} transform={`translate(${MARGIN + i * (width + gap)} 1076)`}>
          <rect
            width={width}
            height={136}
            rx={14}
            fill={color.hex}
            // A chip that would vanish into the background gets an edge
            stroke={getContrastRatio(color.hex, bg) < 1.25 ? mixColors(bg, getContrastColor(bg), 0.3) : "none"}
            strokeWidth={2}
          />
          <SwatchText color={color} x={16} y={34} hexY={118} width={width - 28} nameSize={24} size={15} />
        </g>
      ))}
      <Brand y={1302} ink={text} bar={main} />
    </Canvas>
  );
};

const IMAGES = { wall: WallImage, fan: FanImage, poster: PosterImage };

const PaletteImage = ({ style, ...props }: ImageProps & { style: ImageStyle }) => {
  const Image = IMAGES[style];
  return <Image {...props} />;
};

export default PaletteImage;
