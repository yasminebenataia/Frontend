import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Heart, MapPin, Fuel, Gauge, Trash2 } from "lucide-react";
import axios from "axios";

export default function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading]     = useState(true);

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) { setLoading(false); return; }
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/favorites", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setFavorites(res.data))
      .catch(() => setFavorites([]))
      .finally(() => setLoading(false));
  }, []);

  const removeFavorite = async (carId, e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await axios.delete(`https://tricky-suspense-refurnish.ngrok-free.dev/favorites/${carId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFavorites(prev => prev.filter(c => c.id !== carId));
    } catch {}
  };

  if (!token) return (
    <div className="max-w-7xl mx-auto px-6 py-20 text-center">
      <p className="text-5xl mb-4">🔒</p>
      <p className="text-muted text-lg mb-4">Connectez-vous pour voir vos favoris.</p>
      <Link to="/login" className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-red-700 transition">
        Se connecter
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <Heart size={28} className="text-primary fill-primary" />
        <div>
          <h1 className="text-3xl font-black">Mes favoris</h1>
          <p className="text-muted text-sm mt-1">
            {loading ? "Chargement..." : `${favorites.length} voiture(s) sauvegardée(s)`}
          </p>
        </div>
      </div>

      {/* Skeleton */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="bg-card border border-border rounded-2xl h-80 animate-pulse" />
          ))}
        </div>
      )}

      {/* Vide */}
      {!loading && favorites.length === 0 && (
        <div className="text-center py-32">
          <p className="text-6xl mb-4">💔</p>
          <p className="text-muted text-lg mb-2">Aucun favori pour l'instant.</p>
          <p className="text-muted text-sm mb-6">
            Cliquez sur le ❤️ d'une annonce pour la sauvegarder ici.
          </p>
          <Link
            to="/listings"
            className="px-6 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-medium transition"
          >
            Parcourir les annonces
          </Link>
        </div>
      )}

      {/* Grille */}
      {!loading && favorites.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {favorites.map(car => {
            const imageUrl = car.images?.length > 0
              ? car.images[0]
              : car.image || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800";

            return (
              <Link
                key={car.id}
                to={`/car/${car.id}`}
                className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300 group block relative"
              >
                {/* Bouton supprimer favori */}
                <button
                  onClick={(e) => removeFavorite(car.id, e)}
                  className="absolute top-3 right-3 z-10 bg-black/60 hover:bg-primary p-2 rounded-full transition"
                  title="Retirer des favoris"
                >
                  <Trash2 size={14} className="text-white" />
                </button>

                {/* Image */}
                <div className="relative overflow-hidden h-48">
                  <img
                    src={imageUrl}
                    alt={`${car.make} ${car.model}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  {/* Badge vendue */}
                  {car.statut === "vendue" && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-t-2xl">
                      <span className="bg-primary text-white text-xs font-black px-4 py-2 rounded-full">
                        VENDUE
                      </span>
                    </div>
                  )}
                  {/* Badge favori */}
                  <div className="absolute top-3 left-3 bg-black/60 p-1.5 rounded-full">
                    <Heart size={14} className="text-primary fill-primary" />
                  </div>
                </div>

                {/* Infos */}
                <div className="p-5">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className="font-bold text-lg">{car.make} {car.model}</h3>
                    <span className="text-primary font-bold">
                      {car.price > 0 ? `${car.price.toLocaleString("fr-TN")} TND` : "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-muted text-xs mb-3">
                    <MapPin size={12} /> {car.location}
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs text-muted">
                    <div className="flex items-center gap-1">
                      <span>{car.year}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Fuel size={12} /> {car.fuel}
                    </div>
                    <div className="flex items-center gap-1">
                      <Gauge size={12} /> {(car.mileage || 0).toLocaleString()} km
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}