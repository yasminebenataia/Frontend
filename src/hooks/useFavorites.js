import { useState, useEffect } from "react";
import axios from "axios";

export default function useFavorites() {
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
    try {
      if (isFav) {
        await axios.delete(`https://tricky-suspense-refurnish.ngrok-free.dev/favorites/${carId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFavoriteIds(prev => prev.filter(id => id !== carId));
      } else {
        await axios.post(`https://tricky-suspense-refurnish.ngrok-free.dev/favorites/${carId}`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setFavoriteIds(prev => [...prev, carId]);
      }
    } catch {}
  };

  const isFavorite = (carId) => favoriteIds.includes(carId);

  return { favoriteIds, toggle, isFavorite };
}