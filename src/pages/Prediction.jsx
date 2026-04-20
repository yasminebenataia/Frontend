import { useState, useEffect, useCallback } from "react";
import {
  BarChart2, TrendingUp, AlertCircle, CheckCircle,
  Clock, ChevronDown, Trash2, RotateCcw, X, Search
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import axios from "axios";

// ─── Données extraites du dataset automobile_tn ───────────────────────
const MARQUES_MODELES = {
  "Abarth":       ["500"],
  "Alfa Romeo":   ["Giulietta","Mito","Stelvio"],
  "Audi":         ["A1","A1 Sportback","A3","A3 Berline","A3 Sportback","A4","A5 Sportback","A6","E-tron","E-tron Sportback","Q2","Q3","Q3 Sportback","Q4 E-tron","Q5","Q7","Q8","Q8 E-tron","TT"],
  "BAIC YX":      ["Kenbo S3"],
  "BMW":          ["X1","X2","X3","X4","X5","X6","XM","i4","iX3"],
  "BYD":          ["Sealion 7","Song","Tang"],
  "Cadillac":     ["ATS","Escalade"],
  "Changan":      ["Hunter"],
  "Chery":        ["Arrizo 5","Tiggo 2","Tiggo 3","Tiggo 3X","Tiggo 4","Tiggo 7 Pro","Tiggo 8","Tiggo 8 Pro"],
  "Chevrolet":    ["Aveo","Camaro","Captiva","Groove","Sonic"],
  "Citroën":      ["Berlingo","Berlingo Utilitaire","Berlingo Van","C1","C3","C4","C4 Cactus","C5","C5 Aircross","DS5","Jumper","Jumpy Combi","Jumpy Fourgon","Nemo"],
  "Cupra":        ["Formentor","Leon","Terramar"],
  "Dacia":        ["Dokker Van","Duster","Lodgy","Logan","Logan MCV","Sandero","Sandero Stepway"],
  "Dongfeng":     ["Forthing T5 EVO","S50","SX3"],
  "DS":           ["3","5","7 Crossback"],
  "Fiat":         ["500","500 C","Doblo","Doblo Combi","Doblo Maxi","Ducato","Fiorino","Grande Punto","Panda","Panda City Cross","Punto","Tipo 5 portes","Tipo Berline"],
  "Ford":         ["Ecosport","Fiesta","Focus","Focus sedan","Fusion","Ka","Kuga","Mondeo","Mustang","Ranger","Ranger Raptor","Transit Custom"],
  "Geely":        ["Coolray","GX3"],
  "GWM":          ["Haval H2","Haval H6","Haval Jolion","M4","Poer AT","Poer MT","Wingle 5 Double Cabine","Wingle 7"],
  "Honda":        ["Brio Amaze","CR-V","City","HR-V"],
  "Hummer":       ["H3"],
  "Hyundai":      ["Accent","Creta","Grand Santa Fe","Grand i10","Grand i10 Sedan","Ioniq 5","Kona","Palisade","Santa Fe","Tucson","Veloster","Venue","i20","i30","i30 Fastback","ix35"],
  "Infiniti":     ["FX","Q30"],
  "Isuzu":        ["D-Max Double Cabine","D-Max Simple Cabine","Mu-x"],
  "Jaguar":       ["F-Pace","F-Type","X-Type","XE","XF","XJL"],
  "Jeep":         ["Commander","Compass","Grand Cherokee","Renegade","Wrangler"],
  "Jetour":       ["Dashing"],
  "KIA":          ["Cerato","K2700","Niro Hybride","Optima","Picanto","Rio 5p","Rio Berline","Seltos","Sonet","Sorento","Soul","Sportage","Stonic","XCeed"],
  "Lancia":       ["Ypsilon"],
  "Land Rover":   ["Defender 110","Discovery","Discovery Sport","Freelander","Range Rover","Range Rover Evoque","Range Rover Sport","Range Rover Velar"],
  "Lexus":        ["LS 430"],
  "Mahindra":     ["KUV 100","Scorpio Pick-up DC","Scorpio SUV","XUV 300"],
  "Maserati":     ["Ghibli"],
  "Mazda":        ["2","2 Sedan","3","3 sedan","6","B series","CX-3","CX-5","CX-7","CX-9"],
  "Mercedes-Benz":["250","AMG GT","CLA","CLS","Classe A","Classe A Berline","Classe B","Classe C","Classe E","Classe G","Classe GL","Classe S","Classe X","EQA","EQB","EQS Berline","GLA","GLB","GLC","GLE","GLK","ML"],
  "MG":           ["3","5","6","GS","GT","HS","Marvel R","One","ZS","e-HS"],
  "Mini":         ["Cooper 3 portes","Cooper 5 portes","Cooper Cabriolet","Cooper S","Countryman"],
  "Mitsubishi":   ["L200 Double Cabine","L200 Sportero","Pajero","Pajero Sport","Space Star"],
  "Nissan":       ["Altima","Juke","Micra","Navara","Patrol","Qashqai","X-trail"],
  "Opel":         ["Astra","Calibra","Combo Cargo","Corsa","Grandland","Insignia","Mokka"],
  "Peugeot":      ["106","2008","208","3008","301","304","306","308","308 GT","4008","407","5008","504","508","806","Boxer","E-208","Expert","Expert Combi","Landtrek Double Cabine","Landtrek Simple Cabine","Partner","RCZ","Rifter"],
  "Porsche":      ["Cayenne","Cayman","Macan","Panamera"],
  "Renault":      ["Captur","Clio","Duster","Espace","Express Van","Fluence","Kadjar","Koleos","Kwid Populaire","Laguna","Megane","Megane Sedan","Modus","Symbol","Trafic","Velsatis"],
  "Seat":         ["Arona","Ateca","Ibiza","Leon","Leon SC","Tarraco"],
  "Skoda":        ["Fabia","Kamiq","Karoq","Kodiaq","Octavia","Rapid","Scala","Superb","Yeti"],
  "Smart":        ["ForTwo"],
  "Ssangyong":    ["Actyon Sports","Chairman","Korando","Kyron","Musso","Rexton","Tivoli"],
  "Suzuki":       ["Baleno","Celerio","Ciaz","Dzire","Ertiga","Grand Vitara","Jimny 3 portes","Jimny 5 portes","S-Presso","Swift","Vitara"],
  "Toyota":       ["Agya","Corolla","FJ Cruiser","GT86","Hilux Double Cabine","Land Cruiser","Prado","RAV 4","Yaris","Yaris Sedan"],
  "Volkswagen":   ["Amarok","Caddy","Caddy Cargo","Eos","Golf 6","Golf 7","Golf 8","Golf Plus","Jetta","New Beetle","Passat","Passat CC","Polo","Polo Sedan","T-Cross","T-roc","Taigo","Tiguan","Touareg","Virtus"],
  "Volvo":        ["EX30","XC40","XC60"],
  "Wallyscar":    ["619","719"],
};

const MARQUES       = Object.keys(MARQUES_MODELES).sort();
const ENERGIES      = ["Essence","Diesel","Hybride","Electrique"];
const BOITES        = ["Manuelle","Automatique"];
const TRANSMISSIONS = ["Traction","Propulsion","Intégrale"];
const CARROSSERIES  = ["Berline","SUV","Citadine","Coupé","Cabriolet","Monospace","Break","Pick-up"];
const GOUVERNORATS  = [
  "Tunis","Ariana","Ben Arous","Manouba","Nabeul","Zaghouan","Bizerte","Béja",
  "Jendouba","Kef","Siliana","Sousse","Monastir","Mahdia","Sfax","Kairouan",
  "Kasserine","Sidi Bouzid","Gabès","Médenine","Tataouine","Gafsa","Tozeur","Kébili",
];
const COULEURS_EXT = ["Blanc","Noir","Gris","Bleu","Rouge","Vert","Beige","Marron","Orange","Jaune","Aubergine","Autre"];
const COULEURS_INT = ["Noir","Beige","Gris","Marron","Rouge","Autre"];
const SELLERIES    = ["Tissu","Cuir","Similicuir","Alcantara"];

// ─── Hook Historique ──────────────────────────────────────────────────
const STORAGE_KEY = "car_estimation_history";
const MAX_HISTORY = 50;

function useEstimationHistory() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setHistory(JSON.parse(stored));
    } catch (_) {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (_) {}
  }, [history]);

  const addEstimation = useCallback((formData, price) => {
    const entry = {
      id:        Date.now().toString(),
      timestamp: new Date().toISOString(),
      formData:  { ...formData },
      price,
    };
    setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY));
    return entry;
  }, []);

  const removeEstimation = useCallback((id) => {
    setHistory((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  return { history, addEstimation, removeEstimation, clearHistory };
}

// ─── API ──────────────────────────────────────────────────────────────
const predictPrice = async (formData) => {
  const payload = {
    Marque:             formData.Marque,
    Kilometrage:        parseFloat(formData.Kilometrage),
    Energie:            formData.Energie,
    Boite_vitesse:      formData.Boite_vitesse,
    Puissance_fiscale:  parseInt(formData.Puissance_fiscale),
    Puissance_ch:       formData.Puissance_ch ? parseInt(formData.Puissance_ch) : null,
    Transmission:       formData.Transmission,
    Carrosserie:        formData.Carrosserie,
    Proprietaires:      parseInt(formData.Proprietaires),
    Gouvernorat:        formData.Gouvernorat,
    Couleur_exterieure: formData.Couleur_exterieure || null,
    Couleur_interieure: formData.Couleur_interieure || null,
    Sellerie:           formData.Sellerie || null,
    Nombre_places:      formData.Nombre_places ? parseInt(formData.Nombre_places) : null,
    Nombre_portes:      formData.Nombre_portes ? parseInt(formData.Nombre_portes) : null,
    Cylindree:          formData.Cylindree ? parseFloat(formData.Cylindree) : null,
    age_voiture:        formData.age_voiture ? parseInt(formData.age_voiture) : null,
  };
  const response = await axios.post("http://localhost:8000/predict", payload, {
    headers: { "Content-Type": "application/json" },
  });
  return response.data;
};

// ─── Field ────────────────────────────────────────────────────────────
function Field({ label, required, error, children }) {
  return (
    <div>
      <label className="text-xs text-muted uppercase tracking-wider block mb-1">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
}

const selectClass = "w-full bg-darker border border-border text-white text-sm px-3 py-2.5 rounded-xl outline-none focus:border-primary transition";
const inputClass  = "w-full bg-darker border border-border text-white text-sm px-3 py-2.5 rounded-xl outline-none focus:border-primary transition";
const errorClass  = "border-red-500";

function formatDate(iso) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }),
    time: d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
  };
}

// ─── Carte d'historique ───────────────────────────────────────────────
function HistoryCard({ entry, onReuse, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const { date, time } = formatDate(entry.timestamp);
  const { formData, price } = entry;

  return (
    <div className="bg-darker border border-border rounded-xl overflow-hidden transition hover:border-primary/40">
      <button
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 text-left gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl shrink-0">🚗</span>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">
              {formData.Marque} · {formData.Carrosserie}
            </p>
            <p className="text-muted text-xs">
              {formData.age_voiture} ans · {parseInt(formData.Kilometrage).toLocaleString("fr-TN")} km
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <p className="text-primary font-black text-base leading-none">
              {Math.round(price).toLocaleString("fr-TN")}
            </p>
            <p className="text-muted text-xs">TND</p>
          </div>
          <ChevronDown
            size={16}
            className="text-muted transition-transform duration-300"
            style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }}
          />
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-border/50 pt-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Énergie",         formData.Energie],
              ["Boîte",           formData.Boite_vitesse],
              ["Transmission",    formData.Transmission],
              ["Puissance fisc.", formData.Puissance_fiscale ? `${formData.Puissance_fiscale} CV` : null],
              ["Puissance",       formData.Puissance_ch ? `${formData.Puissance_ch} ch` : null],
              ["Gouvernorat",     formData.Gouvernorat],
              ["Propriétaires",   formData.Proprietaires],
              ["Sellerie",        formData.Sellerie],
            ]
              .filter(([, v]) => v)
              .map(([label, value]) => (
                <div key={label} className="bg-card rounded-lg px-3 py-2">
                  <p className="text-muted text-xs uppercase tracking-wide">{label}</p>
                  <p className="text-white text-sm font-medium">{value}</p>
                </div>
              ))}
          </div>
          <p className="text-muted text-xs flex items-center gap-1">
            <Clock size={11} /> {date} à {time}
          </p>
          <div className="flex gap-2">
            <button
              onClick={() => onReuse(formData)}
              className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary rounded-lg transition"
            >
              <RotateCcw size={13} /> Réutiliser
            </button>
            <button
              onClick={() => onDelete(entry.id)}
              className="px-3 py-2 text-xs bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg transition"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Panneau Historique ───────────────────────────────────────────────
function HistoryPanel({ history, onReuse, onDelete, onClear }) {
  const [open, setOpen]     = useState(false);
  const [search, setSearch] = useState("");

  const filtered = history.filter((e) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      (e.formData.Marque      ?? "").toLowerCase().includes(q) ||
      (e.formData.Carrosserie ?? "").toLowerCase().includes(q) ||
      (e.formData.Gouvernorat ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-1/2 right-0 -translate-y-1/2 z-40 flex flex-col items-center gap-1.5 py-4 px-3 bg-card border border-border border-r-0 rounded-l-xl hover:border-primary/50 transition group"
        title="Historique des estimations"
      >
        <Clock size={18} className="text-muted group-hover:text-primary transition" />
        {history.length > 0 && (
          <span className="bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {history.length > 9 ? "9+" : history.length}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      )}

      <div
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col bg-card border-l border-border"
        style={{
          width:      "min(420px, 95vw)",
          transform:  open ? "translateX(0)" : "translateX(110%)",
          transition: "transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
          boxShadow:  "-16px 0 48px rgba(0,0,0,0.5)",
        }}
      >
        <div className="flex items-start justify-between p-5 border-b border-border shrink-0">
          <div>
            <h2 className="text-white font-black text-lg flex items-center gap-2">
              <Clock size={18} className="text-primary" /> Historique
            </h2>
            <p className="text-muted text-xs mt-1">
              {history.length} estimation{history.length !== 1 ? "s" : ""} sauvegardée{history.length !== 1 ? "s" : ""}
            </p>
          </div>
          <div className="flex gap-2">
            {history.length > 0 && (
              <button onClick={onClear} className="text-xs px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg transition font-semibold">
                Tout vider
              </button>
            )}
            <button onClick={() => setOpen(false)} className="p-1.5 bg-darker border border-border rounded-lg text-muted hover:text-white transition">
              <X size={16} />
            </button>
          </div>
        </div>

        {history.length > 0 && (
          <div className="px-4 py-3 border-b border-border shrink-0">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                className="w-full bg-darker border border-border text-white text-sm pl-9 pr-3 py-2 rounded-xl outline-none focus:border-primary transition"
                placeholder="Rechercher marque, carrosserie..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center pb-10">
              <BarChart2 size={48} className="text-muted opacity-20" />
              <p className="text-white font-semibold">Aucune estimation</p>
              <p className="text-muted text-sm max-w-xs">Faites une estimation pour la retrouver ici automatiquement.</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-muted text-sm">Aucun résultat pour « {search} »</p>
            </div>
          ) : (
            filtered.map((entry) => (
              <HistoryCard
                key={entry.id}
                entry={entry}
                onReuse={(data) => { onReuse(data); setOpen(false); }}
                onDelete={onDelete}
              />
            ))
          )}
        </div>
      </div>
    </>
  );
}

// ─── Page principale ──────────────────────────────────────────────────
export default function Prediction() {
  const { history, addEstimation, removeEstimation, clearHistory } = useEstimationHistory();

  const emptyForm = {
    Marque: "", Modele: "", Kilometrage: "", Energie: "", Boite_vitesse: "",
    Puissance_fiscale: "", Puissance_ch: "", Transmission: "", Carrosserie: "",
    Proprietaires: "", Gouvernorat: "", Couleur_exterieure: "", Couleur_interieure: "",
    Sellerie: "", Nombre_places: "", Nombre_portes: "", Cylindree: "", age_voiture: "",
  };

  const [form, setForm]         = useState(emptyForm);
  const [result, setResult]     = useState(null);
  const [loading, setLoading]   = useState(false);
  const [errors, setErrors]     = useState({});
  const [apiError, setApiError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // ✅ Modèles selon la marque
  const modelesDisponibles = form.Marque ? (MARQUES_MODELES[form.Marque] || []) : [];

  const handleMarqueChange = (val) => {
    setForm((f) => ({ ...f, Marque: val, Modele: "" }));
  };

  const handleReuse = (formData) => {
    setForm({ ...emptyForm, ...formData });
    setResult(null);
    setErrors({});
    setApiError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = () => {
    const e = {};
    if (!form.Marque)            e.Marque            = "Requis";
    if (!form.Kilometrage)       e.Kilometrage       = "Requis";
    if (!form.Energie)           e.Energie           = "Requis";
    if (!form.Boite_vitesse)     e.Boite_vitesse     = "Requis";
    if (!form.Puissance_fiscale) e.Puissance_fiscale = "Requis";
    if (!form.Transmission)      e.Transmission      = "Requis";
    if (!form.Carrosserie)       e.Carrosserie       = "Requis";
    if (!form.Gouvernorat)       e.Gouvernorat       = "Requis";
    if (!form.Proprietaires)     e.Proprietaires     = "Requis";
    if (!form.age_voiture)       e.age_voiture       = "Requis";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    if (Object.keys(e).length) { setErrors(e); return; }
    setErrors({});
    setApiError(null);
    setLoading(true);
    try {
      const data  = await predictPrice(form);
      const price = data.predicted_price;
      const resultData = {
        price,
        low:  Math.round(price * 0.88),
        high: Math.round(price * 1.12),
        chartData: [
          { name: "Bas",    value: Math.round(price * 0.85) },
          { name: "Estimé", value: price },
          { name: "Haut",   value: Math.round(price * 1.15) },
        ],
      };
      setResult(resultData);
      addEstimation(form, price);
    } catch (error) {
      if (error.response) setApiError(`Erreur serveur: ${error.response.data.detail}`);
      else setApiError("Impossible de contacter le serveur. Vérifiez que FastAPI tourne sur http://localhost:8000");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">

      {/* En-tête */}
      <div className="text-center mb-12">
        <span className="text-primary text-xs uppercase tracking-widest">Intelligence Artificielle</span>
        <h1 className="text-4xl font-black mt-2">
          Estimation du <span className="text-primary">Prix</span>
        </h1>
        <p className="text-muted mt-3 max-w-xl mx-auto">
          Renseignez les caractéristiques de votre véhicule pour obtenir une estimation instantanée par notre modèle ML.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">

        {/* ── Formulaire ── */}
        <div className="space-y-6">

          {/* ── Section 1 : Informations principales ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">
              Informations principales
            </h3>
            <div className="grid grid-cols-2 gap-4">

              {/* ✅ Marque */}
              <Field label="Marque" required error={errors.Marque}>
                <select
                  value={form.Marque}
                  onChange={(e) => handleMarqueChange(e.target.value)}
                  className={`${selectClass} ${errors.Marque ? errorClass : ""}`}
                >
                  <option value="">Sélectionner...</option>
                  {MARQUES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>

              {/* ✅ Modèle — dépend de la marque */}
              <Field label="Modèle">
                <select
                  value={form.Modele}
                  onChange={(e) => set("Modele", e.target.value)}
                  className={selectClass}
                  disabled={!form.Marque}
                >
                  <option value="">
                    {form.Marque ? "Sélectionner..." : "Choisir une marque d'abord"}
                  </option>
                  {modelesDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>

              <Field label="Carrosserie" required error={errors.Carrosserie}>
                <select value={form.Carrosserie} onChange={(e) => set("Carrosserie", e.target.value)} className={`${selectClass} ${errors.Carrosserie ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {CARROSSERIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>

              <Field label="Gouvernorat" required error={errors.Gouvernorat}>
                <select value={form.Gouvernorat} onChange={(e) => set("Gouvernorat", e.target.value)} className={`${selectClass} ${errors.Gouvernorat ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {GOUVERNORATS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </Field>

              <Field label="Âge du véhicule (ans)" required error={errors.age_voiture}>
                <input type="number" placeholder="Ex: 5" value={form.age_voiture} onChange={(e) => set("age_voiture", e.target.value)} className={`${inputClass} ${errors.age_voiture ? errorClass : ""}`} />
              </Field>

              <Field label="Kilométrage (km)" required error={errors.Kilometrage}>
                <input type="number" placeholder="Ex: 85000" value={form.Kilometrage} onChange={(e) => set("Kilometrage", e.target.value)} className={`${inputClass} ${errors.Kilometrage ? errorClass : ""}`} />
              </Field>

              <Field label="Nb. propriétaires" required error={errors.Proprietaires}>
                <input type="number" placeholder="Ex: 1" value={form.Proprietaires} onChange={(e) => set("Proprietaires", e.target.value)} className={`${inputClass} ${errors.Proprietaires ? errorClass : ""}`} />
              </Field>

            </div>
          </div>

          {/* ── Section 2 : Motorisation ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Motorisation</h3>
            <div className="grid grid-cols-2 gap-4">

              <Field label="Type d'énergie" required error={errors.Energie}>
                <select value={form.Energie} onChange={(e) => set("Energie", e.target.value)} className={`${selectClass} ${errors.Energie ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {ENERGIES.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </Field>

              <Field label="Boîte de vitesses" required error={errors.Boite_vitesse}>
                <select value={form.Boite_vitesse} onChange={(e) => set("Boite_vitesse", e.target.value)} className={`${selectClass} ${errors.Boite_vitesse ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {BOITES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </Field>

              <Field label="Transmission" required error={errors.Transmission}>
                <select value={form.Transmission} onChange={(e) => set("Transmission", e.target.value)} className={`${selectClass} ${errors.Transmission ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>

              <Field label="Puissance fiscale (CV)" required error={errors.Puissance_fiscale}>
                <input type="number" placeholder="Ex: 7" value={form.Puissance_fiscale} onChange={(e) => set("Puissance_fiscale", e.target.value)} className={`${inputClass} ${errors.Puissance_fiscale ? errorClass : ""}`} />
              </Field>

              <Field label="Puissance (ch)">
                <input type="number" placeholder="Ex: 130" value={form.Puissance_ch} onChange={(e) => set("Puissance_ch", e.target.value)} className={inputClass} />
              </Field>

              <Field label="Cylindrée (cc)">
                <input type="number" placeholder="Ex: 1600" value={form.Cylindree} onChange={(e) => set("Cylindree", e.target.value)} className={inputClass} />
              </Field>

            </div>
          </div>

          {/* ── Section 3 : Équipement ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Équipement</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nombre de places">
                <input type="number" placeholder="Ex: 5" value={form.Nombre_places} onChange={(e) => set("Nombre_places", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Nombre de portes">
                <input type="number" placeholder="Ex: 5" value={form.Nombre_portes} onChange={(e) => set("Nombre_portes", e.target.value)} className={inputClass} />
              </Field>
            </div>
          </div>

          {/* ── Section 4 : Couleurs & Sellerie ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Couleurs & Sellerie</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Couleur extérieure">
                <select value={form.Couleur_exterieure} onChange={(e) => set("Couleur_exterieure", e.target.value)} className={selectClass}>
                  <option value="">Sélectionner...</option>
                  {COULEURS_EXT.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Couleur intérieure">
                <select value={form.Couleur_interieure} onChange={(e) => set("Couleur_interieure", e.target.value)} className={selectClass}>
                  <option value="">Sélectionner...</option>
                  {COULEURS_INT.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>
              <Field label="Sellerie">
                <select value={form.Sellerie} onChange={(e) => set("Sellerie", e.target.value)} className={selectClass}>
                  <option value="">Sélectionner...</option>
                  {SELLERIES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </Field>
            </div>
          </div>

          {/* Erreur API */}
          {apiError && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex gap-3">
              <AlertCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
              <p className="text-red-400 text-sm">{apiError}</p>
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full py-4 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm uppercase tracking-wider"
          >
            {loading ? (
              <><span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> Analyse en cours...</>
            ) : (
              <><TrendingUp size={18} /> Estimer le prix</>
            )}
          </button>
        </div>

        {/* ── Résultats ── */}
        <div className="lg:sticky lg:top-24 h-fit space-y-6">
          {result ? (
            <>
              <div className="bg-card border-2 border-primary/50 rounded-2xl p-8 text-center">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <CheckCircle size={18} className="text-green-400" />
                  <p className="text-muted text-sm uppercase tracking-wider">Prix estimé</p>
                </div>
                <p className="text-6xl font-black text-primary">
                  {Math.round(result.price).toLocaleString("fr-TN")}
                </p>
                <p className="text-white font-semibold mt-1">TND</p>
                <div className="mt-4 flex justify-center gap-6 text-sm">
                  <div>
                    <p className="text-muted text-xs">Minimum</p>
                    <p className="font-semibold text-green-400">{result.low.toLocaleString("fr-TN")} TND</p>
                  </div>
                  <div className="border-l border-border" />
                  <div>
                    <p className="text-muted text-xs">Maximum</p>
                    <p className="font-semibold text-yellow-400">{result.high.toLocaleString("fr-TN")} TND</p>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted">Fourchette de prix</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={result.chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} />
                    <YAxis stroke="#888" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} />
                    <Tooltip
                      formatter={(v) => [`${Math.round(v).toLocaleString("fr-TN")} TND`]}
                      contentStyle={{ background: "#1A1A1A", border: "1px solid #2A2A2A", borderRadius: 8 }}
                    />
                    <Bar dataKey="value" fill="#E63946" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted">Récapitulatif</h3>
                <div className="space-y-2">
                  {[
                    ["Marque",        form.Marque],
                    ["Modèle",        form.Modele],
                    ["Carrosserie",   form.Carrosserie],
                    ["Kilométrage",   `${parseInt(form.Kilometrage).toLocaleString("fr-TN")} km`],
                    ["Âge",           `${form.age_voiture} ans`],
                    ["Énergie",       form.Energie],
                    ["Boîte",         form.Boite_vitesse],
                    ["Transmission",  form.Transmission],
                    ["Gouvernorat",   form.Gouvernorat],
                    ["Puissance",     form.Puissance_ch ? `${form.Puissance_ch} ch` : null],
                    ["Propriétaires", form.Proprietaires],
                  ]
                    .filter(([, v]) => v)
                    .map(([k, v]) => (
                      <div key={k} className="flex justify-between text-sm border-b border-border/50 pb-2">
                        <span className="text-muted">{k}</span>
                        <span className="font-medium">{v}</span>
                      </div>
                    ))}
                </div>
              </div>

              <div className="bg-card border border-border rounded-2xl p-5 flex gap-3">
                <AlertCircle size={18} className="text-yellow-500 shrink-0 mt-0.5" />
                <p className="text-muted text-xs">
                  Prix prédit par le modèle ML basé sur les données du marché tunisien.
                  La fourchette représente ±12% autour du prix estimé.
                </p>
              </div>
            </>
          ) : (
            <div className="bg-card border border-border rounded-2xl p-12 flex items-center justify-center text-center min-h-96">
              <div>
                <BarChart2 size={56} className="text-muted mx-auto mb-4 opacity-30" />
                <p className="font-semibold mb-2">Prêt pour l'estimation</p>
                <p className="text-muted text-sm">Remplissez le formulaire à gauche et cliquez sur "Estimer le prix".</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Panneau Historique flottant ── */}
      <HistoryPanel
        history={history}
        onReuse={handleReuse}
        onDelete={removeEstimation}
        onClear={clearHistory}
      />
    </div>
  );
}
