import { useState, useEffect } from "react";
import { Link, NavLink } from "react-router-dom";
import {
  Menu,
  X,
  Car,
  LogOut,
  History,
  MessageCircle,
  User,
  ChevronDown,
  Heart,
  SlidersHorizontal,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../../context/AuthContext";
import { useFavorites } from "../../context/FavoritesContext";
import NotificationPanel from "../NotificationPanel";
import NgrokImage from "../NgrokImage"; 

// ─────────────────────────────────────────────────────────────
// Composants réutilisables
// ─────────────────────────────────────────────────────────────
const MenuItem = ({ to, icon, label, badge, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center justify-between px-3 py-2.5 rounded-xl text-muted hover:text-white hover:bg-white/5 transition-all duration-150"
  >
    <span className="flex items-center gap-3 text-sm font-medium">
      {icon}
      {label}
    </span>
    {badge && (
      <span className="px-2 py-0.5 bg-primary text-white text-xs font-bold rounded-full">
        {badge}
      </span>
    )}
  </Link>
);

const MobileMenuItem = ({ to, icon, label, badge, onClick }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center justify-between text-muted hover:text-white text-sm font-semibold"
  >
    <span className="flex items-center gap-2">
      {icon}
      {label}
    </span>
    {badge > 0 && (
      <span className="w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
        {badge}
      </span>
    )}
  </Link>
);

// ─────────────────────────────────────────────────────────────
// Composant Navbar principal
// ─────────────────────────────────────────────────────────────
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const { user, logout } = useAuth();
  const { count: favoritesCount } = useFavorites();
  const token = localStorage.getItem("token");

  // Messages non lus
  useEffect(() => {
    if (!user) return;
    const fetchUnreadMessages = () => {
      axios
        .get("https://tricky-suspense-refurnish.ngrok-free.dev/unread-count", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => setUnreadMessages(res.data.unread))
        .catch(() => {});
    };
    fetchUnreadMessages();
    const interval = setInterval(fetchUnreadMessages, 10000);
    return () => clearInterval(interval);
  }, [user, token]);

  const links = [
    { to: "/", label: "Accueil" },
    { to: "/listings", label: "Voitures" },
    { to: "/prediction", label: "Estimer le Prix" },
    { to: "/dashboard", label: "Tableau de bord" },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-dark/90 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2 text-white font-bold text-xl"
        >
          <Car className="text-primary" size={28} />
          <span>
            AutoMarket<span className="text-primary">.</span>
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-12">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-base font-semibold transition ${
                  isActive ? "text-primary" : "text-muted hover:text-white"
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        {/* ── Desktop actions ── */}
        <div className="hidden md:flex items-center gap-3">
          {user && <NotificationPanel />}

          {user && (
            <div className="relative">
              <button
                onClick={() => setOpenProfile(!openProfile)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border/60 bg-dark/40 hover:bg-primary/10 transition-all duration-200"
              >
                <div className="w-8 h-8 rounded-full overflow-hidden border border-primary/40 shadow-sm">
                  {user.avatar_url ? (
                    /* 🆕 Ajout de la clé unique 'key' pour forcer le re-chargement au démarrage */
                    <NgrokImage
                      key={user.avatar_url}
                      src={user.avatar_url}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/80 to-red-600 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {user.prenom?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <span className="text-white text-sm font-medium hidden sm:inline">
                  {user.prenom}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-muted transition-transform duration-200 ${
                    openProfile ? "rotate-180" : ""
                  }`}
                />
              </button>

              {openProfile && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setOpenProfile(false)}
                  />
                  <div className="absolute right-0 mt-3 w-72 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden animate-fadeIn">
                    {/* En-tête */}
                    <div className="relative px-5 pt-6 pb-4 bg-gradient-to-r from-primary/5 to-transparent border-b border-border/50">
                      <div className="flex items-center gap-3">
                        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-primary/50 shadow-md">
                          {user.avatar_url ? (
                            /* 🆕 Clé ajoutée ici aussi par précaution */
                            <NgrokImage
                              key={user.avatar_url}
                              src={user.avatar_url}
                              alt="avatar"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-gradient-to-br from-primary to-red-600 flex items-center justify-center">
                              <span className="text-white font-bold text-2xl">
                                {user.prenom?.charAt(0).toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="text-white font-bold text-lg">
                            {user.prenom} {user.nom}
                          </p>
                          <p className="text-muted text-xs">{user.email}</p>
                        </div>
                      </div>
                    </div>

                    {/* Liste des actions */}
                    <div className="py-2 px-2">
                      <MenuItem
                        to="/profile"
                        icon={<User size={16} />}
                        label="Mon profil"
                        onClick={() => setOpenProfile(false)}
                      />
                      <MenuItem
                        to="/preferences"
                        icon={<SlidersHorizontal size={15} />}
                        label="Mes préférences"
                        onClick={() => setOpenProfile(false)}
                      />
                      <MenuItem
                        to="/my-cars"
                        icon={<History size={16} />}
                        label="Mes annonces"
                        onClick={() => setOpenProfile(false)}
                      />
                      <MenuItem
                        to="/sell"
                        icon={<Car size={16} />}
                        label="Vendre ma voiture"
                        onClick={() => setOpenProfile(false)}
                      />
                      <MenuItem
                        to="/favorites"
                        icon={<Heart size={16} className="text-primary fill-primary" />}
                        label="Mes favoris"
                        badge={favoritesCount > 0 ? favoritesCount : null}
                        onClick={() => setOpenProfile(false)}
                      />
                      <MenuItem
                        to="/messages"
                        icon={<MessageCircle size={16} />}
                        label="Messages"
                        badge={unreadMessages > 0 ? unreadMessages : null}
                        onClick={() => setOpenProfile(false)}
                      />
                    </div>

                    {/* Déconnexion */}
                    <div className="border-t border-border/50 px-2 py-2">
                      <button
                        onClick={() => {
                          logout();
                          setOpenProfile(false);
                        }}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all text-sm font-medium"
                      >
                        <LogOut size={16} />
                        Déconnexion
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {!user && (
            <Link
              to="/login"
              className="px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-red-700 transition"
            >
              Se connecter
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-white">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-darker border-t border-border px-6 py-6 flex flex-col gap-8">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className="text-base font-semibold text-muted hover:text-white"
            >
              {l.label}
            </NavLink>
          ))}
          {user && (
            <>
              <div className="flex items-center gap-3 py-3 border-b border-border/50">
                <div className="w-10 h-10 rounded-full overflow-hidden border border-primary/30">
                  {user.avatar_url ? (
                    /* 🆕 Clé ajoutée ici aussi */
                    <NgrokImage
                      key={user.avatar_url}
                      src={user.avatar_url}
                      alt="avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary to-red-600 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">
                        {user.prenom?.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-white font-bold">
                    {user.prenom} {user.nom}
                  </p>
                  <p className="text-muted text-xs">{user.email}</p>
                </div>
              </div>

              <MobileMenuItem
                to="/profile"
                icon={<User size={14} />}
                label="Mon profil"
                onClick={() => setOpen(false)}
              />
              <MobileMenuItem
                to="/preferences"
                icon={<SlidersHorizontal size={14} />}
                label="Mes préférences"
                onClick={() => setOpen(false)}
              />
              <MobileMenuItem
                to="/my-cars"
                icon={<History size={14} />}
                label="Mes annonces"
                onClick={() => setOpen(false)}
              />
              <MobileMenuItem
                to="/sell"
                icon={<Car size={14} />}
                label="Vendre ma voiture"
                onClick={() => setOpen(false)}
              />
              <MobileMenuItem
                to="/favorites"
                icon={<Heart size={14} className="text-primary fill-primary" />}
                label="Mes favoris"
                badge={favoritesCount}
                onClick={() => setOpen(false)}
              />
              <MobileMenuItem
                to="/messages"
                icon={<MessageCircle size={14} />}
                label="Messages"
                badge={unreadMessages}
                onClick={() => setOpen(false)}
              />

              <button
                onClick={() => {
                  logout();
                  setOpen(false);
                }}
                className="flex items-center gap-2 px-4 py-2 border border-red-400/30 text-sm rounded-lg text-red-400 hover:bg-red-500/10 transition"
              >
                <LogOut size={14} /> Déconnexion
              </button>
            </>
          )}
          {!user && (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="px-4 py-2 bg-primary text-white text-sm rounded-lg text-center"
            >
              Se connecter
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}