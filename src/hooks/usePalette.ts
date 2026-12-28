import { useEffect, useMemo, useState } from "react";
import { findColor, type BankColor } from "@/lib/bank";
import { arrange } from "@/lib/palette";

// The key dates from when these were called favorites: renaming it would empty saved palettes
const PALETTE_KEY = "favorite-colors";
const ORDER_KEY = "palette-order";

const read = (key: string): string[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(key) ?? "[]");
    // Also drops colors that a palette update has removed
    return Array.isArray(stored) ? stored.filter((id) => typeof id === "string" && findColor(id)) : [];
  } catch {
    return [];
  }
};

const useSavedIds = (key: string) => {
  const [ids, setIds] = useState(() => read(key));

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(ids));
    } catch {
      // Storage is full or blocked: the palette lasts until the page is closed
    }
  }, [key, ids]);

  return [ids, setIds] as const;
};

export const usePalette = () => {
  const [ids, setIds] = useSavedIds(PALETTE_KEY);
  /** Set once the visitor has changed a role. Until then, the roles are guessed */
  const [order, setOrder] = useSavedIds(ORDER_KEY);

  const palette = useMemo(() => ids.map((id) => findColor(id)), [ids]);

  const arranged = useMemo(() => {
    const known = order.filter((id) => ids.includes(id));
    // Oldest first: a new color takes the next free role instead of moving the others
    const added = ids.filter((id) => !known.includes(id)).reverse();
    const colors = [...known, ...added].map((id) => findColor(id));
    return known.length > 0 ? colors : arrange(colors);
  }, [ids, order]);

  return {
    palette,
    /** The same colors in the order of their roles */
    arranged,
    has: ({ id }: BankColor) => ids.includes(id),
    // The newest color comes first, where it can be seen being added
    toggle: ({ id }: BankColor) =>
      setIds((current) => (current.includes(id) ? current.filter((other) => other !== id) : [id, ...current])),
    clear: () => setIds([]),
    /** Replaces the palette with these colors, in the order of their roles */
    replace: (colors: BankColor[]) => {
      const next = colors.map(({ id }) => id);
      setIds(next);
      setOrder(next);
    },
  };
};
