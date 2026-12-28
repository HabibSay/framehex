import type { ReactNode } from "react";
import Mosaic from "@/components/palette/Mosaic";
import { Label } from "@/components/palette/shapes";
import { CUSTOM_FRAMEWORK, getFrameworkName } from "@/data/colors";
import type { BankColor } from "@/lib/bank";
import { getContrastColor, getContrastRatio, mixColors } from "@/lib/color";
import { IMAGE_HEIGHT, IMAGE_WIDTH } from "@/lib/image";
import { LOGO_BAR, LOGO_TILES } from "@/lib/logo";
import { fitText, splitName } from "@/lib/text";

export const IMAGE_STYLES = [
  { id: "wall", label: "Wall" },
  { id: "stack", label: "Stack" },
  { id: "mosaic", label: "Mosaic" },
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
  /** Black or white on the color itself, unless the text is next to it */
  ink?: string;
  x: number;
  /** Baselines of the name and of the HEX code */
  y: number;
  hexY: number;
  width: number;
  nameSize: number;
  size: number;
  /** For a name that already fits */
  isOneLine?: boolean;
}

/** Name, framework and HEX code. A long name takes two lines instead of leaving its tile */
const SwatchText = ({
  color,
  ink = getContrastColor(color.hex),
  x,
  y,
  hexY,
  width,
  nameSize,
  size,
  isOneLine,
}: SwatchTextProps) => {
  const isCustom = color.framework === CUSTOM_FRAMEWORK;
  const lines = isOneLine ? [color.name] : splitName(color.name);
  const source = isCustom ? "Custom color" : getFrameworkName(color.framework);
  const fontSize = Math.min(...lines.map((line) => fitText(line, width, nameSize)));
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

/** Half of the width and of the height of the top of a slab, and where its center is */
const SLAB = { x: 376, width: 320, height: 185 };

/** A slab seen from above. Its top has the exact color, its sides are in the shade */
const Slab = ({ hex, y, thickness }: { hex: string; y: number; thickness: number }) => {
  const { x, width, height } = SLAB;
  // Darker sides would vanish on a color that is almost black
  const isDark = getContrastRatio(hex, "#000000") < 1.6;
  const left = isDark ? mixColors(hex, "#ffffff", 0.18) : mixColors(hex, "#000000", 0.14);
  const right = isDark ? mixColors(hex, "#ffffff", 0.1) : mixColors(hex, "#000000", 0.3);
  return (
    <>
      {/* Under the other faces, so that no line shows between them */}
      <path
        d={`M${x} ${y - height}L${x + width} ${y}v${thickness}L${x} ${y + height + thickness}L${x - width} ${y + thickness}v${-thickness}z`}
        fill={left}
      />
      <path d={`M${x + width} ${y}L${x} ${y + height}v${thickness}L${x + width} ${y + thickness}z`} fill={right} />
      <path
        d={`M${x} ${y - height}L${x + width} ${y}L${x} ${y + height}L${x - width} ${y}z`}
        fill={hex}
        stroke={isDark ? left : "none"}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </>
  );
};

/** One slab per color, the background on top */
const StackImage = ({ colors, title }: ImageProps) => {
  const top = 276;
  const bottom = 1306;
  const slabHeight = 2 * SLAB.height;
  /** Part of the distance between two slabs that they fill */
  const fill = 0.36;
  // Fewer slabs are thicker and further apart, up to a point
  const step = Math.min(250, (bottom - top - slabHeight) / (colors.length - 1 + fill));
  const thickness = step * fill;
  const start = (top + bottom - step * (colors.length - 1) - thickness) / 2;
  const slabs = colors.map((color, i) => ({ color, y: start + i * step }));
  const textX = SLAB.x + SLAB.width + 40;
  const textWidth = IMAGE_WIDTH - MARGIN - textX;
  // One size for all the names, set by the longest one
  const nameSize = Math.min(...colors.map(({ name }) => fitText(name, textWidth, 40)));

  return (
    <Canvas background="#000000">
      <Title y={142} color="#ffffff">
        {title}
      </Title>
      <Brand y={218} ink="#ffffff" bar={(colors[2] ?? colors[0]).hex} />
      {/* From the bottom up */}
      {[...slabs].reverse().map(({ color, y }) => (
        <Slab key={color.id} hex={color.hex} y={y} thickness={thickness} />
      ))}
      {slabs.map(({ color, y }) => {
        const center = y + thickness / 2;
        return (
          <SwatchText
            key={color.id}
            color={color}
            ink="#ffffff"
            x={textX}
            y={center - 10}
            hexY={center + 52}
            width={textWidth}
            nameSize={nameSize}
            size={21}
            isOneLine
          />
        );
      })}
    </Canvas>
  );
};

/** Tiles that show how the colors look side by side, with their names as a caption */
const MosaicImage = ({ colors, title }: ImageProps) => {
  const hexes = colors.map(({ hex }) => hex);
  const [bg, text = getContrastColor(bg)] = hexes;
  const ink = getContrastRatio(text, bg) >= 3 ? text : getContrastColor(bg);
  const gap = 8;
  const width = (IMAGE_WIDTH - 2 * MARGIN - gap * (colors.length - 1)) / colors.length;

  return (
    <Canvas background={bg}>
      <Mosaic hexes={hexes} />
      <Title y={1010} color={ink}>
        {title}
      </Title>
      {colors.map((color, i) => (
        <g key={color.id} transform={`translate(${MARGIN + i * (width + gap)} 1054)`}>
          <rect
            width={width}
            height={150}
            rx={14}
            fill={color.hex}
            // A chip that would vanish into the background gets an edge
            stroke={getContrastRatio(color.hex, bg) < 1.25 ? mixColors(bg, getContrastColor(bg), 0.3) : "none"}
            strokeWidth={2}
          />
          <SwatchText color={color} x={16} y={38} hexY={130} width={width - 28} nameSize={26} size={17} />
        </g>
      ))}
      <Brand y={1302} ink={ink} bar={(colors[2] ?? colors[0]).hex} />
    </Canvas>
  );
};

const IMAGES = { wall: WallImage, stack: StackImage, mosaic: MosaicImage };

const PaletteImage = ({ style, ...props }: ImageProps & { style: ImageStyle }) => {
  const Image = IMAGES[style];
  return <Image {...props} />;
};

export default PaletteImage;
