import { useEffect, useMemo, useState } from "react";
import { colors, getColorId, type ColorData } from "@/data/colors";

const STORAGE_KEY = "favorite-colors";

const colorsById = new Map(colors.map((color) => [getColorId(color), color]));

const readFavorites = (): string[] => {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    // Also drops colors that a palette update has removed
    return Array.isArray(stored) ? stored.filter((id) => colorsById.has(id)) : [];
  } catch {
    return [];
  }
};

export const useFavorites = () => {
  const [ids, setIds] = useState(readFavorites);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
    } catch {
      // Storage is full or blocked: favorites last until the page is closed
    }
  }, [ids]);

  const favorites = useMemo(() => ids.map((id) => colorsById.get(id) as ColorData), [ids]);
  const favoriteIds = useMemo(() => new Set(ids), [ids]);

  const toggleFavorite = (color: ColorData) => {
    const id = getColorId(color);
    setIds((current) => (current.includes(id) ? current.filter((other) => other !== id) : [...current, id]));
  };

  return { favorites, favoriteIds, toggleFavorite, clearFavorites: () => setIds([]) };
};
