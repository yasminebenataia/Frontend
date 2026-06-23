import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bell, BellOff, Save, CheckCircle,
  AlertCircle, SlidersHorizontal, X,
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

// ── Données ──────────────────────────────────────────────
const MARQUES = [
  "Toyota","Volkswagen","Renault","Peugeot","Hyundai","KIA","Ford","BMW",
  "Mercedes-Benz","Audi","Citroën","Nissan","Honda","Fiat","Dacia","Seat",
  "Opel","Chevrolet","Suzuki","Mazda","Jeep","Land Rover","Lexus","Chery",
  "Geely","BYD","Skoda","Mitsubishi","MG","Porsche",
];
const CARROSSERIES = ["Berline","SUV","Citadine","Break","Coupé","Cabriolet","Monospace","Pick-up"];
const ENERGIES     = ["Essence","Diesel","Hybride","Electrique"];
const GOUVERNORATS = [
  "Tunis","Ariana","Ben Arous","Manouba","Nabeul","Zaghouan","Bizerte","Béja",
  "Jendouba","Kef","Siliana","Sousse","Monastir","Mahdia","Sfax","Kairouan",
  "Kasserine","Sidi Bouzid","Gabès","Médenine","Tataouine","Gafsa","Tozeur","Kébili",
];

// ── Composant multi-select ────────────────────────────────
function MultiSelect({ label, options, selected, onChange, color = "primary" }) {
  const toggle = (val) => {
    if (selected.includes(val)) onChange(selected.filter((v) => v !== val));
    else onChange([...selected, val]);
  };
  const clearAll = () => onChange([]);

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="text-xs text-muted uppercase tracking-wider">{label}</label>
        {selected.length > 0 && (
          <button onClick={clearAll} className="text-xs text-muted hover:text-primary flex items-center gap-1">
            <X size={11} /> Tout effacer
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => toggle(opt)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition border ${
              selected.includes(opt)
                ? "bg-primary border-primary text-white"
                : "bg-darker border-border text-muted hover:border-primary hover:text-white"
            }`}
          >
            {selected.includes(opt) && <span className="mr-1">✓</span>}
            {opt}
          </button>
        ))}
      </div>
      {selected.length > 0 && (
        <p className="text-primary text-xs mt-2">
          {selected.length} sélectionné(s) : {selected.join(", ")}
        </p>
      )}
    </div>
  );
}

// ── Page principale ───────────────────────────────────────
export default function Preferences() {
  const { user }  = useAuth();
  const navigate  = useNavigate();
  const token     = localStorage.getItem("token");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError]     = useState("");

  const [prefs, setPrefs] = useState({
    marques:        [],
    carrosseries:   [],
    energies:       [],
    gouvernorats:   [],
    budget_min:     0,
    budget_max:     500000,
    km_max:         300000,
    age_max:        15,
    notify_enabled: true,
  });

  useEffect(() => {
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/preferences", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setPrefs({
        marques:        res.data.marques        || [],
        carrosseries:   res.data.carrosseries   || [],
        energies:       res.data.energies       || [],
        gouvernorats:   res.data.gouvernorats   || [],
        budget_min:     res.data.budget_min     ?? 0,
        budget_max:     res.data.budget_max     ?? 500000,
        km_max:         res.data.km_max         ?? 300000,
        age_max:        res.data.age_max        ?? 15,
        notify_enabled: res.data.notify_enabled ?? true,
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const set = (k, v) => setPrefs((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      await axios.put("https://tricky-suspense-refurnish.ngrok-free.dev/preferences", prefs, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess("Préférences sauvegardées ! Vous allez être redirigé...");
      // Redirection vers la page d'accueil après 1.5 seconde
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (e) {
      setError(e.response?.data?.detail || "Erreur lors de la sauvegarde.");
    } finally {
      setSaving(false);
    }
  };

  const resetAll = () => {
    setPrefs({
      marques: [], carrosseries: [], energies: [], gouvernorats: [],
      budget_min: 0, budget_max: 500000, km_max: 300000, age_max: 15,
      notify_enabled: true,
    });
  };

  if (loading)
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-10 h-10 mx-auto" />
        <p className="text-muted mt-4">Chargement...</p>
      </div>
    );

  const totalCriteres = prefs.marques.length + prefs.carrosseries.length +
    prefs.energies.length + prefs.gouvernorats.length;

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black mb-1 flex items-center gap-3">
            <SlidersHorizontal className="text-primary" size={28} />
            Mes préférences
          </h1>
          <p className="text-muted text-sm">
            Définissez vos critères pour recevoir des notifications personnalisées.
          </p>
        </div>
        <button
          onClick={resetAll}
          className="text-xs text-muted hover:text-white border border-border hover:border-primary px-3 py-2 rounded-xl transition"
        >
          Tout réinitialiser
        </button>
      </div>

      {/* Toggle notifications */}
      <div className={`flex items-center justify-between p-5 rounded-2xl border mb-6 transition ${
        prefs.notify_enabled
          ? "bg-primary/10 border-primary/30"
          : "bg-card border-border"
      }`}>
        <div className="flex items-center gap-3">
          {prefs.notify_enabled
            ? <Bell size={20} className="text-primary" />
            : <BellOff size={20} className="text-muted" />
          }
          <div>
            <p className="text-white font-bold text-sm">
              {prefs.notify_enabled ? "Notifications activées" : "Notifications désactivées"}
            </p>
            <p className="text-muted text-xs mt-0.5">
              {prefs.notify_enabled
                ? `Vous serez notifié pour les voitures correspondant à vos ${totalCriteres} critère(s)`
                : "Vous ne recevrez aucune notification de nouvelles annonces"
              }
            </p>
          </div>
        </div>
        <button
          onClick={() => set("notify_enabled", !prefs.notify_enabled)}
          className={`relative w-12 h-6 rounded-full transition-colors ${
            prefs.notify_enabled ? "bg-primary" : "bg-border"
          }`}
        >
          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
            prefs.notify_enabled ? "translate-x-7" : "translate-x-1"
          }`} />
        </button>
      </div>

      {prefs.notify_enabled && (
        <div className="space-y-6">

          {/* Budget */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              💰 Budget
            </h3>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-2">
                  Budget minimum (TND)
                </label>
                <input
                  type="number"
                  value={prefs.budget_min}
                  onChange={(e) => set("budget_min", parseFloat(e.target.value) || 0)}
                  className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition"
                  placeholder="0"
                  min={0}
                />
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-2">
                  Budget maximum (TND)
                </label>
                <input
                  type="number"
                  value={prefs.budget_max}
                  onChange={(e) => set("budget_max", parseFloat(e.target.value) || 999999)}
                  className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition"
                  placeholder="500000"
                  min={0}
                />
              </div>
            </div>
            {/* Aperçu budget */}
            <div className="bg-darker rounded-xl p-3 text-center">
              <p className="text-white text-sm font-semibold">
                {prefs.budget_min.toLocaleString("fr-TN")} TND
                <span className="text-muted mx-2">→</span>
                {prefs.budget_max >= 999999 ? "Sans limite" : `${prefs.budget_max.toLocaleString("fr-TN")} TND`}
              </p>
            </div>
          </div>

          {/* Kilométrage & Âge */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              🚗 Véhicule
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-2">
                  Kilométrage max (km)
                </label>
                <input
                  type="number"
                  value={prefs.km_max}
                  onChange={(e) => set("km_max", parseFloat(e.target.value) || 999999)}
                  className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition"
                  placeholder="300000"
                />
                <p className="text-muted text-xs mt-1">
                  Max : {prefs.km_max >= 999999 ? "Sans limite" : `${prefs.km_max.toLocaleString()} km`}
                </p>
              </div>
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-2">
                  Âge max du véhicule (ans)
                </label>
                <input
                  type="number"
                  value={prefs.age_max}
                  onChange={(e) => set("age_max", parseInt(e.target.value) || 20)}
                  className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition"
                  placeholder="15"
                  min={1}
                  max={30}
                />
                <p className="text-muted text-xs mt-1">
                  Max : {prefs.age_max} ans
                </p>
              </div>
            </div>
          </div>

          {/* Marques */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              🏷️ Marques préférées
            </h3>
            <MultiSelect
              label="Sélectionner les marques (laisser vide = toutes)"
              options={MARQUES}
              selected={prefs.marques}
              onChange={(v) => set("marques", v)}
            />
          </div>

          {/* Carrosseries */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              🚙 Types de carrosserie
            </h3>
            <MultiSelect
              label="Sélectionner les carrosseries (laisser vide = toutes)"
              options={CARROSSERIES}
              selected={prefs.carrosseries}
              onChange={(v) => set("carrosseries", v)}
            />
          </div>

          {/* Energies */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              ⛽ Type d'énergie
            </h3>
            <MultiSelect
              label="Sélectionner les énergies (laisser vide = toutes)"
              options={ENERGIES}
              selected={prefs.energies}
              onChange={(v) => set("energies", v)}
            />
          </div>

          {/* Gouvernorats */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              📍 Gouvernorats
            </h3>
            <MultiSelect
              label="Sélectionner les gouvernorats (laisser vide = tous)"
              options={GOUVERNORATS}
              selected={prefs.gouvernorats}
              onChange={(v) => set("gouvernorats", v)}
            />
          </div>

          {/* Résumé */}
          {totalCriteres > 0 && (
            <div className="bg-primary/10 border border-primary/30 rounded-2xl p-5">
              <p className="text-primary font-bold text-sm mb-2 flex items-center gap-2">
                <Bell size={15} /> Résumé de vos critères
              </p>
              <div className="space-y-1.5 text-sm">
                {prefs.marques.length > 0 && (
                  <p className="text-muted">🏷️ Marques : <span className="text-white">{prefs.marques.join(", ")}</span></p>
                )}
                {prefs.carrosseries.length > 0 && (
                  <p className="text-muted">🚙 Carrosseries : <span className="text-white">{prefs.carrosseries.join(", ")}</span></p>
                )}
                {prefs.energies.length > 0 && (
                  <p className="text-muted">⛽ Énergies : <span className="text-white">{prefs.energies.join(", ")}</span></p>
                )}
                {prefs.gouvernorats.length > 0 && (
                  <p className="text-muted">📍 Gouvernorats : <span className="text-white">{prefs.gouvernorats.join(", ")}</span></p>
                )}
                <p className="text-muted">💰 Budget : <span className="text-white">{prefs.budget_min.toLocaleString()} → {prefs.budget_max >= 999999 ? "∞" : prefs.budget_max.toLocaleString()} TND</span></p>
                <p className="text-muted">🚗 Kilométrage max : <span className="text-white">{prefs.km_max >= 999999 ? "Sans limite" : `${prefs.km_max.toLocaleString()} km`}</span></p>
                <p className="text-muted">📅 Âge max : <span className="text-white">{prefs.age_max} ans</span></p>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Messages */}
      {success && (
        <div className="flex items-center gap-2 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm mt-6">
          <CheckCircle size={16} /> {success}
        </div>
      )}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm mt-6">
          <AlertCircle size={16} /> {error}
        </div>
      )}

      {/* Bouton sauvegarder */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="w-full py-4 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm uppercase tracking-wider mt-6"
      >
        {saving ? (
          <><span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> Sauvegarde...</>
        ) : (
          <><Save size={16} /> Sauvegarder mes préférences</>
        )}
      </button>
    </div>
  );
}