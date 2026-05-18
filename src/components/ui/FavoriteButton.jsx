import { Heart } from "lucide-react";
import { useFavorites } from "../../context/FavoritesContext";

export default function FavoriteButton({ carId, className = "" }) {
  const { isFavorite, toggle } = useFavorites();
  const fav = isFavorite(carId);

  return (
    <button
      onClick={(e) => toggle(carId, e)}
      className={`flex items-center justify-center w-9 h-9 rounded-full transition-all duration-200 ${
        fav
          ? "bg-primary text-white shadow-lg scale-110"
          : "bg-black/60 text-white hover:bg-primary hover:scale-110"
      } ${className}`}
      title={fav ? "Retirer des favoris" : "Ajouter aux favoris"}
    >
      <Heart size={15} className={fav ? "fill-white" : ""} />
    </button>
  );
}