import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { buildWall, describeSource, type BankColor, type Zone } from "@/lib/bank";

interface WallProps {
  colors: BankColor[];
  zone?: Zone;
  selected: BankColor;
  onSelect: (color: BankColor) => void;
  onZoneChange: (zone: Zone) => void;
}

const ARROWS: Record<string, [column: number, row: number]> = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
};

const clamp = (value: number, last: number) => Math.min(last, Math.max(0, value));

const percent = (part: number, total: number) => `${+((part * 100) / total).toFixed(3)}%`;

/** One gradient per column instead of one element per color: the bank holds thousands */
const paintColumn = (column: BankColor[]) =>
  `linear-gradient(to bottom, ${column
    .map(({ hex }, i) => `${hex} ${percent(i, column.length)} ${percent(i + 1, column.length)}`)
    .join(", ")})`;

const getColorUnder = (event: MouseEvent, column: BankColor[]) => {
  const { top, height } = event.currentTarget.getBoundingClientRect();
  return column[clamp(Math.floor(((event.clientY - top) / height) * column.length) || 0, column.length - 1)];
};

const Wall = ({ colors, zone, selected, onSelect, onZoneChange }: WallProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<BankColor>();
  const isPhone = useMediaQuery("(max-width: 1023.98px)");
  const wall = useMemo(
    () => (isPhone ? buildWall(colors, 330, 116, 58) : buildWall(colors, 922, 300, 58)),
    [colors, isPhone]
  );
  const columns = wall.flatMap((part) => part.columns);
  const markedColumn = columns.findIndex((column) => column.some(({ id }) => id === selected.id));

  // Arrow keys can move the mark to another column: the focus goes along
  useEffect(() => {
    if (document.activeElement instanceof HTMLElement && document.activeElement.dataset.column) {
      ref.current?.querySelector<HTMLElement>("[data-column][tabindex='0']")?.focus();
    }
  }, [selected.id]);

  const handleKeyDown = (event: KeyboardEvent) => {
    const move = ARROWS[event.key];
    if (!move) return;
    event.preventDefault();
    const row = columns[markedColumn]?.findIndex(({ id }) => id === selected.id) ?? 0;
    const column = columns[clamp(Math.max(0, markedColumn) + move[0], columns.length - 1)];
    onSelect(column[clamp(row + move[1], column.length - 1)]);
  };

  const renderColumn = (column: BankColor[], index: number, name: Zone) => {
    const isMarked = index === markedColumn;
    const row = column.findIndex(({ id }) => id === selected.id);
    return (
      <button
        key={column[0].id}
        type="button"
        data-column={index}
        tabIndex={index === Math.max(0, markedColumn) ? 0 : -1}
        aria-label={`${isMarked ? `${selected.name}, ${describeSource(selected)}` : `${name} shades`}. Use the arrow keys to move.`}
        onKeyDown={handleKeyDown}
        // Enter and Space also click, but without a position
        onClick={(event) =>
          onSelect(event.detail > 0 ? getColorUnder(event, column) : isMarked ? selected : column[column.length >> 1])
        }
        onPointerMove={(event: PointerEvent) =>
          event.pointerType === "mouse" && setHovered(getColorUnder(event, column))
        }
        className="relative min-w-0 flex-1 cursor-crosshair focus-visible:z-[2]"
        style={{ background: paintColumn(column) }}
      >
        {isMarked && (
          <span
            className="pointer-events-none absolute -inset-x-[5px] z-[1] border-[3px] border-white outline outline-2 outline-black"
            style={{
              top: `calc(${percent(row, column.length)} - 5px)`,
              height: `calc(${percent(1, column.length)} + 10px)`,
              backgroundColor: selected.hex,
            }}
          />
        )}
      </button>
    );
  };

  let index = 0;

  return (
    <>
      <p className="flex min-h-6 items-center gap-2.5 text-base">
        {hovered ? (
          <>
            <span className="h-6 w-6 shrink-0" style={{ backgroundColor: hovered.hex }} />
            <span translate="no">{`${hovered.name}, ${describeSource(hovered)}, ${hovered.hex}`}</span>
          </>
        ) : (
          <span>Pick a color name, then a shade. Click its code to copy it.</span>
        )}
      </p>
      <div
        ref={ref}
        role="group"
        aria-label="Color wall"
        onPointerLeave={() => setHovered(undefined)}
        className="flex flex-wrap gap-x-1.5 gap-y-2 desk:flex-nowrap"
      >
        {wall.map((part) => (
          <div
            key={part.zone}
            className="flex min-w-[56px] flex-[1_1_18%] flex-col desk:flex-[var(--count)_1_0]"
            style={{ "--count": part.count } as CSSProperties}
          >
            <div className="flex h-[116px] desk:h-[clamp(200px,32vh,300px)]">
              {part.columns.map((column) => renderColumn(column, index++, part.zone))}
            </div>
            <button
              type="button"
              aria-pressed={part.zone === zone}
              onClick={() => onZoneChange(part.zone)}
              className={`min-h-11 font-semibold [font-stretch:90%] ${part.zone === zone ? "bg-ink text-ground" : ""}`}
            >
              {part.zone}
            </button>
          </div>
        ))}
      </div>
    </>
  );
};

export default Wall;
