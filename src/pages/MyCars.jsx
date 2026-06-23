import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Fuel,
  Calendar,
  Gauge,
  Trash2,
  Plus,
  Clock,
  CheckCircle,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import NgrokImage from "../components/NgrokImage"; // 🆕 Import du composant NgrokImage

export default function MyCars() {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [toggling, setToggling] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  // ── Charger mes annonces ───────────────────────────────
  useEffect(() => {
    axios
      .get("https://tricky-suspense-refurnish.ngrok-free.dev/my-cars", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setCars(res.data))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, [token]);

  // ── Supprimer une annonce ──────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm("Voulez-vous vraiment supprimer cette annonce ?"))
      return;
    setDeleting(id);
    try {
      await axios.delete(`https://tricky-suspense-refurnish.ngrok-free.dev/cars/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCars(cars.filter((c) => c.id !== id));
    } catch (err) {
      alert("Erreur lors de la suppression.");
    } finally {
      setDeleting(null);
    }
  };

  // ✅ Basculer le statut (vendue ↔ disponible)
  const handleToggleStatut = async (car) => {
    const newStatut = car.statut === "vendue" ? "disponible" : "vendue";
    setToggling(car.id);
    try {
      await axios.put(
        `https://tricky-suspense-refurnish.ngrok-free.dev/cars/${car.id}/statut`,
        { statut: newStatut },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setCars(
        cars.map((c) => (c.id === car.id ? { ...c, statut: newStatut } : c))
      );
    } catch (err) {
      alert("Erreur lors de la mise à jour du statut.");
    } finally {
      setToggling(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-10">
      {/* ── Header avec bouton Nouvelle annonce ── */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <p className="text-primary text-xs uppercase tracking-widest mb-1">
            Mon compte
          </p>
          <h1 className="text-3xl font-black">
            Mes <span className="text-primary">annonces</span>
          </h1>
          <p className="text-muted text-sm mt-1">
            Bonjour {user?.prenom} — {cars.length} annonce(s) publiée(s)
          </p>
        </div>

        {/* ✅ Bouton Nouvelle annonce */}
        <Link
          to="/sell"
          className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition shadow-md hover:shadow-lg"
        >
          <Plus size={16} />
          Nouvelle annonce
        </Link>
      </div>

      {/* ── Skeleton loading ── */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-2xl h-80 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* ── Aucune annonce ── */}
      {!loading && cars.length === 0 && (
        <div className="text-center py-32 bg-card border border-border rounded-2xl">
          <div className="text-6xl mb-4">🚗</div>
          <p className="text-xl font-bold mb-2">Aucune annonce publiée</p>
          <p className="text-muted text-sm mb-8">
            Publiez votre première annonce et vendez votre voiture rapidement.
          </p>
          <Link
            to="/sell"
            className="inline-flex items-center gap-2 px-5 py-3 bg-primary hover:bg-red-700 text-white rounded-xl text-sm font-semibold transition"
          >
            <Plus size={16} /> Publier une annonce
          </Link>
        </div>
      )}

      {/* ── Liste des annonces ── */}
      {!loading && cars.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <div
              key={car.id}
              className="bg-card border border-border rounded-2xl overflow-hidden hover:border-primary/50 transition-all duration-300 group"
            >
              {/* Image */}
              <div className="relative overflow-hidden h-48">
                {/* 🆕 Utilisation de NgrokImage ici */}
                <NgrokImage
                  src={car.image}
                  alt={`${car.make} ${car.model}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                <span className="absolute top-3 left-3 px-3 py-1 bg-primary text-white text-xs font-semibold rounded-full">
                  Mon annonce
                </span>

                {/* Badge de statut (vendue / disponible) */}
                {car.statut === "vendue" ? (
                  <span className="absolute top-3 left-32 px-3 py-1 bg-red-600 text-white text-xs font-semibold rounded-full flex items-center gap-1">
                    <CheckCircle size={12} /> Vendue
                  </span>
                ) : (
                  <span className="absolute top-3 left-32 px-3 py-1 bg-green-600 text-white text-xs font-semibold rounded-full flex items-center gap-1">
                    <Clock size={12} /> Disponible
                  </span>
                )}

                {/* Bouton supprimer */}
                <button
                  onClick={() => handleDelete(car.id)}
                  disabled={deleting === car.id}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-red-600 transition"
                >
                  {deleting === car.id ? (
                    <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-3 h-3 block" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                </button>
              </div>

              {/* Contenu */}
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
                    <Calendar size={12} /> {car.year}
                  </div>
                  <div className="flex items-center gap-1">
                    <Fuel size={12} /> {car.fuel}
                  </div>
                  <div className="flex items-center gap-1">
                    <Gauge size={12} /> {(car.mileage || 0).toLocaleString()} km
                  </div>
                </div>

                {/* Date de publication */}
                <div className="flex items-center gap-1 text-muted text-xs mb-3 border-t border-border/50 pt-3">
                  <Clock size={11} />
                  Publié le{" "}
                  {new Date(car.created_at).toLocaleDateString("fr-TN", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>

                {/* Bouton pour basculer le statut */}
                <button
                  onClick={() => handleToggleStatut(car)}
                  disabled={toggling === car.id}
                  className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-sm font-semibold transition mb-3 ${
                    car.statut === "vendue"
                      ? "bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20"
                      : "bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20"
                  }`}
                >
                  {toggling === car.id ? (
                    <span className="animate-spin border-2 border-current/30 border-t-current rounded-full w-4 h-4" />
                  ) : car.statut === "vendue" ? (
                    <>
                      <ToggleRight size={16} /> Marquer comme disponible
                    </>
                  ) : (
                    <>
                      <ToggleLeft size={16} /> Marquer comme vendue
                    </>
                  )}
                </button>

                {/* Boutons actions */}
                <div className="flex gap-2">
                  <Link
                    to={`/car/${car.id}`}
                    className="flex-1 text-center py-2 bg-darker border border-border text-sm rounded-xl hover:bg-primary hover:border-primary hover:text-white transition font-medium"
                  >
                    Voir l'annonce
                  </Link>
                  <button
                    onClick={() => handleDelete(car.id)}
                    disabled={deleting === car.id}
                    className="px-3 py-2 border border-border rounded-xl text-muted hover:border-red-500 hover:text-red-400 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}