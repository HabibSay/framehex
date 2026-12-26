import ColorGrid from "@/components/ColorBank/ColorGrid";
import FavoritesBar from "@/components/ColorBank/FavoritesBar";
import Filters from "@/components/ColorBank/Filters";
import Header from "@/components/ColorBank/Header";
import { useColorFiltering } from "@/hooks/useColorFiltering";
import { useFavorites } from "@/hooks/useFavorites";

const Index = () => {
  const { favorites, favoriteIds, toggleFavorite, clearFavorites } = useFavorites();
  const filters = useColorFiltering(favorites);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="container py-8 px-4 sm:px-6 lg:px-8">
        <Header familyCount={filters.families.length} framework={filters.framework} />
        <Filters filters={filters} favoriteCount={favorites.length} />
        {filters.showFavorites && <FavoritesBar favorites={favorites} onClear={clearFavorites} />}
        <ColorGrid filters={filters} favoriteIds={favoriteIds} onToggleFavorite={toggleFavorite} />
      </div>
    </div>
  );
};

export default Index;
