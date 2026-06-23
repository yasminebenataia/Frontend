import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import {
  Car, MessageCircle, Eye, TrendingUp, Plus, ArrowRight,
  Bell, Zap, Activity, BarChart2, ChevronUp, Flame,
  Clock, CheckCircle, AlertCircle, Star,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line,
  RadialBarChart, RadialBar, Cell,
} from "recharts";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

// ─── Animated counter ────────────────────────────────────────────────
function AnimatedNumber({ value, duration = 1200 }) {
  const [display, setDisplay] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    const start = performance.now();
    const from = 0;
    const animate = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * ease));
      if (p < 1) raf.current = requestAnimationFrame(animate);
    };
    raf.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf.current);
  }, [value]);
  return <>{display.toLocaleString("fr-TN")}</>;
}

// ─── Custom tooltip ───────────────────────────────────────────────────
function GlassTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "rgba(15,15,25,0.92)", border: "1px solid rgba(255,255,255,0.08)",
      borderRadius: 12, padding: "10px 16px", backdropFilter: "blur(12px)",
      boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
    }}>
      <p style={{ color: "#888", fontSize: 11, marginBottom: 4 }}>{label}</p>
      <p style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>{payload[0].value}</p>
    </div>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, sub, gradient, glowColor, trend, delay = 0 }) {
  return (
    <div className="stat-card" style={{ animationDelay: `${delay}ms` }}>
      {/* Glow blob */}
      <div className="card-glow" style={{ background: glowColor }} />

      {/* Glass border */}
      <div className="card-inner">
        <div className="flex items-start justify-between mb-5">
          <div className="icon-wrap" style={{ background: gradient }}>
            <Icon size={20} color="#fff" />
          </div>
          {trend !== undefined && (
            <div className="trend-badge">
              <ChevronUp size={10} />
              <span>{trend}</span>
            </div>
          )}
        </div>

        <p className="card-label">{label}</p>
        <p className="card-value" style={{ backgroundImage: gradient, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          <AnimatedNumber value={typeof value === "number" ? value : 0} />
        </p>
        {sub && <p className="card-sub">{sub}</p>}
      </div>
    </div>
  );
}

// ─── Section header ───────────────────────────────────────────────────
function SectionHeader({ title, sub, badge, to }) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h3 className="section-title">{title}</h3>
        {sub && <p className="section-sub">{sub}</p>}
      </div>
      <div className="flex items-center gap-3">
        {badge && <span className="section-badge">{badge}</span>}
        {to && (
          <Link to={to} className="see-all">
            Voir tout <ArrowRight size={12} />
          </Link>
        )}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const token = localStorage.getItem("token");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("vues");

  useEffect(() => {
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/dashboard/stats", {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => { setStats(res.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="dash-loading">
      <div className="loading-ring" />
      <p>Chargement du tableau de bord…</p>
    </div>
  );

  const statCards = [
    {
      icon: Car, label: "Mes annonces", value: stats?.total_annonces ?? 0,
      sub: "publiées sur la plateforme",
      gradient: "linear-gradient(135deg,#E63946,#ff6b6b)",
      glowColor: "rgba(230,57,70,0.35)", delay: 0,
    },
    {
      icon: Eye, label: "Vues totales", value: stats?.total_vues ?? 0,
      sub: "toutes annonces confondues",
      gradient: "linear-gradient(135deg,#6366f1,#8b5cf6)",
      glowColor: "rgba(99,102,241,0.35)",
      trend: `+${stats?.vues_7j?.reduce((a, b) => a + b.vues, 0) ?? 0} cette semaine`,
      delay: 80,
    },
    {
      icon: MessageCircle, label: "Messages reçus", value: stats?.total_messages ?? 0,
      sub: `${stats?.messages_non_lus ?? 0} non lus`,
      gradient: "linear-gradient(135deg,#06b6d4,#0ea5e9)",
      glowColor: "rgba(6,182,212,0.35)", delay: 160,
    },
    {
      icon: Bell, label: "Non lus", value: stats?.messages_non_lus ?? 0,
      sub: "messages en attente",
      gradient: "linear-gradient(135deg,#f59e0b,#f97316)",
      glowColor: "rgba(245,158,11,0.35)", delay: 240,
    },
  ];

  const vuesData = stats?.vues_7j ?? [];
  const annoncesData = stats?.annonces_par_mois ?? [];

  // Fake activity data if not provided
  const activityData = [
    { h: "8h", v: 3 }, { h: "10h", v: 7 }, { h: "12h", v: 12 },
    { h: "14h", v: 9 }, { h: "16h", v: 15 }, { h: "18h", v: 11 }, { h: "20h", v: 5 },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        .dash-root {
          min-height: 100vh;
          padding: 32px 24px 60px;
          max-width: 1280px;
          margin: 0 auto;
          font-family: 'DM Sans', sans-serif;
          position: relative;
        }

        /* Ambient background blobs */
        .dash-root::before {
          content: '';
          position: fixed;
          top: -200px; left: -200px;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(230,57,70,0.08) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
          animation: blobFloat 8s ease-in-out infinite;
        }
        .dash-root::after {
          content: '';
          position: fixed;
          bottom: -150px; right: -150px;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(99,102,241,0.07) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
          animation: blobFloat 10s ease-in-out infinite reverse;
        }
        @keyframes blobFloat {
          0%,100% { transform: translate(0,0) scale(1); }
          50% { transform: translate(30px, 20px) scale(1.05); }
        }

        .dash-content { position: relative; z-index: 1; }

        /* ── Header ── */
        .dash-header {
          display: flex; align-items: flex-start; justify-content: space-between;
          margin-bottom: 36px; animation: slideUp 0.5s ease both;
        }
        .dash-greeting { font-family: 'Syne', sans-serif; font-size: 36px; font-weight: 800; color: #fff; line-height: 1.1; margin-bottom: 6px; }
        .dash-greeting span { background: linear-gradient(90deg,#E63946,#ff6b6b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .dash-sub { color: #666; font-size: 14px; }
        .new-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 12px 20px; border-radius: 14px; font-size: 13px; font-weight: 600;
          background: linear-gradient(135deg,#E63946,#c62828); color: #fff;
          border: none; cursor: pointer; text-decoration: none;
          box-shadow: 0 8px 24px rgba(230,57,70,0.35);
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .new-btn:hover { transform: translateY(-2px); box-shadow: 0 12px 32px rgba(230,57,70,0.5); }

        /* ── Stat cards ── */
        .stat-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; margin-bottom: 24px; }
        @media(max-width:900px){ .stat-grid{ grid-template-columns: repeat(2,1fr); } }

        .stat-card {
          position: relative; border-radius: 20px; overflow: hidden;
          animation: slideUp 0.5s ease both;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          backdrop-filter: blur(20px);
          transition: transform 0.25s, border-color 0.25s;
        }
        .stat-card:hover { transform: translateY(-4px); border-color: rgba(255,255,255,0.15); }

        .card-glow {
          position: absolute; top: -40px; right: -40px;
          width: 130px; height: 130px; border-radius: 50%;
          filter: blur(40px); opacity: 0.6; pointer-events: none;
        }
        .card-inner { position: relative; z-index: 1; padding: 24px; }

        .icon-wrap {
          width: 44px; height: 44px; border-radius: 12px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 4px 16px rgba(0,0,0,0.3);
        }
        .trend-badge {
          display: flex; align-items: center; gap: 3px;
          font-size: 11px; font-weight: 600; color: #4ade80;
          background: rgba(74,222,128,0.12); border: 1px solid rgba(74,222,128,0.2);
          padding: 3px 8px; border-radius: 20px;
        }
        .card-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #666; margin-bottom: 4px; margin-top: 12px; }
        .card-value { font-family: 'Syne', sans-serif; font-size: 38px; font-weight: 800; line-height: 1; margin-bottom: 4px; }
        .card-sub { font-size: 12px; color: #555; }

        /* ── Glass panels ── */
        .glass-panel {
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 20px; padding: 24px;
          backdrop-filter: blur(20px);
          animation: slideUp 0.5s ease both;
        }
        .glass-panel:hover { border-color: rgba(255,255,255,0.11); }

        /* ── Section titles ── */
        .section-title { font-family: 'Syne', sans-serif; font-size: 16px; font-weight: 700; color: #fff; }
        .section-sub { font-size: 12px; color: #555; margin-top: 2px; }
        .section-badge {
          font-size: 11px; font-weight: 600;
          padding: 3px 10px; border-radius: 20px;
          background: rgba(230,57,70,0.12); border: 1px solid rgba(230,57,70,0.25); color: #E63946;
        }
        .see-all {
          display: flex; align-items: center; gap: 4px;
          font-size: 12px; color: #555; text-decoration: none;
          transition: color 0.2s;
        }
        .see-all:hover { color: #E63946; }

        /* ── Tab switcher ── */
        .tab-bar { display: flex; gap: 4px; background: rgba(255,255,255,0.04); border-radius: 12px; padding: 4px; }
        .tab-btn {
          flex: 1; padding: 7px 12px; border-radius: 9px; border: none; cursor: pointer;
          font-size: 12px; font-weight: 600; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s; color: #666; background: transparent;
        }
        .tab-btn.active { background: rgba(230,57,70,0.15); color: #E63946; border: 1px solid rgba(230,57,70,0.25); }

        /* ── Top cars list ── */
        .top-car-row {
          display: flex; align-items: center; gap: 14px;
          padding: 12px; border-radius: 14px;
          border: 1px solid transparent;
          text-decoration: none;
          transition: all 0.2s;
        }
        .top-car-row:hover { background: rgba(255,255,255,0.04); border-color: rgba(255,255,255,0.08); }
        .rank-badge { width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 800; flex-shrink: 0; }
        .car-thumb { width: 64px; height: 46px; border-radius: 10px; overflow: hidden; flex-shrink: 0; }
        .car-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .car-name { color: #fff; font-size: 13px; font-weight: 600; }
        .car-date { color: #555; font-size: 11px; margin-top: 2px; }
        .car-price { color: #E63946; font-weight: 700; font-size: 13px; flex-shrink: 0; }
        .car-views { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
        .views-num { color: #6366f1; font-weight: 700; font-size: 13px; }
        .views-bar { height: 3px; border-radius: 2px; background: linear-gradient(90deg,#6366f1,#8b5cf6); margin-top: 4px; transition: width 0.8s ease; }

        /* ── Quick actions ── */
        .actions-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; }
        @media(max-width:700px){ .actions-grid{ grid-template-columns: repeat(2,1fr); } }

        .action-card {
          display: flex; flex-direction: column; align-items: center; gap: 12px;
          padding: 20px 12px; border-radius: 16px; text-decoration: none;
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07);
          transition: all 0.25s; position: relative; overflow: hidden;
        }
        .action-card::before {
          content: ''; position: absolute; inset: 0; opacity: 0;
          transition: opacity 0.3s;
        }
        .action-card:hover { transform: translateY(-3px); border-color: rgba(255,255,255,0.14); }
        .action-card:hover::before { opacity: 1; }
        .action-icon { width: 44px; height: 44px; border-radius: 12px; display: flex; align-items: center; justify-content: center; }
        .action-label { font-size: 12px; font-weight: 600; color: #ccc; text-align: center; }

        /* ── Activity mini chart ── */
        .activity-dot { width: 6px; height: 6px; border-radius: 50%; background: #E63946; animation: pulse 2s ease-in-out infinite; }
        @keyframes pulse { 0%,100%{ box-shadow:0 0 0 0 rgba(230,57,70,0.4); } 50%{ box-shadow:0 0 0 6px rgba(230,57,70,0); } }

        /* ── Animations ── */
        @keyframes slideUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:translateY(0); } }

        /* ── Status pills ── */
        .pill-green { background:rgba(74,222,128,0.1); border:1px solid rgba(74,222,128,0.2); color:#4ade80; font-size:11px; font-weight:600; padding:2px 8px; border-radius:20px; }
        .pill-red   { background:rgba(230,57,70,0.1); border:1px solid rgba(230,57,70,0.2); color:#E63946; font-size:11px; font-weight:600; padding:2px 8px; border-radius:20px; }

        /* ── Empty state ── */
        .empty-state { display:flex; flex-direction:column; align-items:center; justify-content:center; padding:48px; gap:12px; text-align:center; }
        .empty-state p { color:#555; font-size:13px; }

        /* ── Loading ── */
        .dash-loading { display:flex; flex-direction:column; align-items:center; justify-content:center; min-height:60vh; gap:16px; }
        .dash-loading p { color:#555; font-size:13px; }
        .loading-ring { width:36px; height:36px; border-radius:50%; border:2px solid rgba(230,57,70,0.2); border-top-color:#E63946; animation:spin 0.8s linear infinite; }
        @keyframes spin { to { transform:rotate(360deg); } }

        /* ── 2-col layout ── */
        .two-col { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:16px; }
        @media(max-width:800px){ .two-col{ grid-template-columns:1fr; } }
        .three-col { display:grid; grid-template-columns:1fr 1fr 1fr; gap:16px; margin-bottom:16px; }
        @media(max-width:900px){ .three-col{ grid-template-columns:1fr; } }
      `}</style>

      <div className="dash-root">
        <div className="dash-content">

          {/* ── Header ── */}
          <div className="dash-header">
            <div>
              <h1 className="dash-greeting">
                Bonjour, <span>{user?.prenom ?? "—"}</span> 
              </h1>
              <p className="dash-sub">Voici un résumé de votre activité — {new Date().toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long" })}</p>
            </div>
            
          </div>

          {/* ── Stat Cards ── */}
          <div className="stat-grid" style={{ marginBottom: 20 }}>
            {statCards.map((s, i) => <StatCard key={i} {...s} />)}
          </div>

          {/* ── Charts row ── */}
          <div className="two-col">

            {/* Vues + Annonces tabbed */}
            <div className="glass-panel" style={{ animationDelay: "200ms" }}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="section-title">Activité</h3>
                  <p className="section-sub">Visualisez vos données</p>
                </div>
                <div className="tab-bar">
                  <button className={`tab-btn ${activeTab === "vues" ? "active" : ""}`} onClick={() => setActiveTab("vues")}>Vues</button>
                  <button className={`tab-btn ${activeTab === "annonces" ? "active" : ""}`} onClick={() => setActiveTab("annonces")}>Annonces</button>
                </div>
              </div>

              {activeTab === "vues" ? (
                vuesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <AreaChart data={vuesData}>
                      <defs>
                        <linearGradient id="vGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="jour" stroke="#444" fontSize={10}
                        tickFormatter={(v) => new Date(v).toLocaleDateString("fr-TN", { day:"2-digit", month:"short" })} />
                      <YAxis stroke="#444" fontSize={10} />
                      <Tooltip content={<GlassTooltip />} />
                      <Area type="monotone" dataKey="vues" stroke="#6366f1" strokeWidth={2.5} fill="url(#vGrad)" dot={{ fill:"#6366f1", r:3 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <div className="empty-state"><Eye size={32} style={{ color:"#333" }} /><p>Pas encore de vues cette semaine</p></div>
              ) : (
                annoncesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={annoncesData}>
                      <defs>
                        <linearGradient id="bGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E63946" stopOpacity={1} />
                          <stop offset="95%" stopColor="#c62828" stopOpacity={0.6} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="mois" stroke="#444" fontSize={10} />
                      <YAxis stroke="#444" fontSize={10} />
                      <Tooltip content={<GlassTooltip />} />
                      <Bar dataKey="count" fill="url(#bGrad)" radius={[6,6,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : <div className="empty-state"><BarChart2 size={32} style={{ color:"#333" }} /><p>Pas encore de données</p></div>
              )}
            </div>

            {/* Activité temps réel / mini stats */}
            <div className="glass-panel" style={{ animationDelay: "260ms" }}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="section-title">Activité récente</h3>
                  <p className="section-sub">Aujourd'hui</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="activity-dot" />
                  <span style={{ color:"#E63946", fontSize:11, fontWeight:600 }}>En direct</span>
                </div>
              </div>

              <ResponsiveContainer width="100%" height={130}>
                <AreaChart data={activityData}>
                  <defs>
                    <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E63946" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E63946" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="h" stroke="#444" fontSize={9} />
                  <Tooltip content={<GlassTooltip />} />
                  <Area type="monotone" dataKey="v" stroke="#E63946" strokeWidth={2} fill="url(#actGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>

              {/* Mini KPIs */}
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginTop:16 }}>
                {[
                  { label:"Taux de réponse", value:"—", color:"#4ade80" },
                  { label:"Moy. vues/annonce", value: stats?.total_annonces ? Math.round((stats.total_vues ?? 0) / stats.total_annonces) : 0, color:"#6366f1" },
                  { label:"Messages/annonce", value: stats?.total_annonces ? Math.round((stats.total_messages ?? 0) / stats.total_annonces) : 0, color:"#f59e0b" },
                ].map(({ label, value, color }) => (
                  <div key={label} style={{ background:"rgba(255,255,255,0.03)", border:"1px solid rgba(255,255,255,0.06)", borderRadius:12, padding:"10px 12px" }}>
                    <p style={{ color:"#555", fontSize:10, marginBottom:4, textTransform:"uppercase", letterSpacing:"0.06em" }}>{label}</p>
                    <p style={{ color, fontSize:20, fontWeight:800, fontFamily:"'Syne',sans-serif" }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Top annonces ── */}
          <div className="glass-panel" style={{ marginBottom:16, animationDelay:"320ms" }}>
            <SectionHeader
              title="Annonces les plus vues"
              sub="Top 5 de vos meilleures performances"
              badge={`${stats?.total_annonces ?? 0} annonces`}
              to="/my-cars"
            />

            {stats?.annonces_top?.length > 0 ? (
              <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                {stats.annonces_top.map((car, idx) => {
                  const maxVues = Math.max(...stats.annonces_top.map((c) => c.vues), 1);
                  const pct = Math.round((car.vues / maxVues) * 100);
                  const rankColors = [
                    { bg:"rgba(245,158,11,0.15)", color:"#f59e0b" },
                    { bg:"rgba(156,163,175,0.15)", color:"#9ca3af" },
                    { bg:"rgba(234,88,12,0.15)", color:"#ea580c" },
                    { bg:"rgba(255,255,255,0.05)", color:"#666" },
                    { bg:"rgba(255,255,255,0.05)", color:"#666" },
                  ];
                  return (
                    <Link key={car.id} to={`/car/${car.id}`} className="top-car-row">
                      <div className="rank-badge" style={{ background:rankColors[idx]?.bg, color:rankColors[idx]?.color }}>
                        {idx === 0 ? <Star size={12} fill="currentColor" /> : idx + 1}
                      </div>
                      <div className="car-thumb">
                        <img src={car.image_url} alt={car.marque} onError={(e) => { e.target.src = "https://via.placeholder.com/64x46?text=🚗"; }} />
                      </div>
                      <div style={{ flex:1, minWidth:0 }}>
                        <p className="car-name">{car.marque} {car.modele}</p>
                        <p className="car-date">{new Date(car.created_at).toLocaleDateString("fr-TN", { day:"numeric", month:"short", year:"numeric" })}</p>
                        <div className="views-bar" style={{ width:`${pct}%` }} />
                      </div>
                      <p className="car-price">{car.prix > 0 ? `${car.prix.toLocaleString("fr-TN")} TND` : "—"}</p>
                      <div className="car-views">
                        <Eye size={12} color="#6366f1" />
                        <span className="views-num">{car.vues}</span>
                      </div>
                      <ArrowRight size={13} color="#333" />
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state">
                <Car size={40} style={{ color:"#333" }} />
                <p>Vous n'avez pas encore d'annonces</p>
                <Link to="/sell" style={{ display:"flex", alignItems:"center", gap:6, padding:"8px 16px", background:"linear-gradient(135deg,#E63946,#c62828)", color:"#fff", borderRadius:10, fontSize:13, fontWeight:600, textDecoration:"none", marginTop:4 }}>
                  <Plus size={13} /> Publier une annonce
                </Link>
              </div>
            )}
          </div>

          {/* ── Actions rapides ── */}
          <div style={{ marginBottom:8 }}>
            <h3 className="section-title" style={{ marginBottom:14 }}>Actions rapides</h3>
            <div className="actions-grid">
              {[
                { to:"/sell",     icon:Plus,          label:"Publier une annonce", grad:"linear-gradient(135deg,#E63946,#c62828)", glow:"rgba(230,57,70,0.25)" },
                { to:"/my-cars",  icon:Car,           label:"Mes annonces",         grad:"linear-gradient(135deg,#6366f1,#8b5cf6)", glow:"rgba(99,102,241,0.25)" },
                { to:"/messages", icon:MessageCircle, label:"Mes messages",          grad:"linear-gradient(135deg,#06b6d4,#0ea5e9)", glow:"rgba(6,182,212,0.25)" },
                { to:"/profile",  icon:Activity,      label:"Mon profil",            grad:"linear-gradient(135deg,#f59e0b,#f97316)", glow:"rgba(245,158,11,0.25)" },
              ].map(({ to, icon: Icon, label, grad, glow }) => (
                <Link key={to} to={to} className="action-card" style={{ animationDelay:"400ms" }}>
                  <div style={{ position:"absolute", top:-30, right:-30, width:80, height:80, background:glow, borderRadius:"50%", filter:"blur(20px)", pointerEvents:"none" }} />
                  <div className="action-icon" style={{ background:grad, boxShadow:`0 4px 16px ${glow}` }}>
                    <Icon size={20} color="#fff" />
                  </div>
                  <span className="action-label">{label}</span>
                </Link>
              ))}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}