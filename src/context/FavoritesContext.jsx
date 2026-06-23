import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const FavoritesContext = createContext();

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState([]);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) return;
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/favorites/ids", {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(res => setFavoriteIds(res.data.ids))
    .catch(() => {});
  }, [token]);

  const toggle = async (carId, e) => {
    if (e) { e.preventDefault(); e.stopPropagation(); }
    if (!token) return;

    const isFav = favoriteIds.includes(carId);
    // Optimistic update
    if (isFav) {
      setFavoriteIds(prev => prev.filter(id => id !== carId));
    } else {
      setFavoriteIds(prev => [...prev, carId]);
    }

    try {
      if (isFav) {
        await axios.delete(`https://tricky-suspense-refurnish.ngrok-free.dev/favorites/${carId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`https://tricky-suspense-refurnish.ngrok-free.dev/favorites/${carId}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
    } catch {
      // Rollback si erreur
      if (isFav) {
        setFavoriteIds(prev => [...prev, carId]);
      } else {
        setFavoriteIds(prev => prev.filter(id => id !== carId));
      }
    }
  };

  const isFavorite = (carId) => favoriteIds.includes(carId);
  const count = favoriteIds.length;

  return (
    <FavoritesContext.Provider value={{ favoriteIds, toggle, isFavorite, count }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export const useFavorites = () => useContext(FavoritesContext);