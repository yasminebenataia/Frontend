import { useEffect, useState } from "react";
import { Link } from "react-router-dom"; // ✅ Ajout pour navigation SPA
import { Shield, Zap, Users, TrendingUp, Car, Award } from "lucide-react";
import axios from "axios";

export default function Stats() {
  const [carsCount, setCarsCount] = useState(0);

  useEffect(() => {
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/cars?limit=1000")
      .then(res => setCarsCount(res.data.length))
      .catch(() => setCarsCount(0));
  }, []);

  const stats = [
    {
      icon: Car,
      value: carsCount > 0 ? `${carsCount}` : "0",
      label: "Annonces actives",
      sub: "en ce moment",
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      icon: Users,
      value: "500+",
      label: "Vendeurs certifiés",
      sub: "sur AutoMarket",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      icon: Zap,
      value: "48h",
      label: "Délai moyen",
      sub: "pour vendre",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    },
    {
      icon: Shield,
      value: "100%",
      label: "Transactions sécurisées",
      sub: "garantie AutoMarket",
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
  ];

  const features = [
    {
      icon: TrendingUp,
      title: "Estimation intelligente",
      desc: "Notre IA analyse le marché tunisien pour vous donner le prix juste de votre voiture en quelques secondes.",
      color: "text-primary",
      bg: "bg-primary/10",
      border: "border-primary/20",
    },
    {
      icon: Shield,
      title: "Annonces vérifiées",
      desc: "Chaque vendeur est authentifié. Achetez en toute confiance avec des informations transparentes.",
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    {
      icon: Zap,
      title: "Vente rapide garantie",
      desc: "Publiez votre annonce en 2 minutes et recevez des messages d'acheteurs sérieux directement.",
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
    },
    {
      icon: Award,
      title: "N°1 en Tunisie",
      desc: "La plateforme la plus complète pour acheter ou vendre votre voiture dans tous les gouvernorats.",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
  ];

  return (
    <>
      {/* ── Section Stats ── */}
      <section className="py-20 bg-darker border-y border-border relative overflow-hidden">

        {/* Fond décoratif */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">

          {/* Titre section */}
          <div className="text-center mb-14">
            <span className="inline-block px-4 py-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold rounded-full uppercase tracking-widest mb-4">
              AutoMarket en chiffres
            </span>
            <h2 className="text-4xl font-black text-white mb-3">
              Le marché auto tunisien,{" "}
              <span className="text-primary">simplifié</span>
            </h2>
            <p className="text-muted text-lg max-w-xl mx-auto">
              Des milliers de Tunisiens font confiance à AutoMarket pour acheter et vendre leurs véhicules.
            </p>
          </div>

          {/* Cards stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.label}
                  className={`relative bg-card border ${s.border} rounded-2xl p-6 text-center group hover:scale-105 transition-transform duration-300`}
                >
                  {/* Icône */}
                  <div className={`w-12 h-12 ${s.bg} rounded-xl flex items-center justify-center mx-auto mb-4`}>
                    <Icon size={22} className={s.color} />
                  </div>

                  {/* Valeur */}
                  <div className={`text-4xl font-black ${s.color} mb-1`}>
                    {s.value}
                  </div>

                  {/* Label */}
                  <div className="text-white font-semibold text-sm mb-0.5">
                    {s.label}
                  </div>
                  <div className="text-muted text-xs">{s.sub}</div>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* ── Section Pourquoi AutoMarket ── */}
      <section className="py-24 bg-dark relative overflow-hidden">

        {/* Fond décoratif */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2" />
          <div className="absolute top-1/2 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -translate-y-1/2" />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">

          {/* Header */}
          <div className="text-center mb-16">
            <span className="inline-block px-4 py-1.5 bg-primary/10 border border-primary/20 text-primary text-xs font-semibold rounded-full uppercase tracking-widest mb-4">
              Pourquoi nous choisir
            </span>
            <h2 className="text-4xl font-black text-white mb-3">
              La façon la plus intelligente{" "}
              <span className="text-primary">d'acheter ou vendre</span>
            </h2>
            <p className="text-muted text-lg max-w-xl mx-auto">
              AutoMarket combine technologie et expertise pour vous offrir la meilleure expérience.
            </p>
          </div>

          {/* Grid features */}
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className={`flex gap-5 p-6 bg-card border ${f.border} rounded-2xl hover:border-opacity-60 transition group`}
                >
                  {/* Icône */}
                  <div className={`w-14 h-14 ${f.bg} border ${f.border} rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                    <Icon size={24} className={f.color} />
                  </div>

                  {/* Texte */}
                  <div>
                    <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
                    <p className="text-muted text-sm leading-relaxed">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

         
        </div>
      </section>
    </>
  );
}