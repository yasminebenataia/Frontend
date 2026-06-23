import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Bell, X, Check, CheckCheck, Car, Trash2 } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import NgrokImage from "./NgrokImage"; // 🆕 Import du composant NgrokImage (même dossier)

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr).getTime()) / 1000;
  if (diff < 60) return "à l'instant";
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `il y a ${Math.floor(diff / 3600)} h`;
  return `il y a ${Math.floor(diff / 86400)} j`;
}

export default function NotificationPanel() {
  const token = localStorage.getItem("token");
  const [open, setOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const panelRef = useRef(null);

  // ── Fetch unread count (polling toutes les 10s) AVEC TOAST ──
  useEffect(() => {
    if (!token) return;
    let previousCount = 0;

    const fetchCount = () => {
      axios
        .get("https://tricky-suspense-refurnish.ngrok-free.dev/notifications/unread-count", {
          headers: { Authorization: `Bearer ${token}` },
        })
        .then((res) => {
          const newCount = res.data.unread;
          // ✅ Afficher un toast si nouvelle notification
          if (previousCount > 0 && newCount > previousCount) {
            toast.custom(
              (t) => (
                <div
                  className={`flex items-center gap-3 px-4 py-3 bg-card border border-primary/30 rounded-2xl shadow-xl ${
                    t.visible ? "animate-enter" : "animate-leave"
                  }`}
                >
                  <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center">
                    <Car size={14} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-semibold">
                      Nouvelle annonce !
                    </p>
                    <p className="text-muted text-xs">
                      Une nouvelle voiture vient d'être publiée
                    </p>
                  </div>
                </div>
              ),
              { duration: 4000 },
            );
          }
          previousCount = newCount;
          setUnread(newCount);
        })
        .catch(() => {});
    };

    fetchCount();
    const interval = setInterval(fetchCount, 10000);
    return () => clearInterval(interval);
  }, [token]);

  // ── Fetch notifications quand on ouvre ──
  const fetchNotifs = () => {
    if (!token) return;
    setLoading(true);
    axios
      .get("https://tricky-suspense-refurnish.ngrok-free.dev/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setNotifs(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  const handleOpen = () => {
    setOpen(true);
    fetchNotifs();
  };

  // ── Fermer en cliquant dehors ──
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // ── Marquer une comme lue ──
  const markRead = async (notif) => {
    if (notif.is_read) return;
    try {
      await axios.put(
        `https://tricky-suspense-refurnish.ngrok-free.dev/notifications/${notif.id}/read`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setNotifs((prev) =>
        prev.map((n) => (n.id === notif.id ? { ...n, is_read: true } : n)),
      );
      setUnread((p) => Math.max(0, p - 1));
    } catch {}
  };

  // ── Marquer toutes comme lues ──
  const markAllRead = async () => {
    try {
      await axios.put(
        "https://tricky-suspense-refurnish.ngrok-free.dev/notifications/read-all",
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setNotifs((prev) => prev.map((n) => ({ ...n, is_read: true })));
      setUnread(0);
    } catch {}
  };

  // ── Tout supprimer ──
  const deleteAll = async () => {
    if (!window.confirm("Supprimer toutes les notifications ?")) return;
    try {
      await axios.delete("https://tricky-suspense-refurnish.ngrok-free.dev/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifs([]);
      setUnread(0);
    } catch {}
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* ── Bouton cloche ── */}
      <button
        onClick={handleOpen}
        className="relative flex items-center justify-center w-10 h-10 border border-border rounded-xl hover:border-primary text-muted hover:text-white transition"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* ── Panel dropdown ── */}
      {open && (
        <div className="absolute right-0 mt-2 w-96 bg-card border border-border rounded-2xl shadow-2xl z-50 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-border/50">
            <div>
              <h3 className="text-white font-bold flex items-center gap-2">
                <Bell size={16} className="text-primary" /> Notifications
              </h3>
              <p className="text-muted text-xs mt-0.5">
                {unread > 0 ? `${unread} non lue(s)` : "Tout est lu"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs text-primary hover:underline"
                  title="Tout marquer comme lu"
                >
                  <CheckCheck size={13} /> Tout lire
                </button>
              )}
              {notifs.length > 0 && (
                <button
                  onClick={deleteAll}
                  className="p-1.5 text-muted hover:text-red-400 transition"
                  title="Tout supprimer"
                >
                  <Trash2 size={14} />
                </button>
              )}
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 text-muted hover:text-white transition"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Liste notifications */}
          <div className="max-h-96 overflow-y-auto">
            {loading ? (
              <div className="py-10 text-center">
                <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-6 h-6 mx-auto" />
              </div>
            ) : notifs.length === 0 ? (
              <div className="py-12 text-center">
                <Bell
                  size={36}
                  className="text-muted mx-auto mb-3 opacity-20"
                />
                <p className="text-muted text-sm">Aucune notification</p>
              </div>
            ) : (
              notifs.map((notif) => (
                <Link
                  key={notif.id}
                  to={notif.car_id ? `/car/${notif.car_id}` : "#"}
                  onClick={() => {
                    markRead(notif);
                    setOpen(false);
                  }}
                  className={`flex items-start gap-3 px-4 py-3 border-b border-border/30 hover:bg-white/5 transition ${
                    !notif.is_read ? "bg-primary/5" : ""
                  }`}
                >
                  {/* Image voiture */}
                  <div className="w-14 h-11 rounded-xl overflow-hidden flex-shrink-0 bg-darker">
                    {/* 🆕 Remplacement par le composant NgrokImage */}
                    <NgrokImage
                      src={notif.image_url}
                      alt={notif.marque}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Contenu */}
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-sm leading-snug ${notif.is_read ? "text-muted" : "text-white font-semibold"}`}
                    >
                      {notif.title}
                    </p>
                    <p className="text-muted text-xs mt-0.5 truncate">
                      {notif.body}
                    </p>
                    <p className="text-muted text-xs mt-1">
                      {timeAgo(notif.created_at)}
                    </p>
                  </div>

                  {/* Point non lu */}
                  {!notif.is_read && (
                    <div className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />
                  )}
                </Link>
              ))
            )}
          </div>

          {/* Footer */}
          {notifs.length > 0 && (
            <div className="px-4 py-3 border-t border-border/50 text-center">
              <button
                onClick={() => setOpen(false)}
                className="text-muted text-xs hover:text-white transition"
              >
                Fermer
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}