import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, Car } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Messages() {
  const [convs, setConvs] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios
      .get("https://tricky-suspense-refurnish.ngrok-free.dev/conversations", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setConvs(res.data);
        setLoading(false);
      });
  }, []);

  const formatDate = (str) => {
    if (!str) return "";
    const d = new Date(str);
    return d.toLocaleDateString("fr-TN", { day: "2-digit", month: "short" });
  };

  if (loading)
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-10 h-10 mx-auto" />
      </div>
    );

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="text-3xl font-black mb-8 flex items-center gap-3">
        <MessageCircle className="text-primary" /> Mes messages
      </h1>

      {convs.length === 0 ? (
        <div className="text-center py-20 bg-card border border-border rounded-2xl">
          <MessageCircle size={40} className="text-muted mx-auto mb-4" />
          <p className="text-muted">Aucune conversation pour le moment.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {convs.map((conv) => (
            <Link
              key={conv.id}
              to={`/chat/${conv.other_id}/${conv.car_id}`}
              className="flex items-center gap-4 p-4 bg-card border border-border rounded-2xl hover:border-primary transition"
            >
              {/* Avatar */}
              <div className="relative">
                <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-primary font-black text-lg">
                    {conv.other_prenom?.charAt(0)}
                  </span>
                </div>
                {conv.unread_count > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {conv.unread_count}
                  </span>
                )}
              </div>

              {/* Infos */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <p className="text-white font-bold">
                    {conv.other_prenom} {conv.other_nom}
                  </p>
                  <p className="text-muted text-xs">
                    {formatDate(conv.last_at)}
                  </p>
                </div>
                <p className="text-muted text-xs flex items-center gap-1 mb-1">
                  <Car size={10} /> {conv.marque} {conv.modele}
                </p>
                <p
                  className={`text-sm truncate ${conv.unread_count > 0 ? "text-white font-medium" : "text-muted"}`}
                >
                  {conv.last_message || "Nouvelle conversation"}
                </p>
              </div>

              {/* Image voiture */}
              <img
                src={conv.image_url}
                className="w-16 h-12 rounded-xl object-cover border border-border flex-shrink-0"
              />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
