import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { colors, frameworks, getColorFamily, type ColorData } from "@/data/colors";
import { COLOR_FORMATS, parseHex, sortByDistance, type ColorFormat } from "@/lib/color";

const PAGE_SIZE = 20;

export type View = "cards" | "compact";

export interface ColorGroup {
  name: string;
  /** Shades of one family, as opposed to a mix of unrelated colors */
  isFamily: boolean;
  colors: ColorData[];
}

const shuffle = (list: ColorData[]) => {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const getFamilies = (framework: string) => [
  ...new Set(
    colors
      .filter((color) => framework === "all" || color.framework === framework)
      .map((color) => getColorFamily(color.name))
  ),
];

export const useColorFiltering = (favorites: ColorData[]) => {
  // The URL is the only place filters live, so a view can be shared or bookmarked
  const [params, setParams] = useSearchParams();

  const searchTerm = params.get("q") ?? "";
  const frameworkParam = params.get("framework");
  const framework = frameworks.some(({ id }) => id === frameworkParam) ? frameworkParam : "all";
  const families = useMemo(() => getFamilies(framework), [framework]);
  const shade = families.includes(params.get("shade")) ? params.get("shade") : "all";
  const theme = params.get("theme") === "dark" && framework === "spectrum" ? "dark" : "light";
  const format: ColorFormat = COLOR_FORMATS.find(({ id }) => id === params.get("format"))?.id ?? "hex";
  const view: View = params.get("view") === "compact" ? "compact" : "cards";
  const showFavorites = params.get("favorites") === "1";

  // An empty value or a default leaves the URL
  const update = (changes: Record<string, string>, replace = false) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace }
    );
  const unless = (fallback: string, value: string) => (value === fallback ? "" : value);

  // Shuffled once, so colors already on screen keep their place when loading more
  const [shuffledColors] = useState(() => shuffle(colors));

  const searchedHex = parseHex(searchTerm);

  const matches = useMemo(() => {
    const source = showFavorites ? favorites : framework === "all" ? shuffledColors : colors;
    const query = searchTerm.trim().toLowerCase();
    const filtered = source.filter((color) => {
      if (framework !== "all" && color.framework !== framework) return false;
      if (shade !== "all" && getColorFamily(color.name) !== shade) return false;
      // Favorites can come from both Spectrum themes, so they are never hidden
      if (color.framework === "spectrum" && !showFavorites && !color.category.toLowerCase().startsWith(`${theme}/`)) {
        return false;
      }
      return !!searchedHex || color.name.toLowerCase().includes(query) || color.hex.includes(query);
    });
    return searchedHex ? sortByDistance(filtered, searchedHex) : filtered;
  }, [favorites, framework, searchTerm, searchedHex, shade, showFavorites, shuffledColors, theme]);

  // Loading more applies to the current filters only: changing them starts over
  const filterKey = [framework, shade, theme, searchTerm, showFavorites].join("|");
  const [page, setPage] = useState({ key: filterKey, size: PAGE_SIZE });
  const pageSize = page.key === filterKey ? page.size : PAGE_SIZE;
  const isPaged = !!searchedHex || (framework === "all" && !showFavorites);

  const groups = useMemo((): ColorGroup[] => {
    if (matches.length === 0) return [];
    if (searchedHex) {
      return [{ name: `Closest to ${searchedHex}`, isFamily: false, colors: matches.slice(0, pageSize) }];
    }
    if (showFavorites) return [{ name: "Favorites", isFamily: false, colors: matches }];
    if (framework === "all") {
      const name = searchTerm.trim() || shade !== "all" ? "Results" : "Random Colors";
      return [{ name, isFamily: false, colors: matches.slice(0, pageSize) }];
    }
    const byFamily = new Map<string, ColorData[]>();
    for (const color of matches) {
      const family = getColorFamily(color.name);
      byFamily.set(family, [...(byFamily.get(family) ?? []), color]);
    }
    return [...byFamily]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([name, list]) => ({ name, isFamily: true, colors: list }));
  }, [framework, matches, pageSize, searchTerm, searchedHex, shade, showFavorites]);

  return {
    searchTerm,
    framework,
    shade,
    theme,
    format,
    view,
    showFavorites,
    families,
    searchedHex,
    groups,
    hasMore: isPaged && matches.length > pageSize,
    pageSize,
    loadMore: () => setPage({ key: filterKey, size: pageSize + PAGE_SIZE }),
    // Typing replaces the history entry, so "back" does not replay every keystroke
    setSearchTerm: (value: string) => update({ q: value }, true),
    setFramework: (value: string) => update({ framework: unless("all", value), shade: "", theme: "" }),
    setShade: (value: string) => update({ shade: unless("all", value) }),
    setTheme: (value: string) => update({ theme: unless("light", value) }),
    setFormat: (value: string) => update({ format: unless("hex", value) }, true),
    setView: (value: View) => update({ view: unless("cards", value) }, true),
    setShowFavorites: (value: boolean) => update({ favorites: value ? "1" : "" }),
  };
};
