import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Car,
  MessageCircle,
  Eye,
  TrendingUp,
  Plus,
  ArrowRight,
  Bell,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

// ── Composant carte stat ───────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, color, bg, border, trend }) {
  return (
    <div
      className={`bg-card border ${border} rounded-2xl p-6 relative overflow-hidden`}
    >
      {/* Fond décoratif */}
      <div
        className={`absolute top-0 right-0 w-32 h-32 ${bg} rounded-full blur-3xl opacity-30 -translate-y-8 translate-x-8`}
      />
      <div className="relative z-10">
        <div
          className={`w-12 h-12 ${bg} border ${border} rounded-xl flex items-center justify-center mb-4`}
        >
          <Icon size={22} className={color} />
        </div>
        <p className="text-muted text-xs uppercase tracking-wider mb-1">
          {label}
        </p>
        <p className={`text-4xl font-black ${color} mb-1`}>{value}</p>
        {sub && <p className="text-muted text-xs">{sub}</p>}
        {trend !== undefined && (
          <div className="flex items-center gap-1 mt-2">
            <TrendingUp size={12} className="text-green-400" />
            <span className="text-green-400 text-xs font-semibold">
              +{trend} cette semaine
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Tooltip personnalisé ──────────────────────────────────────────────
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-xl">
      <p className="text-muted text-xs mb-1">{label}</p>
      <p className="text-white font-bold">{payload[0].value}</p>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const token = localStorage.getItem("token");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://localhost:8000/dashboard/stats", {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setStats(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="max-w-7xl mx-auto px-6 py-20 text-center">
        <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-10 h-10 mx-auto" />
        <p className="text-muted mt-4">Chargement du tableau de bord...</p>
      </div>
    );

  const statCards = [
    {
      icon: Car,
      label: "Mes annonces",
      value: stats?.total_annonces ?? 0,
      sub: "annonces publiées",
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      icon: Eye,
      label: "Vues totales",
      value: stats?.total_vues ?? 0,
      sub: "personnes ont vu vos annonces",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      trend: stats?.vues_7j?.reduce((a, b) => a + b.vues, 0) ?? 0,
    },
    {
      icon: MessageCircle,
      label: "Messages reçus",
      value: stats?.total_messages ?? 0,
      sub: `${stats?.messages_non_lus ?? 0} non lus`,
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    {
      icon: Bell,
      label: "Non lus",
      value: stats?.messages_non_lus ?? 0,
      sub: "messages en attente",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      {/* ── Header ── */}
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-black mb-1">
            Bonjour, <span className="text-primary">{user?.prenom}</span> 
          </h1>
          <p className="text-muted">
            Voici un résumé de votre activité sur AutoMarket.
          </p>
        </div>
        
      </div>

      {/* ── Cartes stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* ── Graphiques ── */}
      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Vues des 7 derniers jours */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-bold">Vues des annonces</h3>
              <p className="text-muted text-xs mt-0.5">7 derniers jours</p>
            </div>
            <span className="text-blue-400 text-xs px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full">
              {stats?.vues_7j?.reduce((a, b) => a + b.vues, 0) ?? 0} vues
            </span>
          </div>
          {stats?.vues_7j?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats.vues_7j}>
                <defs>
                  <linearGradient id="blueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                <XAxis
                  dataKey="jour"
                  stroke="#888"
                  fontSize={11}
                  tickFormatter={(v) =>
                    new Date(v).toLocaleDateString("fr-TN", {
                      day: "2-digit",
                      month: "short",
                    })
                  }
                />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="vues"
                  stroke="#3B82F6"
                  strokeWidth={2}
                  fill="url(#blueGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center">
              <p className="text-muted text-sm">
                Pas encore de vues cette semaine.
              </p>
            </div>
          )}
        </div>

        {/* Annonces par mois */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-bold">Annonces publiées</h3>
              <p className="text-muted text-xs mt-0.5">6 derniers mois</p>
            </div>
            <span className="text-primary text-xs px-3 py-1 bg-primary/10 border border-primary/20 rounded-full">
              {stats?.total_annonces ?? 0} total
            </span>
          </div>
          {stats?.annonces_par_mois?.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={stats.annonces_par_mois}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                <XAxis dataKey="mois" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" fill="#E63946" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center">
              <p className="text-muted text-sm">Pas encore de données.</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Top annonces ── */}
      <div className="bg-card border border-border rounded-2xl p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-white font-bold">Mes annonces les plus vues</h3>
            <p className="text-muted text-xs mt-0.5">Top 5</p>
          </div>
          <Link
            to="/my-cars"
            className="text-primary text-xs hover:underline flex items-center gap-1"
          >
            Voir tout <ArrowRight size={12} />
          </Link>
        </div>

        {stats?.annonces_top?.length > 0 ? (
          <div className="space-y-3">
            {stats.annonces_top.map((car, idx) => (
              <Link
                key={car.id}
                to={`/car/${car.id}`}
                className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition group"
              >
                {/* Rang */}
                <span
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black flex-shrink-0 ${
                    idx === 0
                      ? "bg-yellow-500/20 text-yellow-400"
                      : idx === 1
                        ? "bg-gray-500/20 text-gray-400"
                        : idx === 2
                          ? "bg-orange-500/20 text-orange-400"
                          : "bg-white/5 text-muted"
                  }`}
                >
                  {idx + 1}
                </span>

                {/* Image */}
                <div className="w-16 h-12 rounded-xl overflow-hidden flex-shrink-0">
                  <img
                    src={car.image_url}
                    alt={car.marque}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Infos */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm truncate">
                    {car.marque} {car.modele}
                  </p>
                  <p className="text-muted text-xs">
                    {new Date(car.created_at).toLocaleDateString("fr-TN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                {/* Prix */}
                <p className="text-primary font-bold text-sm flex-shrink-0">
                  {car.prix > 0
                    ? `${car.prix.toLocaleString("fr-TN")} TND`
                    : "—"}
                </p>

                {/* Vues */}
                <div className="flex items-center gap-1 flex-shrink-0">
                  <Eye size={13} className="text-blue-400" />
                  <span className="text-blue-400 font-bold text-sm">
                    {car.vues}
                  </span>
                </div>

                <ArrowRight
                  size={14}
                  className="text-muted group-hover:text-white transition flex-shrink-0"
                />
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Car size={40} className="text-muted mx-auto mb-3 opacity-30" />
            <p className="text-muted text-sm mb-4">
              Vous n'avez pas encore d'annonces.
            </p>
            <Link
              to="/sell"
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary hover:bg-red-700 text-white rounded-xl text-sm transition"
            >
              <Plus size={14} /> Publier une annonce
            </Link>
          </div>
        )}
      </div>

      {/* ── Actions rapides ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          {
            to: "/sell",
            icon: Plus,
            label: "Publier une annonce",
            color: "text-primary",
            bg: "bg-primary/10",
            border: "border-primary/20",
          },
          {
            to: "/my-cars",
            icon: Car,
            label: "Mes annonces",
            color: "text-blue-400",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20",
          },
          {
            to: "/messages",
            icon: MessageCircle,
            label: "Mes messages",
            color: "text-green-400",
            bg: "bg-green-500/10",
            border: "border-green-500/20",
          },
          {
            to: "/profile",
            icon: Eye,
            label: "Mon profil",
            color: "text-yellow-400",
            bg: "bg-yellow-500/10",
            border: "border-yellow-500/20",
          },
        ].map(({ to, icon: Icon, label, color, bg, border }) => (
          <Link
            key={to}
            to={to}
            className={`bg-card border ${border} rounded-2xl p-5 flex flex-col items-center gap-3 hover:scale-105 transition-transform text-center group`}
          >
            <div
              className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center`}
            >
              <Icon size={22} className={color} />
            </div>
            <span className="text-white text-sm font-semibold group-hover:text-primary transition">
              {label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
