import { useState, useEffect, useCallback, useRef } from "react";
import {
  BarChart2, TrendingUp, AlertCircle, CheckCircle,
  Clock, ChevronDown, Trash2, RotateCcw, X, Search,
  Camera, Upload, Sparkles, Loader2, ImageIcon, CheckCheck,
  Tag, FileText, MapPin, Phone, Plus, ShoppingBag, Star,
  ArrowRight, ImagePlus, XCircle
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid,
} from "recharts";
import axios from "axios";

const API_BASE = "https://tricky-suspense-refurnish.ngrok-free.dev";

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
    const entry = { id: Date.now().toString(), timestamp: new Date().toISOString(), formData: { ...formData }, price };
    setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY));
    return entry;
  }, []);

  const removeEstimation = useCallback((id) => setHistory((prev) => prev.filter((e) => e.id !== id)), []);
  const clearHistory = useCallback(() => { setHistory([]); localStorage.removeItem(STORAGE_KEY); }, []);

  return { history, addEstimation, removeEstimation, clearHistory };
}

// ─── API ──────────────────────────────────────────────────────────────
const predictPrice = async (formData) => {
  const payload = {
    Marque: formData.Marque, Kilometrage: parseFloat(formData.Kilometrage),
    Energie: formData.Energie, Boite_vitesse: formData.Boite_vitesse,
    Puissance_fiscale: parseInt(formData.Puissance_fiscale),
    Puissance_ch: formData.Puissance_ch ? parseInt(formData.Puissance_ch) : null,
    Transmission: formData.Transmission, Carrosserie: formData.Carrosserie,
    Proprietaires: parseInt(formData.Proprietaires), Gouvernorat: formData.Gouvernorat,
    Couleur_exterieure: formData.Couleur_exterieure || null, Couleur_interieure: formData.Couleur_interieure || null,
    Sellerie: formData.Sellerie || null, Nombre_places: formData.Nombre_places ? parseInt(formData.Nombre_places) : null,
    Nombre_portes: formData.Nombre_portes ? parseInt(formData.Nombre_portes) : null,
    Cylindree: formData.Cylindree ? parseFloat(formData.Cylindree) : null,
    age_voiture: formData.age_voiture ? parseInt(formData.age_voiture) : null,
  };
  const response = await axios.post(`${API_BASE}/predict`, payload, { headers: { "Content-Type": "application/json" } });
  return response.data;
};

const analyzeCarImage = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  const response = await axios.post(`${API_BASE}/analyze-car-image`, formData, { headers: { "Content-Type": "multipart/form-data" } });
  return response.data; // { marque, modele, annee }
};

const autofillFromQuery = async (query, history = []) => {
  const response = await axios.post(`${API_BASE}/autofill`, { query, history }, { headers: { "Content-Type": "application/json" } });
  return response.data;
};

const getToken = () => localStorage.getItem("token") || localStorage.getItem("access_token") || "";

const uploadImage = async (file) => {
  const fd = new FormData();
  fd.append("file", file);
  const response = await axios.post(`${API_BASE}/upload-image`, fd, {
    headers: { "Content-Type": "multipart/form-data", Authorization: `Bearer ${getToken()}` },
  });
  return response.data; // { image_url, filename }
};

const publishCar = async (carData) => {
  const response = await axios.post(`${API_BASE}/cars`, carData, {
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
  });
  return response.data;
};

// ─── Modal Publier Annonce ────────────────────────────────────────────
function PublishModal({ open, onClose, form: carForm, estimatedPrice }) {
  const photoInputRef = useRef(null);
  const [prix, setPrix]                     = useState("");
  const [description, setDescription]       = useState("");
  const [photos, setPhotos]                 = useState([]);
  const [publishing, setPublishing]         = useState(false);
  const [publishError, setPublishError]     = useState(null);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [priceMode, setPriceMode]           = useState("estimated");

  useEffect(() => {
    if (priceMode === "estimated" && estimatedPrice) setPrix(String(Math.round(estimatedPrice)));
  }, [priceMode, estimatedPrice]);

  useEffect(() => {
    if (open) {
      setPrix(estimatedPrice ? String(Math.round(estimatedPrice)) : "");
      setPriceMode("estimated");
      setDescription("");
      setPhotos([]);
      setPublishing(false);
      setPublishError(null);
      setPublishSuccess(false);
    }
  }, [open, estimatedPrice]);

  const handlePhotos = async (files) => {
    const newPhotos = Array.from(files).slice(0, 8 - photos.length).map((file) => ({
      id: Math.random().toString(36).slice(2),
      file, preview: URL.createObjectURL(file), url: null, uploading: true, error: null,
    }));
    setPhotos((prev) => [...prev, ...newPhotos]);
    for (const photo of newPhotos) {
      try {
        const result = await uploadImage(photo.file);
        setPhotos((prev) => prev.map((p) => p.id === photo.id ? { ...p, uploading: false, url: result.image_url } : p));
      } catch {
        setPhotos((prev) => prev.map((p) => p.id === photo.id ? { ...p, uploading: false, error: "Échec upload" } : p));
      }
    }
  };

  const removePhoto = (id) => setPhotos((prev) => prev.filter((p) => p.id !== id));

  const handlePublish = async () => {
    if (!prix) { setPublishError("Le prix est requis."); return; }
    if (photos.some((p) => p.uploading)) { setPublishError("Attendez la fin de l'upload des photos."); return; }
    setPublishError(null);
    setPublishing(true);
    try {
      const uploadedPhotos = photos.filter((p) => p.url);
      await publishCar({
        marque: carForm.Marque, modele: carForm.Modele || null,
        kilometrage: parseFloat(carForm.Kilometrage) || 0,
        energie: carForm.Energie, boite_vitesse: carForm.Boite_vitesse,
        puissance_fiscale: carForm.Puissance_fiscale ? parseInt(carForm.Puissance_fiscale) : null,
        puissance_ch: carForm.Puissance_ch ? parseInt(carForm.Puissance_ch) : null,
        carrosserie: carForm.Carrosserie, gouvernorat: carForm.Gouvernorat,
        couleur_exterieure: carForm.Couleur_exterieure || null,
        couleur_interieure: carForm.Couleur_interieure || null,
        sellerie: carForm.Sellerie || null,
        nombre_places: carForm.Nombre_places ? parseInt(carForm.Nombre_places) : null,
        nombre_portes: carForm.Nombre_portes ? parseInt(carForm.Nombre_portes) : null,
        cylindree: carForm.Cylindree ? parseFloat(carForm.Cylindree) : null,
        age_voiture: carForm.age_voiture ? parseInt(carForm.age_voiture) : null,
        prix: parseFloat(prix), description: description || null,
        image_url: uploadedPhotos[0]?.url || null,
        images: JSON.stringify(uploadedPhotos.map((p) => p.url)),
      });
      setPublishSuccess(true);
    } catch (err) {
      setPublishError(err.response?.data?.detail || "Erreur lors de la publication.");
    } finally {
      setPublishing(false);
    }
  };

  if (!open) return null;

  const uploadedCount = photos.filter((p) => p.url).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={!publishing ? onClose : undefined} />
      <div className="relative bg-card border border-border rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl" style={{ animation: "modalIn 0.25s ease" }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border shrink-0">
          <div>
            <h2 className="text-white font-black text-xl flex items-center gap-2">
              <ShoppingBag size={20} className="text-primary" /> Publier l'annonce
            </h2>
            <p className="text-muted text-xs mt-0.5">
              {carForm.Marque} {carForm.Modele} · {carForm.age_voiture} ans · {parseInt(carForm.Kilometrage || 0).toLocaleString("fr-TN")} km
            </p>
          </div>
          <button onClick={onClose} disabled={publishing} className="p-2 bg-darker border border-border rounded-xl text-muted hover:text-white transition disabled:opacity-40">
            <X size={18} />
          </button>
        </div>

        {publishSuccess ? (
          <div className="flex flex-col items-center justify-center py-16 px-8 text-center gap-4">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center">
              <CheckCircle size={32} className="text-green-400" />
            </div>
            <div>
              <p className="text-white font-black text-xl">Annonce publiée !</p>
              <p className="text-muted text-sm mt-1">Votre voiture est maintenant visible par les acheteurs.</p>
            </div>
            <button onClick={onClose} className="mt-2 px-6 py-2.5 bg-primary hover:bg-red-700 text-white font-bold rounded-xl text-sm transition">Fermer</button>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">

            {/* Prix */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-2">Prix de vente (TND) <span className="text-primary">*</span></label>
              <div className="flex gap-2 mb-3">
                <button onClick={() => setPriceMode("estimated")}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition flex items-center justify-center gap-1.5
                    ${priceMode === "estimated" ? "bg-primary/10 border-primary/50 text-primary" : "bg-darker border-border text-muted hover:text-white"}`}>
                  <Sparkles size={12} /> Prix estimé par IA
                </button>
                <button onClick={() => { setPriceMode("custom"); setPrix(""); }}
                  className={`flex-1 py-2 text-xs font-semibold rounded-xl border transition
                    ${priceMode === "custom" ? "bg-primary/10 border-primary/50 text-primary" : "bg-darker border-border text-muted hover:text-white"}`}>
                  Saisir mon prix
                </button>
              </div>
              <div className="relative">
                <input type="number" value={prix} onChange={(e) => setPrix(e.target.value)}
                  readOnly={priceMode === "estimated"} placeholder="Ex: 35000"
                  className={`w-full bg-darker border text-lg font-bold px-4 py-3 rounded-xl outline-none transition pr-16
                    ${priceMode === "estimated" ? "border-primary/40 text-primary cursor-default" : "border-border text-white focus:border-primary"}`} />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted text-sm font-semibold">TND</span>
              </div>
              {priceMode === "estimated" && estimatedPrice && (
                <p className="text-xs text-muted mt-1.5 flex items-center gap-1">
                  <Sparkles size={10} className="text-primary" /> Basé sur l'estimation IA · passez en "Saisir mon prix" pour modifier
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-2">Description</label>
              <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)}
                placeholder="Décrivez l'état du véhicule, les options, l'historique d'entretien…"
                className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition resize-none" />
              <p className="text-muted text-xs mt-1 text-right">{description.length}/1000</p>
            </div>

            {/* Photos */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-2">Photos ({photos.length}/8)</label>
              <input ref={photoInputRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => handlePhotos(e.target.files)} />
              <div className="grid grid-cols-4 gap-2">
                {photos.map((photo) => (
                  <div key={photo.id} className="relative aspect-square rounded-xl overflow-hidden bg-darker border border-border">
                    <img src={photo.preview} alt="" className="w-full h-full object-cover" />
                    {photo.uploading && (
                      <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><Loader2 size={18} className="text-white animate-spin" /></div>
                    )}
                    {photo.error && (
                      <div className="absolute inset-0 bg-red-900/60 flex items-center justify-center"><AlertCircle size={16} className="text-red-300" /></div>
                    )}
                    {photo.url && (
                      <div className="absolute top-1 left-1 bg-green-500 rounded-full p-0.5"><CheckCircle size={9} className="text-white" /></div>
                    )}
                    <button onClick={() => removePhoto(photo.id)} className="absolute top-1 right-1 bg-black/70 hover:bg-red-500/80 rounded-full p-0.5 transition">
                      <X size={10} className="text-white" />
                    </button>
                  </div>
                ))}
                {photos.length < 8 && (
                  <button onClick={() => photoInputRef.current?.click()}
                    className="aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/50 bg-darker hover:bg-primary/5 flex flex-col items-center justify-center gap-1 transition group">
                    <Plus size={18} className="text-muted group-hover:text-primary transition" />
                    <span className="text-muted text-xs group-hover:text-primary transition">Photo</span>
                  </button>
                )}
              </div>
              {photos.length > 0 && (
                <p className="text-muted text-xs mt-2">
                  {uploadedCount}/{photos.length} uploadée{uploadedCount > 1 ? "s" : ""}
                  {photos.some((p) => p.uploading) && <span className="ml-1 text-primary animate-pulse">· Upload en cours…</span>}
                </p>
              )}
            </div>

            {/* Récap */}
            <div className="bg-darker border border-border rounded-xl p-4">
              <p className="text-xs text-muted uppercase tracking-wider mb-3">Récapitulatif du véhicule</p>
              <div className="grid grid-cols-3 gap-2 text-xs">
                {[
                  ["Marque", carForm.Marque], ["Modèle", carForm.Modele || "—"], ["Carrosserie", carForm.Carrosserie],
                  ["Énergie", carForm.Energie], ["Boîte", carForm.Boite_vitesse], ["Transmission", carForm.Transmission],
                  ["Âge", carForm.age_voiture ? `${carForm.age_voiture} ans` : "—"],
                  ["Kilométrage", carForm.Kilometrage ? `${parseInt(carForm.Kilometrage).toLocaleString("fr-TN")} km` : "—"],
                  ["Gouvernorat", carForm.Gouvernorat],
                ].map(([k, v]) => (
                  <div key={k} className="bg-card rounded-lg px-2.5 py-2">
                    <p className="text-muted">{k}</p>
                    <p className="text-white font-semibold truncate">{v}</p>
                  </div>
                ))}
              </div>
            </div>

            {publishError && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 flex gap-2 text-sm text-red-400">
                <AlertCircle size={16} className="shrink-0 mt-0.5" /> {publishError}
              </div>
            )}
          </div>
        )}

        {!publishSuccess && (
          <div className="px-6 py-4 border-t border-border shrink-0 flex gap-3">
            <button onClick={onClose} disabled={publishing}
              className="flex-1 py-3 border border-border text-muted hover:text-white hover:border-white/20 rounded-xl text-sm font-semibold transition disabled:opacity-40">
              Annuler
            </button>
            <button onClick={handlePublish} disabled={publishing || !prix}
              className="flex-1 py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl text-sm transition disabled:opacity-50 flex items-center justify-center gap-2">
              {publishing
                ? <><Loader2 size={15} className="animate-spin" /> Publication…</>
                : <><ArrowRight size={15} /> Publier l'annonce</>}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Mapping autofill → form ──────────────────────────────────────────
const AUTOFILL_MAP = {
  Energie:            "Energie",
  Boite_vitesse:      "Boite_vitesse",
  Transmission:       "Transmission",
  Carrosserie:        "Carrosserie",
  Puissance_fiscale:  "Puissance_fiscale",
  Puissance_ch:       "Puissance_ch",
  Nombre_places:      "Nombre_places",
  Nombre_portes:      "Nombre_portes",
  Cylindree:          "Cylindree",
  age_voiture:        "age_voiture",
};

// ─── PhotoAutofill Component ──────────────────────────────────────────
function PhotoAutofill({ onAutofilled }) {
  const fileInputRef = useRef(null);
  const [step, setStep] = useState("idle"); // idle | analyzing | autofilling | done | error
  const [preview, setPreview] = useState(null);
  const [identified, setIdentified] = useState(null); // { marque, modele, annee }
  const [errorMsg, setErrorMsg] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const reset = () => {
    setStep("idle");
    setPreview(null);
    setIdentified(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const processFile = async (file) => {
    if (!file || !file.type.startsWith("image/")) return;

    // Preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    // Étape 1 : analyser l'image
    setStep("analyzing");
    setErrorMsg(null);
    try {
      const imageResult = await analyzeCarImage(file);
      const { marque, modele, annee } = imageResult;
      setIdentified({ marque, modele, annee });

      // Étape 2 : autofill depuis marque + modèle
      setStep("autofilling");
      const query = `${marque}${modele ? " " + modele : ""}${annee ? " " + annee : ""}`;
      const autofillResult = await autofillFromQuery(query);

      // Construire les données du formulaire
      const updates = { Marque: marque, Modele: modele || "" };
      Object.entries(AUTOFILL_MAP).forEach(([key, formKey]) => {
        if (autofillResult[key] != null) updates[formKey] = String(autofillResult[key]);
      });
      if (annee) {
        updates.age_voiture = String(new Date().getFullYear() - annee);
      }

      setStep("done");
      onAutofilled(updates, autofillResult.message);
    } catch (err) {
      setStep("error");
      setErrorMsg(err.response?.data?.detail || "Erreur lors de l'analyse de l'image.");
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  const statusConfig = {
    analyzing:   { icon: <Loader2 size={14} className="animate-spin" />, text: "Identification de la voiture…", color: "text-blue-400", bg: "bg-blue-500/10 border-blue-500/30" },
    autofilling: { icon: <Sparkles size={14} className="animate-pulse" />, text: "Remplissage automatique…", color: "text-primary", bg: "bg-primary/10 border-primary/30" },
    done:        { icon: <CheckCheck size={14} />, text: `${identified?.marque || ""} ${identified?.modele || ""} identifiée !`, color: "text-green-400", bg: "bg-green-500/10 border-green-500/30" },
    error:       { icon: <AlertCircle size={14} />, text: errorMsg || "Erreur", color: "text-red-400", bg: "bg-red-500/10 border-red-500/30" },
  };

  const isLoading = step === "analyzing" || step === "autofilling";

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-sm uppercase tracking-wider text-primary flex items-center gap-2">
          <Camera size={15} /> Remplissage par photo
        </h3>
        {step !== "idle" && (
          <button onClick={reset} className="text-muted hover:text-white text-xs flex items-center gap-1 transition">
            <RotateCcw size={12} /> Réinitialiser
          </button>
        )}
      </div>

      {/* Zone de drop */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isLoading && fileInputRef.current?.click()}
        className={`relative rounded-xl border-2 border-dashed transition cursor-pointer overflow-hidden
          ${isDragging ? "border-primary bg-primary/10" : "border-border hover:border-primary/50 hover:bg-white/[0.02]"}
          ${isLoading ? "cursor-not-allowed opacity-80" : ""}
        `}
        style={{ minHeight: 120 }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
          disabled={isLoading}
        />

        {preview ? (
          <div className="relative">
            <img src={preview} alt="Voiture" className="w-full object-cover rounded-xl" style={{ maxHeight: 180 }} />
            {/* overlay pendant chargement */}
            {isLoading && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl">
                <Loader2 size={28} className="text-primary animate-spin" />
              </div>
            )}
            {/* badge succès */}
            {step === "done" && (
              <div className="absolute top-2 right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                <CheckCircle size={11} /> Identifiée
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-8 gap-2">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <ImageIcon size={20} className="text-primary" />
            </div>
            <p className="text-white text-sm font-medium">Glissez une photo ou cliquez</p>
            <p className="text-muted text-xs">JPG, PNG, WebP — la voiture sera identifiée automatiquement</p>
          </div>
        )}
      </div>

      {/* Bouton upload alternatif si pas de preview */}
      {!preview && (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isLoading}
          className="mt-3 w-full py-2.5 flex items-center justify-center gap-2 text-sm font-semibold border border-primary/40 bg-primary/5 hover:bg-primary/10 text-primary rounded-xl transition disabled:opacity-50"
        >
          <Upload size={15} /> Choisir une photo
        </button>
      )}

      {/* Status bar */}
      {step !== "idle" && statusConfig[step] && (
        <div className={`mt-3 flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg border ${statusConfig[step].bg} ${statusConfig[step].color}`}>
          {statusConfig[step].icon}
          <span>{statusConfig[step].text}</span>
        </div>
      )}

      {/* Info sur les champs remplis */}
      {step === "done" && identified && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            ["Marque", identified.marque],
            ["Modèle", identified.modele],
            ["Année", identified.annee],
          ].filter(([, v]) => v).map(([label, value]) => (
            <div key={label} className="bg-darker rounded-lg px-2 py-1.5 text-center">
              <p className="text-muted text-xs">{label}</p>
              <p className="text-white text-xs font-semibold">{value}</p>
            </div>
          ))}
        </div>
      )}

      <p className="text-muted text-xs mt-3 text-center">
        IA identifie la voiture → remplit automatiquement les champs techniques
      </p>
    </div>
  );
}

// ─── Field ────────────────────────────────────────────────────────────
function Field({ label, required, error, highlight, children }) {
  return (
    <div className={`relative transition-all duration-500 ${highlight ? "ring-1 ring-primary/40 rounded-xl" : ""}`}>
      <label className="text-xs text-muted uppercase tracking-wider block mb-1">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
      {highlight && (
        <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-xs px-1.5 py-0.5 rounded-full font-bold" style={{ fontSize: 9 }}>IA</span>
      )}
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
      <button onClick={() => setExpanded((p) => !p)} className="w-full flex items-center justify-between px-4 py-3 text-left gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-2xl shrink-0">🚗</span>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{formData.Marque} · {formData.Carrosserie}</p>
            <p className="text-muted text-xs">{formData.age_voiture} ans · {parseInt(formData.Kilometrage).toLocaleString("fr-TN")} km</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right">
            <p className="text-primary font-black text-base leading-none">{Math.round(price).toLocaleString("fr-TN")}</p>
            <p className="text-muted text-xs">TND</p>
          </div>
          <ChevronDown size={16} className="text-muted transition-transform duration-300" style={{ transform: expanded ? "rotate(180deg)" : "rotate(0deg)" }} />
        </div>
      </button>

      {expanded && (
        <div className="px-4 pb-4 border-t border-border/50 pt-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {[
              ["Énergie", formData.Energie], ["Boîte", formData.Boite_vitesse],
              ["Transmission", formData.Transmission], ["Puissance fisc.", formData.Puissance_fiscale ? `${formData.Puissance_fiscale} CV` : null],
              ["Puissance", formData.Puissance_ch ? `${formData.Puissance_ch} ch` : null], ["Gouvernorat", formData.Gouvernorat],
              ["Propriétaires", formData.Proprietaires], ["Sellerie", formData.Sellerie],
            ].filter(([, v]) => v).map(([label, value]) => (
              <div key={label} className="bg-card rounded-lg px-3 py-2">
                <p className="text-muted text-xs uppercase tracking-wide">{label}</p>
                <p className="text-white text-sm font-medium">{value}</p>
              </div>
            ))}
          </div>
          <p className="text-muted text-xs flex items-center gap-1"><Clock size={11} /> {date} à {time}</p>
          <div className="flex gap-2">
            <button onClick={() => onReuse(formData)} className="flex-1 flex items-center justify-center gap-2 py-2 text-xs font-semibold bg-primary/10 hover:bg-primary/20 border border-primary/30 text-primary rounded-lg transition">
              <RotateCcw size={13} /> Réutiliser
            </button>
            <button onClick={() => onDelete(entry.id)} className="px-3 py-2 text-xs bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg transition">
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
      (e.formData.Marque ?? "").toLowerCase().includes(q) ||
      (e.formData.Carrosserie ?? "").toLowerCase().includes(q) ||
      (e.formData.Gouvernorat ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed top-1/2 right-0 -translate-y-1/2 z-40 flex flex-col items-center gap-1.5 py-4 px-3 bg-card border border-border border-r-0 rounded-l-xl hover:border-primary/50 transition group"
      >
        <Clock size={18} className="text-muted group-hover:text-primary transition" />
        {history.length > 0 && (
          <span className="bg-primary text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
            {history.length > 9 ? "9+" : history.length}
          </span>
        )}
      </button>

      {open && <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)} />}

      <div
        className="fixed top-0 right-0 bottom-0 z-50 flex flex-col bg-card border-l border-border"
        style={{ width: "min(420px, 95vw)", transform: open ? "translateX(0)" : "translateX(110%)", transition: "transform 0.35s cubic-bezier(0.4, 0, 0.2, 1)", boxShadow: "-16px 0 48px rgba(0,0,0,0.5)" }}
      >
        <div className="flex items-start justify-between p-5 border-b border-border shrink-0">
          <div>
            <h2 className="text-white font-black text-lg flex items-center gap-2"><Clock size={18} className="text-primary" /> Historique</h2>
            <p className="text-muted text-xs mt-1">{history.length} estimation{history.length !== 1 ? "s" : ""} sauvegardée{history.length !== 1 ? "s" : ""}</p>
          </div>
          <div className="flex gap-2">
            {history.length > 0 && (
              <button onClick={onClear} className="text-xs px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 rounded-lg transition font-semibold">Tout vider</button>
            )}
            <button onClick={() => setOpen(false)} className="p-1.5 bg-darker border border-border rounded-lg text-muted hover:text-white transition"><X size={16} /></button>
          </div>
        </div>

        {history.length > 0 && (
          <div className="px-4 py-3 border-b border-border shrink-0">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input className="w-full bg-darker border border-border text-white text-sm pl-9 pr-3 py-2 rounded-xl outline-none focus:border-primary transition" placeholder="Rechercher marque, carrosserie..." value={search} onChange={(e) => setSearch(e.target.value)} />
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
            <div className="text-center py-10"><p className="text-muted text-sm">Aucun résultat pour « {search} »</p></div>
          ) : (
            filtered.map((entry) => (
              <HistoryCard key={entry.id} entry={entry} onReuse={(data) => { onReuse(data); setOpen(false); }} onDelete={onDelete} />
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

  const [form, setForm]               = useState(emptyForm);
  const [result, setResult]           = useState(null);
  const [loading, setLoading]         = useState(false);
  const [errors, setErrors]           = useState({});
  const [apiError, setApiError]       = useState(null);
  const [aiFilledFields, setAiFilledFields] = useState(new Set());
  const [autofillBanner, setAutofillBanner] = useState(null);
  const [showPublishModal, setShowPublishModal] = useState(false);

  const set = (k, v) => {
    setForm((f) => ({ ...f, [k]: v }));
    setAiFilledFields((prev) => { const n = new Set(prev); n.delete(k); return n; });
  };

  const modelesDisponibles = form.Marque ? (MARQUES_MODELES[form.Marque] || []) : [];

  const handleMarqueChange = (val) => {
    setForm((f) => ({ ...f, Marque: val, Modele: "" }));
    setAiFilledFields((prev) => { const n = new Set(prev); n.delete("Marque"); n.delete("Modele"); return n; });
  };

  // ── Callback PhotoAutofill ──
  const handleAutofilled = useCallback((updates, message) => {
    setForm((f) => ({ ...f, ...updates }));
    const filled = new Set(Object.keys(updates).filter((k) => updates[k] != null && updates[k] !== ""));
    setAiFilledFields(filled);
    setAutofillBanner(message || `Champs remplis automatiquement pour ${updates.Marque || ""}`);
    setTimeout(() => setAutofillBanner(null), 5000);
    setResult(null);
    setErrors({});
    setApiError(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleReuse = (formData) => {
    setForm({ ...emptyForm, ...formData });
    setResult(null);
    setErrors({});
    setApiError(null);
    setAiFilledFields(new Set());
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
      setResult({
        price,
        low:  Math.round(price * 0.88),
        high: Math.round(price * 1.12),
        chartData: [
          { name: "Bas",    value: Math.round(price * 0.85) },
          { name: "Estimé", value: price },
          { name: "Haut",   value: Math.round(price * 1.15) },
        ],
      });
      addEstimation(form, price);
    } catch (error) {
      if (error.response) setApiError(`Erreur serveur: ${error.response.data.detail}`);
      else setApiError("Impossible de contacter le serveur. Vérifiez que FastAPI tourne sur https://tricky-suspense-refurnish.ngrok-free.dev");
    } finally {
      setLoading(false);
    }
  };

  const isAI = (field) => aiFilledFields.has(field);

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">

      {/* Bannière autofill succès */}
      {autofillBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-green-500/20 border border-green-500/40 text-green-400 text-sm font-semibold px-4 py-3 rounded-xl shadow-xl backdrop-blur-sm"
          style={{ animation: "fadeInDown 0.3s ease" }}>
          <Sparkles size={15} />
          {autofillBanner}
          <button onClick={() => setAutofillBanner(null)} className="ml-2 text-green-400/60 hover:text-green-400"><X size={13} /></button>
        </div>
      )}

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

          {/* ── Section Photo Autofill ── */}
          <PhotoAutofill onAutofilled={handleAutofilled} />

          {/* Légende badge IA si des champs sont remplis */}
          {aiFilledFields.size > 0 && (
            <div className="flex items-center gap-2 text-xs text-muted bg-primary/5 border border-primary/20 rounded-xl px-4 py-2.5">
              <Sparkles size={13} className="text-primary shrink-0" />
              <span>Les champs marqués <span className="text-primary font-bold">IA</span> ont été remplis automatiquement — vous pouvez les modifier librement.</span>
            </div>
          )}

          {/* ── Section 1 : Informations principales ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Informations principales</h3>
            <div className="grid grid-cols-2 gap-4">

              <Field label="Marque" required error={errors.Marque} highlight={isAI("Marque")}>
                <select value={form.Marque} onChange={(e) => handleMarqueChange(e.target.value)} className={`${selectClass} ${errors.Marque ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {MARQUES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>

              <Field label="Modèle" highlight={isAI("Modele")}>
                <select value={form.Modele} onChange={(e) => set("Modele", e.target.value)} className={selectClass} disabled={!form.Marque}>
                  <option value="">{form.Marque ? "Sélectionner..." : "Choisir une marque d'abord"}</option>
                  {modelesDisponibles.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </Field>

              <Field label="Carrosserie" required error={errors.Carrosserie} highlight={isAI("Carrosserie")}>
                <select value={form.Carrosserie} onChange={(e) => set("Carrosserie", e.target.value)} className={`${selectClass} ${errors.Carrosserie ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {CARROSSERIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </Field>

              <Field label="Gouvernorat" required error={errors.Gouvernorat} highlight={isAI("Gouvernorat")}>
                <select value={form.Gouvernorat} onChange={(e) => set("Gouvernorat", e.target.value)} className={`${selectClass} ${errors.Gouvernorat ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {GOUVERNORATS.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </Field>

              <Field label="Âge du véhicule (ans)" required error={errors.age_voiture} highlight={isAI("age_voiture")}>
                <input type="number" placeholder="Ex: 5" value={form.age_voiture} onChange={(e) => set("age_voiture", e.target.value)} className={`${inputClass} ${errors.age_voiture ? errorClass : ""}`} />
              </Field>

              <Field label="Kilométrage (km)" required error={errors.Kilometrage} highlight={isAI("Kilometrage")}>
                <input type="number" placeholder="Ex: 85000" value={form.Kilometrage} onChange={(e) => set("Kilometrage", e.target.value)} className={`${inputClass} ${errors.Kilometrage ? errorClass : ""}`} />
              </Field>

              <Field label="Nb. propriétaires" required error={errors.Proprietaires} highlight={isAI("Proprietaires")}>
                <input type="number" placeholder="Ex: 1" value={form.Proprietaires} onChange={(e) => set("Proprietaires", e.target.value)} className={`${inputClass} ${errors.Proprietaires ? errorClass : ""}`} />
              </Field>

            </div>
          </div>

          {/* ── Section 2 : Motorisation ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Motorisation</h3>
            <div className="grid grid-cols-2 gap-4">

              <Field label="Type d'énergie" required error={errors.Energie} highlight={isAI("Energie")}>
                <select value={form.Energie} onChange={(e) => set("Energie", e.target.value)} className={`${selectClass} ${errors.Energie ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {ENERGIES.map((e) => <option key={e} value={e}>{e}</option>)}
                </select>
              </Field>

              <Field label="Boîte de vitesses" required error={errors.Boite_vitesse} highlight={isAI("Boite_vitesse")}>
                <select value={form.Boite_vitesse} onChange={(e) => set("Boite_vitesse", e.target.value)} className={`${selectClass} ${errors.Boite_vitesse ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {BOITES.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </Field>

              <Field label="Transmission" required error={errors.Transmission} highlight={isAI("Transmission")}>
                <select value={form.Transmission} onChange={(e) => set("Transmission", e.target.value)} className={`${selectClass} ${errors.Transmission ? errorClass : ""}`}>
                  <option value="">Sélectionner...</option>
                  {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </Field>

              <Field label="Puissance fiscale (CV)" required error={errors.Puissance_fiscale} highlight={isAI("Puissance_fiscale")}>
                <input type="number" placeholder="Ex: 7" value={form.Puissance_fiscale} onChange={(e) => set("Puissance_fiscale", e.target.value)} className={`${inputClass} ${errors.Puissance_fiscale ? errorClass : ""}`} />
              </Field>

              <Field label="Puissance (ch)" highlight={isAI("Puissance_ch")}>
                <input type="number" placeholder="Ex: 130" value={form.Puissance_ch} onChange={(e) => set("Puissance_ch", e.target.value)} className={inputClass} />
              </Field>

              <Field label="Cylindrée (cc)" highlight={isAI("Cylindree")}>
                <input type="number" placeholder="Ex: 1600" value={form.Cylindree} onChange={(e) => set("Cylindree", e.target.value)} className={inputClass} />
              </Field>

            </div>
          </div>

          {/* ── Section 3 : Équipement ── */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Équipement</h3>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Nombre de places" highlight={isAI("Nombre_places")}>
                <input type="number" placeholder="Ex: 5" value={form.Nombre_places} onChange={(e) => set("Nombre_places", e.target.value)} className={inputClass} />
              </Field>
              <Field label="Nombre de portes" highlight={isAI("Nombre_portes")}>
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
              <><Loader2 size={16} className="animate-spin" /> Analyse en cours...</>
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
                <p className="text-6xl font-black text-primary">{Math.round(result.price).toLocaleString("fr-TN")}</p>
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
                    <Tooltip formatter={(v) => [`${Math.round(v).toLocaleString("fr-TN")} TND`]} contentStyle={{ background: "#1A1A1A", border: "1px solid #2A2A2A", borderRadius: 8 }} />
                    <Bar dataKey="value" fill="#E63946" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-card border border-border rounded-2xl p-6">
                <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted">Récapitulatif</h3>
                <div className="space-y-2">
                  {[
                    ["Marque", form.Marque], ["Modèle", form.Modele], ["Carrosserie", form.Carrosserie],
                    ["Kilométrage", `${parseInt(form.Kilometrage).toLocaleString("fr-TN")} km`],
                    ["Âge", `${form.age_voiture} ans`], ["Énergie", form.Energie],
                    ["Boîte", form.Boite_vitesse], ["Transmission", form.Transmission],
                    ["Gouvernorat", form.Gouvernorat],
                    ["Puissance", form.Puissance_ch ? `${form.Puissance_ch} ch` : null],
                    ["Propriétaires", form.Proprietaires],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm border-b border-border/50 pb-2">
                      <span className="text-muted">{k}</span>
                      <span className="font-medium">{v}</span>
                    </div>
                  ))}
                </div>
              </div>


              <div className="bg-card border border-border rounded-2xl p-5 flex gap-3">
                <AlertCircle size={18} className="text-yellow-500 shrink-0 mt-0.5" />
                <p className="text-muted text-xs">Prix prédit par le modèle ML basé sur les données du marché tunisien. La fourchette représente ±12% autour du prix estimé.</p>
              </div>

              {/* ── Bouton Vendre ── */}
              <button
                onClick={() => setShowPublishModal(true)}
                className="w-full py-4 flex items-center justify-center gap-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-white font-black rounded-2xl transition text-sm uppercase tracking-wider shadow-lg shadow-green-900/30"
              >
                <ShoppingBag size={18} />
                Vendre cette voiture
                <ArrowRight size={16} className="ml-1" />
              </button>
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
      <HistoryPanel history={history} onReuse={handleReuse} onDelete={removeEstimation} onClear={clearHistory} />

      {/* ── Modal Publication ── */}
      <PublishModal
        open={showPublishModal}
        onClose={() => setShowPublishModal(false)}
        form={form}
        estimatedPrice={result?.price}
      />

      <style>{`
        @keyframes fadeInDown {
          from { opacity: 0; transform: translate(-50%, -12px); }
          to   { opacity: 1; transform: translate(-50%, 0); }
        }
        @keyframes modalIn {
          from { opacity: 0; transform: scale(0.95) translateY(12px); }
          to   { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>
    </div>
  );
}