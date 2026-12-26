import { useEffect, useMemo, useState } from "react";
import { findColor, type BankColor } from "@/lib/bank";

// The key dates from when these were called favorites: renaming it would empty saved palettes
const STORAGE_KEY = "favorite-colors";

const readPalette = (): string[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    // Also drops colors that a palette update has removed
    return Array.isArray(stored) ? stored.filter((id) => typeof id === "string" && findColor(id)) : [];
  } catch {
    return [];
  }
};

export const usePalette = () => {
  const [ids, setIds] = useState(readPalette);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage is full or blocked: the palette lasts until the page is closed
    }
  }, [ids]);

  return {
    palette: useMemo(() => ids.map((id) => findColor(id)), [ids]),
    has: ({ id }: BankColor) => ids.includes(id),
    // The newest color comes first, where it can be seen being added
    toggle: ({ id }: BankColor) =>
      setIds((current) => (current.includes(id) ? current.filter((other) => other !== id) : [id, ...current])),
    clear: () => setIds([]),
  };
};
