import { useEffect, useRef } from "react";
import ColorCard from "@/components/ColorCard";
import ColorSwatch from "@/components/ColorSwatch";
import { Button } from "@/components/ui/button";
import { getColorId, type ColorData } from "@/data/colors";
import type { ColorGroup, useColorFiltering } from "@/hooks/useColorFiltering";
import { cn } from "@/lib/utils";

interface ColorGridProps {
  filters: ReturnType<typeof useColorFiltering>;
  favoriteIds: Set<string>;
  onToggleFavorite: (color: ColorData) => void;
}

/** Loads the next colors shortly before it scrolls into view, or when clicked */
const LoadMore = ({ pageSize, onLoadMore }: { pageSize: number; onLoadMore: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(onLoadMore);

  useEffect(() => {
    latest.current = onLoadMore;
  });

  // Observing again after each page keeps loading while the button is still in view
  useEffect(() => {
    if (!ref.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && latest.current(),
      { rootMargin: "400px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [pageSize]);

  return (
    <div ref={ref} className="flex justify-center mt-8 mb-12">
      <Button onClick={onLoadMore} variant="outline" className="px-6 py-2">
        Load More Colors
      </Button>
    </div>
  );
};

const ColorGrid = ({ filters, favoriteIds, onToggleFavorite }: ColorGridProps) => {
  const { groups, view, format, searchedHex, showFavorites } = filters;

  if (groups.length === 0) {
    return (
      <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
        {showFavorites && favoriteIds.size === 0
          ? "No favorites yet. Click the star on a color to add it here."
          : "No colors found matching your search."}
      </div>
    );
  }

  const renderColor = (color: ColorData, group: ColorGroup) => {
    const id = getColorId(color);
    const props = {
      color,
      format,
      isFavorite: favoriteIds.has(id),
      onToggleFavorite: () => onToggleFavorite(color),
    };
    return view === "compact" ? (
      <ColorSwatch key={id} {...props} isFamily={group.isFamily} />
    ) : (
      <ColorCard key={id} {...props} />
    );
  };

  return (
    <>
      {groups.map((group) => {
        const heading = (
          <h2
            className={cn(
              "flex items-center gap-3 font-semibold text-gray-800 dark:text-gray-100",
              view === "compact" && group.isFamily ? "text-base sm:w-32 sm:shrink-0" : "text-2xl mb-4"
            )}
          >
            {searchedHex && (
              <span
                className="h-6 w-6 rounded border border-gray-300 dark:border-gray-700"
                style={{ backgroundColor: searchedHex }}
              />
            )}
            {group.name}
          </h2>
        );

        if (view === "compact") {
          return (
            <section
              key={group.name}
              className={group.isFamily ? "mb-4 flex flex-col sm:flex-row sm:items-center gap-2" : "mb-12"}
            >
              {heading}
              <div
                className={cn(
                  "grid flex-1 overflow-hidden rounded-lg",
                  group.isFamily
                    ? "grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))]"
                    : "grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]"
                )}
              >
                {group.colors.map((color) => renderColor(color, group))}
              </div>
            </section>
          );
        }

        return (
          <section key={group.name} className="mb-12">
            {heading}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {group.colors.map((color) => renderColor(color, group))}
            </div>
          </section>
        );
      })}

      {filters.hasMore && <LoadMore pageSize={filters.pageSize} onLoadMore={filters.loadMore} />}
    </>
  );
};

export default ColorGrid;
