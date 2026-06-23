import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { SlidersHorizontal, X, MapPin, Fuel, Gauge } from "lucide-react";
import axios from "axios";
import FavoriteButton from "../components/ui/FavoriteButton";
import NgrokImage from "../components/NgrokImage"; // 🆕 Import du composant NgrokImage

const ENERGIES     = ["Essence", "Diesel", "Hybride", "Électrique", "GPL"];
const CARROSSERIES = ["Berline", "SUV", "Citadine", "Break", "Coupé", "Cabriolet", "Monospace", "Pick-up"];

export default function Listings() {
  const [allCars, setAllCars]         = useState([]);
  const [loading, setLoading]         = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort]               = useState("newest");
  const [filters, setFilters]         = useState({
    fuel:        "",
    carrosserie: "",
    maxPrice:    99999999,
    maxMileage:  999999,
  });

  // ── Charger TOUTES les annonces depuis PostgreSQL ──────
  useEffect(() => {
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/cars?limit=1000")
      .then(res => {
        console.log("✅ Annonces reçues:", res.data);
        setAllCars(res.data);
      })
      .catch(err => {
        console.error("❌ Erreur chargement:", err);
        setAllCars([]);
      })
      .finally(() => setLoading(false));
  }, []);

  // ── Filtres + tri ──────────────────────────────────────
  const filtered = allCars
    .filter(c => !filters.fuel        || c.fuel === filters.fuel)
    .filter(c => !filters.carrosserie || c.carrosserie === filters.carrosserie)
    .filter(c => (c.price   || 0) <= filters.maxPrice)
    .filter(c => (c.mileage || 0) <= filters.maxMileage)
    .sort((a, b) =>
      sort === "price-asc"  ? (a.price  || 0) - (b.price  || 0) :
      sort === "price-desc" ? (b.price  || 0) - (a.price  || 0) :
      (b.year || 0) - (a.year || 0)
    );

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">

      {/* ── Header ── */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black">Toutes les voitures</h1>
          <p className="text-muted text-sm mt-1">
            {loading
              ? "Chargement..."
              : `${filtered.length} annonce(s) trouvée(s)`}
          </p>
        </div>
        <div className="flex gap-3">
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="bg-card border border-border text-white text-sm px-4 py-2 rounded-xl outline-none"
          >
            <option value="newest">Plus récents</option>
            <option value="price-asc">Prix croissant</option>
            <option value="price-desc">Prix décroissant</option>
          </select>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 bg-card border border-border px-4 py-2 rounded-xl text-sm hover:border-primary transition"
          >
            <SlidersHorizontal size={16} /> Filtres
          </button>
        </div>
      </div>

      <div className="flex gap-6">

        {/* ── Sidebar filtres ── */}
        {showFilters && (
          <div className="w-72 shrink-0 bg-card border border-border rounded-2xl p-6 h-fit sticky top-20">
            <div className="flex justify-between mb-4">
              <h3 className="font-bold">Filtres</h3>
              <button
                onClick={() => setShowFilters(false)}
                className="text-muted hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-5">
              <div>
                <label className="text-xs text-muted uppercase tracking-wider">
                  Carburant
                </label>
                <select
                  value={filters.fuel}
                  onChange={e => setFilters({ ...filters, fuel: e.target.value })}
                  className="w-full mt-2 bg-darker border border-border text-white text-sm px-3 py-2 rounded-xl outline-none"
                >
                  <option value="">Tous</option>
                  {ENERGIES.map(f => <option key={f}>{f}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-muted uppercase tracking-wider">
                  Carrosserie
                </label>
                <select
                  value={filters.carrosserie}
                  onChange={e => setFilters({ ...filters, carrosserie: e.target.value })}
                  className="w-full mt-2 bg-darker border border-border text-white text-sm px-3 py-2 rounded-xl outline-none"
                >
                  <option value="">Toutes</option>
                  {CARROSSERIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs text-muted uppercase tracking-wider">
                  Prix max: {filters.maxPrice === 99999999
                    ? "Illimité"
                    : `${filters.maxPrice.toLocaleString()} TND`}
                </label>
                <input
                  type="range"
                  min={0}
                  max={10000000}
                  step={10000}
                  value={filters.maxPrice === 99999999 ? 10000000 : filters.maxPrice}
                  onChange={e => setFilters({
                    ...filters,
                    maxPrice: +e.target.value === 10000000 ? 99999999 : +e.target.value
                  })}
                  className="w-full mt-2 accent-primary"
                />
              </div>

              <div>
                <label className="text-xs text-muted uppercase tracking-wider">
                  Kilométrage max: {filters.maxMileage === 999999
                    ? "Illimité"
                    : `${filters.maxMileage.toLocaleString()} km`}
                </label>
                <input
                  type="range"
                  min={0}
                  max={300000}
                  step={5000}
                  value={filters.maxMileage === 999999 ? 300000 : filters.maxMileage}
                  onChange={e => setFilters({
                    ...filters,
                    maxMileage: +e.target.value === 300000 ? 999999 : +e.target.value
                  })}
                  className="w-full mt-2 accent-primary"
                />
              </div>

              <button
                onClick={() => setFilters({
                  fuel: "", carrosserie: "", maxPrice: 99999999, maxMileage: 999999,
                })}
                className="w-full py-2 border border-border text-sm rounded-xl text-muted hover:text-white hover:border-primary transition"
              >
                Réinitialiser les filtres
              </button>
            </div>
          </div>
        )}

        {/* ── Grille voitures ── */}
        <div className="flex-1">

          {/* Skeleton loading */}
          {loading && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <div key={i}
                  className="bg-card border border-border rounded-2xl h-80 animate-pulse" />
              ))}
            </div>
          )}

          {/* Aucune annonce */}
          {!loading && filtered.length === 0 && (
            <div className="text-center py-32">
              <p className="text-5xl mb-4">🚗</p>
              <p className="text-muted text-lg mb-2">Aucune annonce trouvée.</p>
              <p className="text-muted text-sm mb-6">
                Modifiez vos filtres ou publiez une annonce.
              </p>
              <Link
                to="/sell"
                className="px-6 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-medium transition"
              >
                Publier une annonce
              </Link>
            </div>
          )}

          {/* Liste de toutes les annonces publiées */}
          {!loading && filtered.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map(car => {
                const imageUrl = car.images?.length > 0
                  ? car.images[0]
                  : car.image || "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800";

                return (
                  <Link
                    key={car.id}
                    to={`/car/${car.id}`}
                    className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300 group block"
                  >
                    {/* Image avec overlay conditionnel */}
                    <div className="relative overflow-hidden h-48">
                      {/* 🆕 Remplacement par NgrokImage */}
                      <NgrokImage
                        src={imageUrl}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      
                      {/* Bouton favori */}
                      <div className="absolute top-3 right-3 z-10">
                        <FavoriteButton carId={car.id} />
                      </div>

                      {/* Overlay VENDUE si statut === "vendue" */}
                      {car.statut === "vendue" && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-t-2xl">
                          <span className="bg-primary text-white text-xs font-black px-4 py-2 rounded-full">
                            VENDUE
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Infos */}
                    <div className="p-5">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-lg">
                          {car.make} {car.model}
                        </h3>
                        <span className="text-primary font-bold">
                          {car.price > 0
                            ? `${car.price.toLocaleString("fr-TN")} TND`
                            : "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-muted text-xs mb-3">
                        <MapPin size={12} /> {car.location}
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-xs text-muted mb-3">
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
      </div>
    </div>
  );
}