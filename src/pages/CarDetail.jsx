import { useParams, Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  MapPin,
  Fuel,
  Settings,
  Calendar,
  Gauge,
  Phone,
  MessageCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  X,
  CheckCircle,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import CarViewer3D from "../components/CarViewer3D";
import Car3DGenerator from "../components/Car3DGenerator";
import FavoriteButton from "../components/ui/FavoriteButton";

const API_BASE = "https://tricky-suspense-refurnish.ngrok-free.dev";

export default function CarDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [showContact, setShowContact] = useState(false);

  // ── Galerie ──
  const [activePhoto, setActivePhoto] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // ── Modèle 3D ──
  const [carModelUrl, setCarModelUrl] = useState(null);
// 🆕 Vérifier si un modèle 3D existe déjà sur le serveur
useEffect(() => {
  if (!car?.id) return;

  const modelUrl = `${API_BASE}/3d_models/${car.id}.glb`;

  // Faire un HEAD request pour vérifier l'existence sans télécharger
  fetch(modelUrl, { method: "HEAD" })
    .then((res) => {
      if (res.ok) {
        console.log("✅ Modèle 3D trouvé sur le serveur:", modelUrl);
        setCarModelUrl(modelUrl);
      }
    })
    .catch(() => {
      // Pas de modèle, rien à faire
    });
}, [car?.id]);
  // ── Chargement de la voiture ──
  useEffect(() => {
    axios
      .get(`${API_BASE}/cars/${id}`)
      .then((res) => {
        setCar(res.data);
        axios.post(`${API_BASE}/cars/${id}/view`).catch(() => {});
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="max-w-6xl mx-auto px-6 py-20 text-center">
        <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-10 h-10 mx-auto" />
        <p className="text-muted mt-4">Chargement de l'annonce...</p>
      </div>
    );

  if (error || !car)
    return (
      <div className="text-center py-40">
        <p className="text-muted text-lg mb-4">Annonce introuvable.</p>
        <Link to="/" className="text-primary inline-block hover:underline">
          ← Retour à l'accueil
        </Link>
      </div>
    );

  // Construire la liste des photos
  const photos =
    car.images?.length > 0
      ? car.images
      : car.image
        ? [car.image]
        : [
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800",
          ];

  const prevPhoto = () =>
    setActivePhoto((p) => (p - 1 + photos.length) % photos.length);
  const nextPhoto = () =>
    setActivePhoto((p) => (p + 1) % photos.length);

  // Keyboard navigation pour lightbox
  const handleKey = (e) => {
    if (!lightboxOpen) return;
    if (e.key === "ArrowLeft") prevPhoto();
    if (e.key === "ArrowRight") nextPhoto();
    if (e.key === "Escape") setLightboxOpen(false);
  };

  return (
    <div
      className="max-w-6xl mx-auto px-6 py-10"
      onKeyDown={handleKey}
      tabIndex={-1}
    >
      {/* ── Lightbox ── */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          <button
            onClick={() => setLightboxOpen(false)}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 rounded-xl text-white transition"
          >
            <X size={22} />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              prevPhoto();
            }}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition"
          >
            <ChevronLeft size={24} />
          </button>

          <img
            src={photos[activePhoto]}
            alt={`Photo ${activePhoto + 1}`}
            className="max-h-[85vh] max-w-[90vw] object-contain rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          />

          <button
            onClick={(e) => {
              e.stopPropagation();
              nextPhoto();
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 rounded-xl text-white transition"
          >
            <ChevronRight size={24} />
          </button>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
            {photos.map((_, i) => (
              <button
                key={i}
                onClick={(e) => {
                  e.stopPropagation();
                  setActivePhoto(i);
                }}
                className={`w-2 h-2 rounded-full transition ${
                  i === activePhoto ? "bg-white" : "bg-white/30"
                }`}
              />
            ))}
          </div>

          <span className="absolute bottom-4 right-6 text-white/50 text-sm">
            {activePhoto + 1} / {photos.length}
          </span>
        </div>
      )}

      {/* ── Retour ── */}
      <Link
        to="/"
        className="flex items-center gap-2 text-muted hover:text-white text-sm mb-8 transition"
      >
        <ArrowLeft size={16} /> Retour aux annonces
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* ── Colonne de gauche : photos + 3D ── */}
        <div>
          {/* ── Galerie photos ── */}
          <div
            className="relative rounded-2xl overflow-hidden bg-card border border-border cursor-zoom-in"
            style={{ height: "320px" }}
            onClick={() => setLightboxOpen(true)}
          >
            <img
              src={photos[activePhoto]}
              alt={`${car.make} ${car.model}`}
              className="w-full h-full object-cover"
            />

            {/* Overlay hover */}
            <div className="absolute inset-0 bg-black/0 hover:bg-black/10 transition" />

            {/* Badge nombre de photos */}
            {photos.length > 1 && (
              <span className="absolute top-3 right-3 bg-black/60 text-white text-xs px-2.5 py-1 rounded-lg">
                📷 {photos.length} photos
              </span>
            )}

            {/* Numéro photo */}
            <span className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">
              {activePhoto + 1} / {photos.length}
            </span>

            {/* Flèches */}
            {photos.length > 1 && (
              <>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    prevPhoto();
                  }}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl transition"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    nextPhoto();
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl transition"
                >
                  <ChevronRight size={18} />
                </button>
              </>
            )}

            <span className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-white/70 text-xs px-3 py-1 rounded-full">
              Cliquer pour agrandir
            </span>
          </div>

          {/* ── Miniatures ── */}
          {photos.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
              {photos.map((src, idx) => (
                <div
                  key={idx}
                  onClick={() => setActivePhoto(idx)}
                  className={`relative flex-shrink-0 w-20 h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition ${
                    idx === activePhoto
                      ? "border-primary"
                      : "border-transparent hover:border-border"
                  }`}
                >
                  <img
                    src={src}
                    alt={`miniature ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {idx === activePhoto && (
                    <div className="absolute inset-0 bg-primary/10" />
                  )}
                </div>
              ))}
            </div>
          )}

          {/* ── Section Vue 3D ── */}
          <div className="mt-6">
            <p className="text-xs text-muted uppercase tracking-wider mb-2">
              Vue 3D
            </p>

            {carModelUrl ? (
              // ✅ Modèle généré → afficher le viewer interactif
              <CarViewer3D modelUrl={carModelUrl} />
            ) : (
              // ✅ Pas encore de modèle → afficher le générateur
              <Car3DGenerator
                carId={car.id}
                onModelReady={(url) => setCarModelUrl(url)}
              />
            )}
          </div>
        </div>

        {/* ── Colonne de droite : infos ── */}
        <div>
          {car.badge && (
            <span className="inline-block px-3 py-1 bg-primary text-white text-xs rounded-full mb-3">
              {car.badge}
            </span>
          )}

          {/* Badge vendue */}
          {car.statut === "vendue" && (
            <div className="mb-4 flex items-center gap-3 p-4 bg-primary/10 border border-primary/30 rounded-xl">
              <CheckCircle size={20} className="text-primary flex-shrink-0" />
              <div>
                <p className="text-white font-bold text-sm">
                  Cette voiture est déjà vendue
                </p>
                <p className="text-muted text-xs mt-0.5">
                  Le vendeur a marqué cette annonce comme vendue.
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mb-1">
            <h1 className="text-4xl font-black">
              {car.make} {car.model}
            </h1>
            <FavoriteButton carId={car.id} />
          </div>

          <p className="text-muted flex items-center gap-1 mb-4">
            <MapPin size={14} /> {car.location}
          </p>

          <div className="text-4xl font-black text-primary mb-6">
            {car.price > 0
              ? `${car.price.toLocaleString("fr-TN")} TND`
              : "Prix non renseigné"}
          </div>

          {/* Détails principaux */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[
              { icon: Calendar, label: "Année", value: car.year },
              {
                icon: Gauge,
                label: "Kilométrage",
                value: `${car.mileage?.toLocaleString()} km`,
              },
              { icon: Fuel, label: "Carburant", value: car.fuel },
              { icon: Settings, label: "Boîte", value: car.transmission },
            ].map(({ icon: Icon, label, value }) => (
              <div
                key={label}
                className="bg-card border border-border rounded-xl p-4"
              >
                <div className="flex items-center gap-2 text-muted text-xs mb-1">
                  <Icon size={14} /> {label}
                </div>
                <div className="font-semibold">{value || "—"}</div>
              </div>
            ))}
          </div>

          {/* Détails supplémentaires */}
          {(car.couleur_exterieure ||
            car.couleur_interieure ||
            car.sellerie ||
            car.nombre_places ||
            car.nombre_portes ||
            car.cylindree) && (
            <div className="bg-card border border-border rounded-xl p-5 mb-5">
              <p className="text-xs text-muted uppercase tracking-wider mb-3">
                Détails supplémentaires
              </p>
              <div className="space-y-2">
                {[
                  ["Couleur extérieure", car.couleur_exterieure],
                  ["Couleur intérieure", car.couleur_interieure],
                  ["Sellerie", car.sellerie],
                  ["Nombre de places", car.nombre_places],
                  ["Nombre de portes", car.nombre_portes],
                  ["Cylindrée", car.cylindree ? `${car.cylindree} cc` : null],
                  ["Carrosserie", car.carrosserie],
                ]
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between text-sm border-b border-border/40 pb-2"
                    >
                      <span className="text-muted">{k}</span>
                      <span className="font-medium">{v}</span>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Description */}
          {car.description && (
            <div className="bg-card border border-border rounded-xl p-5 mb-5">
              <p className="text-xs text-muted uppercase tracking-wider mb-2">
                Description
              </p>
              <p className="text-sm text-white/80 leading-relaxed">
                {car.description}
              </p>
            </div>
          )}

          {/* Boutons contact */}
          {car.statut !== "vendue" ? (
            <div className="flex gap-3">
              <button
                onClick={() => setShowContact(!showContact)}
                className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-medium transition"
              >
                <Phone size={16} />
                {showContact ? "Masquer le contact" : "Contacter le vendeur"}
              </button>

              {car.user_id && user?.id && car.user_id !== user.id && (
                <button
                  onClick={() => navigate(`/chat/${car.user_id}/${car.id}`)}
                  className="flex items-center justify-center gap-2 px-5 py-3 border border-border rounded-xl hover:border-primary text-muted hover:text-white transition"
                  title="Envoyer un message"
                >
                  <MessageCircle size={16} />
                </button>
              )}
            </div>
          ) : (
            <div className="py-3 bg-darker border border-border rounded-xl text-center">
              <p className="text-muted text-sm">
                🚗 Cette voiture n'est plus disponible
              </p>
            </div>
          )}

          {/* Card contact vendeur */}
          {showContact && car.statut !== "vendue" && (
            <div className="mt-4 bg-card border border-primary/30 rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                  <span className="text-primary font-black text-lg">
                    {car.vendeur_nom?.charAt(0) || "V"}
                  </span>
                </div>
                <div>
                  <p className="font-bold text-white">
                    {car.vendeur_nom || "Vendeur"}
                  </p>
                  <p className="text-muted text-xs">Vendeur particulier</p>
                </div>
                <span className="ml-auto px-2 py-1 bg-green-500/10 border border-green-500/30 text-green-400 text-xs rounded-full">
                  ● Actif
                </span>
              </div>

              <div className="border-t border-border/50 mb-4" />

              {car.vendeur_telephone || car.vendeur_email ? (
                <div className="space-y-3">
                  <p className="text-muted text-xs uppercase tracking-wider">
                    Contact
                  </p>

                  {car.vendeur_email && (
                    <a
                      href={`mailto:${car.vendeur_email}`}
                      className="flex items-center justify-between w-full px-4 py-3 bg-blue-500/10 border border-blue-500/30 rounded-xl hover:bg-blue-500/20 transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="text-blue-400"
                          >
                            <rect width="20" height="16" x="2" y="4" rx="2" />
                            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">
                            {car.vendeur_email}
                          </p>
                          <p className="text-muted text-xs">Envoyer un email</p>
                        </div>
                      </div>
                      <span className="text-blue-400 text-xs font-medium group-hover:translate-x-1 transition-transform">
                        →
                      </span>
                    </a>
                  )}

                  {car.vendeur_telephone && (
                    <a
                      href={`tel:${car.vendeur_telephone}`}
                      className="flex items-center justify-between w-full px-4 py-3 bg-green-500/10 border border-green-500/30 rounded-xl hover:bg-green-500/20 transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center">
                          <Phone size={14} className="text-green-400" />
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">
                            {car.vendeur_telephone}
                          </p>
                          <p className="text-muted text-xs">
                            Appeler maintenant
                          </p>
                        </div>
                      </div>
                      <span className="text-green-400 text-xs font-medium group-hover:translate-x-1 transition-transform">
                        →
                      </span>
                    </a>
                  )}

                  {car.vendeur_telephone && (
                    <a
                      href={`https://wa.me/${car.vendeur_telephone
                        .replace(/\s/g, "")
                        .replace("+", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between w-full px-4 py-3 bg-[#25D366]/10 border border-[#25D366]/30 rounded-xl hover:bg-[#25D366]/20 transition group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-[#25D366]/20 rounded-full flex items-center justify-center">
                          <MessageCircle size={14} className="text-[#25D366]" />
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">
                            WhatsApp
                          </p>
                          <p className="text-muted text-xs">
                            Envoyer un message
                          </p>
                        </div>
                      </div>
                      <span className="text-[#25D366] text-xs font-medium group-hover:translate-x-1 transition-transform">
                        →
                      </span>
                    </a>
                  )}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted text-sm">
                    Aucun contact disponible.
                  </p>
                </div>
              )}

              <p className="text-muted text-xs mt-4 text-center">
                ⚠️ Ne versez jamais d'argent avant de voir le véhicule
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}