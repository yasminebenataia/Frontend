import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Upload, CheckCircle, AlertCircle, History, X,
  MapPin, Fuel, Calendar, Gauge, Trash2, Plus,
  ChevronLeft, ChevronRight, WifiOff, RefreshCw, Loader2,
} from "lucide-react";
import axios from "axios";
import { useOptions } from "../hooks/useOptions"; // ← même hook que Prediction

const inputClass  = "w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition";
const selectClass = "w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition";

const MAX_PHOTOS = 8;

// ─── Écran chargement ─────────────────────────────────────────────────────────
function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 rounded-full border-2 border-primary/30 border-t-primary animate-spin mx-auto" />
        <p className="text-white font-semibold">Chargement des options...</p>
        <p className="text-muted text-sm">Connexion à l'API FastAPI</p>
      </div>
    </div>
  );
}

// ─── Écran erreur ─────────────────────────────────────────────────────────────
function ErrorScreen({ message, onRetry }) {
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="bg-card border border-red-500/30 rounded-2xl p-8 max-w-md w-full text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
          <WifiOff size={28} className="text-red-500" />
        </div>
        <h2 className="text-white font-bold text-lg">Impossible de charger les options</h2>
        <p className="text-muted text-sm leading-relaxed">{message}</p>
        <button
          onClick={onRetry}
          className="w-full py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-2"
        >
          <RefreshCw size={16} /> Réessayer
        </button>
      </div>
    </div>
  );
}

// ─── Select dynamique ─────────────────────────────────────────────────────────
function DynSelect({ label, required, value, onChange, options = [], placeholder = "Sélectionner...", disabled = false, suffix = "" }) {
  return (
    <div>
      <label className="text-xs text-muted uppercase tracking-wider block mb-1">
        {label} {required && <span className="text-primary">*</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || !options.length}
        className={`${selectClass} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <option value="">{!options.length ? "Chargement..." : placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}{suffix ? ` ${suffix}` : ""}</option>
        ))}
      </select>
    </div>
  );
}

// ─── Composant principal ──────────────────────────────────────────────────────
export default function SellCar() {
  const navigate = useNavigate();

  // ✅ Options dynamiques depuis /options
  const { options, numericRanges, loading: optionsLoading, error: optionsError, retry } = useOptions();

  // ── Drawer mes annonces ───────────────────────────────────────────────────
  const [drawerOpen, setDrawerOpen]   = useState(false);
  const [myCars, setMyCars]           = useState([]);
  const [loadingCars, setLoadingCars] = useState(false);
  const [deleting, setDeleting]       = useState(null);

  const fetchMyCars = async () => {
    setLoadingCars(true);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/my-cars", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyCars(res.data);
    } catch {
      setMyCars([]);
    } finally {
      setLoadingCars(false);
    }
  };

  const openDrawer = () => { setDrawerOpen(true); fetchMyCars(); };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette annonce ?")) return;
    setDeleting(id);
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`https://tricky-suspense-refurnish.ngrok-free.dev/cars/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMyCars(myCars.filter((c) => c.id !== id));
    } catch {
      alert("Erreur lors de la suppression.");
    } finally {
      setDeleting(null);
    }
  };

  // ── Photos multiples ──────────────────────────────────────────────────────
  const [imageFiles, setImageFiles]       = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [activePhoto, setActivePhoto]     = useState(0);

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    const remaining   = MAX_PHOTOS - imageFiles.length;
    const toAdd       = files.slice(0, remaining);
    const newPreviews = toAdd.map((f) => URL.createObjectURL(f));
    setImageFiles((prev)    => [...prev, ...toAdd]);
    setImagePreviews((prev) => [...prev, ...newPreviews]);
    setActivePhoto(imageFiles.length);
  };

  const removePhoto = (idx) => {
    setImageFiles((prev)    => prev.filter((_, i) => i !== idx));
    setImagePreviews((prev) => prev.filter((_, i) => i !== idx));
    setActivePhoto((prev)   => Math.max(0, prev === idx ? 0 : prev > idx ? prev - 1 : prev));
  };

  // ── Formulaire ────────────────────────────────────────────────────────────
  const [form, setForm] = useState({
    marque: "", modele: "", kilometrage: "", energie: "", boite_vitesse: "",
    puissance_fiscale: "", puissance_ch: "", transmission: "", carrosserie: "",
    gouvernorat: "", couleur_exterieure: "", couleur_interieure: "", sellerie: "",
    nombre_places: "", nombre_portes: "", cylindree: "", age_voiture: "",
    prix: "", description: "", proprietaires: "1",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Modèles : on utilise la liste hardcodée si /options ne les fournit pas
  // (le backend ne retourne pas de modèles par marque dans /options)
  const MARQUES_MODELES = {
    "Abarth":["500"],"Alfa Romeo":["Giulietta","Mito","Stelvio"],"Audi":["A1","A1 Sportback","A3","A3 Berline","A3 Sportback","A4","A5 Sportback","A6","E-tron","E-tron Sportback","Q2","Q3","Q3 Sportback","Q4 E-tron","Q5","Q7","Q8","Q8 E-tron","TT"],"BAIC YX":["Kenbo S3"],"BMW":["X1","X2","X3","X4","X5","X6","XM","i4","iX3"],"BYD":["Sealion 7","Song","Tang"],"Cadillac":["ATS","Escalade"],"Changan":["Hunter"],"Chery":["Arrizo 5","Tiggo 2","Tiggo 3","Tiggo 3X","Tiggo 4","Tiggo 7 Pro","Tiggo 8","Tiggo 8 Pro"],"Chevrolet":["Aveo","Camaro","Captiva","Groove","Sonic"],"Citroën":["Berlingo","Berlingo Utilitaire","Berlingo Van","C1","C3","C4","C4 Cactus","C5","C5 Aircross","DS5","Jumper","Jumpy Combi","Jumpy Fourgon","Nemo"],"Cupra":["Formentor","Leon","Terramar"],"Dacia":["Dokker Van","Duster","Lodgy","Logan","Logan MCV","Sandero","Sandero Stepway"],"Dongfeng":["Forthing T5 EVO","S50","SX3"],"DS":["3","5","7 Crossback"],"Fiat":["500","500 C","Doblo","Doblo Combi","Doblo Maxi","Ducato","Fiorino","Grande Punto","Panda","Panda City Cross","Punto","Tipo 5 portes","Tipo Berline"],"Ford":["Ecosport","Fiesta","Focus","Focus sedan","Fusion","Ka","Kuga","Mondeo","Mustang","Ranger","Ranger Raptor","Transit Custom"],"Geely":["Coolray","GX3"],"GWM":["Haval H2","Haval H6","Haval Jolion","M4","Poer AT","Poer MT","Wingle 5 Double Cabine","Wingle 7"],"Honda":["Brio Amaze","CR-V","City","HR-V"],"Hummer":["H3"],"Hyundai":["Accent","Creta","Grand Santa Fe","Grand i10","Grand i10 Sedan","Ioniq 5","Kona","Palisade","Santa Fe","Tucson","Veloster","Venue","i20","i30","i30 Fastback","ix35"],"Infiniti":["FX","Q30"],"Isuzu":["D-Max Double Cabine","D-Max Simple Cabine","Mu-x"],"Jaguar":["F-Pace","F-Type","X-Type","XE","XF","XJL"],"Jeep":["Commander","Compass","Grand Cherokee","Renegade","Wrangler"],"Jetour":["Dashing"],"KIA":["Cerato","K2700","Niro Hybride","Optima","Picanto","Rio 5p","Rio Berline","Seltos","Sonet","Sorento","Soul","Sportage","Stonic","XCeed"],"Lancia":["Ypsilon"],"Land Rover":["Defender 110","Discovery","Discovery Sport","Freelander","Range Rover","Range Rover Evoque","Range Rover Sport","Range Rover Velar"],"Lexus":["LS 430"],"Mahindra":["KUV 100","Scorpio Pick-up DC","Scorpio SUV","XUV 300"],"Maserati":["Ghibli"],"Mazda":["2","2 Sedan","3","3 sedan","6","B series","CX-3","CX-5","CX-7","CX-9"],"Mercedes-Benz":["250","AMG GT","CLA","CLS","Classe A","Classe A Berline","Classe B","Classe C","Classe E","Classe G","Classe GL","Classe S","Classe X","EQA","EQB","EQS Berline","GLA","GLB","GLC","GLE","GLK","ML"],"MG":["3","5","6","GS","GT","HS","Marvel R","One","ZS","e-HS"],"Mini":["Cooper 3 portes","Cooper 5 portes","Cooper Cabriolet","Cooper S","Countryman"],"Mitsubishi":["L200 Double Cabine","L200 Sportero","Pajero","Pajero Sport","Space Star"],"Nissan":["Altima","Juke","Micra","Navara","Patrol","Qashqai","X-trail"],"Opel":["Astra","Calibra","Combo Cargo","Corsa","Grandland","Insignia","Mokka"],"Peugeot":["106","2008","208","3008","301","304","306","308","308 GT","4008","407","5008","504","508","806","Boxer","E-208","Expert","Expert Combi","Landtrek Double Cabine","Landtrek Simple Cabine","Partner","RCZ","Rifter"],"Porsche":["Cayenne","Cayman","Macan","Panamera"],"Renault":["Captur","Clio","Duster","Espace","Express Van","Fluence","Kadjar","Koleos","Kwid Populaire","Laguna","Megane","Megane Sedan","Modus","Symbol","Trafic","Velsatis"],"Seat":["Arona","Ateca","Ibiza","Leon","Leon SC","Tarraco"],"Skoda":["Fabia","Kamiq","Karoq","Kodiaq","Octavia","Rapid","Scala","Superb","Yeti"],"Smart":["ForTwo"],"Ssangyong":["Actyon Sports","Chairman","Korando","Kyron","Musso","Rexton","Tivoli"],"Suzuki":["Baleno","Celerio","Ciaz","Dzire","Ertiga","Grand Vitara","Jimny 3 portes","Jimny 5 portes","S-Presso","Swift","Vitara"],"Toyota":["Agya","Corolla","FJ Cruiser","GT86","Hilux Double Cabine","Land Cruiser","Prado","RAV 4","Yaris","Yaris Sedan"],"Volkswagen":["Amarok","Caddy","Caddy Cargo","Eos","Golf 6","Golf 7","Golf 8","Golf Plus","Jetta","New Beetle","Passat","Passat CC","Polo","Polo Sedan","T-Cross","T-roc","Taigo","Tiguan","Touareg","Virtus"],"Volvo":["EX30","XC40","XC60"],"Wallyscar":["619","719"],
  };

  const modelesDisponibles = form.marque ? (MARQUES_MODELES[form.marque] || []) : [];
  const opt = options || {};
  const km  = numericRanges?.Kilometrage;
  const ageRange = numericRanges?.age_voiture;

  const handleSubmit = async () => {
    if (!form.marque || !form.kilometrage || !form.energie ||
        !form.boite_vitesse || !form.puissance_fiscale ||
        !form.carrosserie || !form.gouvernorat) {
      setError("Veuillez remplir tous les champs obligatoires *");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const allImageUrls = [];
      let image_url = null;

      for (let i = 0; i < imageFiles.length; i++) {
        const formData = new FormData();
        formData.append("file", imageFiles[i]);
        const uploadRes = await axios.post(
          "https://tricky-suspense-refurnish.ngrok-free.dev/upload-image", formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );
        allImageUrls.push(uploadRes.data.image_url);
        if (i === 0) image_url = uploadRes.data.image_url;
      }

      const payload = {
        marque:             form.marque,
        modele:             form.modele || null,
        kilometrage:        parseFloat(form.kilometrage),
        energie:            form.energie,
        boite_vitesse:      form.boite_vitesse,
        puissance_fiscale:  parseInt(form.puissance_fiscale),
        puissance_ch:       form.puissance_ch   ? parseInt(form.puissance_ch)   : null,
        transmission:       form.transmission   || null,
        carrosserie:        form.carrosserie,
        gouvernorat:        form.gouvernorat,
        couleur_exterieure: form.couleur_exterieure || null,
        couleur_interieure: form.couleur_interieure || null,
        sellerie:           form.sellerie        || null,
        nombre_places:      form.nombre_places   ? parseInt(form.nombre_places)  : null,
        nombre_portes:      form.nombre_portes   ? parseInt(form.nombre_portes)  : null,
        cylindree:          form.cylindree       ? parseFloat(form.cylindree)    : null,
        age_voiture:        form.age_voiture     ? parseInt(form.age_voiture)    : null,
        prix:               form.prix            ? parseFloat(form.prix)         : null,
        proprietaires:      form.proprietaires   ? parseInt(form.proprietaires)  : null,
        description:        form.description     || null,
        image_url,
        images:             allImageUrls,
      };

      const token = localStorage.getItem("token");
      await axios.post("https://tricky-suspense-refurnish.ngrok-free.dev/cars", payload, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccess(true);
      setTimeout(() => navigate("/my-cars"), 2000);
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur lors de la publication.");
    } finally {
      setLoading(false);
    }
  };

  // ── États conditionnels ───────────────────────────────────────────────────
  if (optionsLoading) return <LoadingScreen />;
  if (optionsError)   return <ErrorScreen message={optionsError} onRetry={retry} />;

  if (success)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <CheckCircle size={64} className="text-green-400 mx-auto mb-4" />
          <h2 className="text-3xl font-black mb-2">Annonce publiée !</h2>
          <p className="text-muted">Redirection vers vos annonces...</p>
        </div>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto px-6 py-16 relative">

      {/* ── Bouton historique flottant ── */}
      <button
        onClick={openDrawer}
        className="fixed right-6 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-2 bg-card border border-border hover:border-primary hover:bg-primary/10 text-white px-3 py-4 rounded-2xl shadow-xl transition group"
      >
        <History size={20} className="text-primary" />
        <span
          className="text-xs font-semibold tracking-wider text-muted group-hover:text-white"
          style={{ writingMode: "vertical-rl", textOrientation: "mixed" }}
        >
          Mes annonces
        </span>
        {myCars.length > 0 && (
          <span className="absolute -top-2 -right-2 bg-primary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
            {myCars.length}
          </span>
        )}
      </button>

      {/* ── Overlay ── */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" onClick={() => setDrawerOpen(false)} />
      )}

      {/* ── Drawer ── */}
      <div
        className={`fixed top-0 right-0 h-full w-96 bg-darker border-l border-border z-50 flex flex-col transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 py-5 border-b border-border">
          <div>
            <h2 className="font-black text-lg">Mes annonces</h2>
            <p className="text-muted text-xs mt-0.5">{myCars.length} annonce(s) publiée(s)</p>
          </div>
          <button onClick={() => setDrawerOpen(false)} className="p-2 rounded-xl hover:bg-card text-muted hover:text-white transition">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {loadingCars && [1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border rounded-xl h-28 animate-pulse" />
          ))}
          {!loadingCars && myCars.length === 0 && (
            <div className="text-center py-20">
              <p className="text-4xl mb-3">🚗</p>
              <p className="text-muted text-sm">Aucune annonce publiée.</p>
            </div>
          )}
          {!loadingCars && myCars.map((car) => (
            <div key={car.id} className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/40 transition group">
              <div className="relative h-32">
                <img src={car.image} alt={`${car.make} ${car.model}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                <span className="absolute bottom-2 left-3 text-white font-bold text-sm">
                  {car.price > 0 ? `${car.price.toLocaleString("fr-TN")} TND` : "Prix non renseigné"}
                </span>
                <button
                  onClick={() => handleDelete(car.id)}
                  disabled={deleting === car.id}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-white hover:bg-red-600 transition"
                >
                  {deleting === car.id
                    ? <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-3 h-3 block" />
                    : <Trash2 size={12} />}
                </button>
              </div>
              <div className="p-3">
                <h3 className="font-bold text-sm mb-1">{car.make} {car.model}</h3>
                <div className="flex items-center gap-3 text-muted text-xs">
                  <span className="flex items-center gap-1"><MapPin size={10} /> {car.location}</span>
                  <span className="flex items-center gap-1"><Fuel size={10} /> {car.fuel}</span>
                  <span className="flex items-center gap-1"><Gauge size={10} /> {(car.mileage || 0).toLocaleString()} km</span>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-border/50">
                  <span className="text-muted text-xs flex items-center gap-1">
                    <Calendar size={10} />
                    {new Date(car.created_at).toLocaleDateString("fr-TN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                  <Link to={`/car/${car.id}`} onClick={() => setDrawerOpen(false)} className="text-primary text-xs hover:underline font-medium">
                    Voir →
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="px-4 py-4 border-t border-border">
          <button
            onClick={() => { setDrawerOpen(false); navigate("/my-cars"); }}
            className="w-full py-2.5 border border-border text-sm rounded-xl text-muted hover:text-white hover:border-primary transition font-medium"
          >
            Voir toutes mes annonces →
          </button>
        </div>
      </div>

      {/* ── En-tête ── */}
      <h1 className="text-4xl font-black mb-2">
        Vendre ma <span className="text-primary">voiture</span>
      </h1>
      <p className="text-muted mb-3">Remplissez le formulaire pour publier votre annonce.</p>

      {/* Badge dynamique */}
      <div className="inline-flex items-center gap-2 mb-8 px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-full">
        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
        <span className="text-green-400 text-xs font-medium">
          {opt.Marque?.length || 0} marques · données chargées depuis l'API
        </span>
      </div>

      <div className="space-y-6">

        {/* ── Photos multiples ── */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-sm uppercase tracking-wider text-primary">Photos du véhicule</h3>
            <span className="text-muted text-xs">{imageFiles.length}/{MAX_PHOTOS} photos</span>
          </div>

          {imagePreviews.length > 0 && (
            <div className="relative rounded-xl overflow-hidden h-72 mb-4 bg-darker">
              <img src={imagePreviews[activePhoto]} alt={`Photo ${activePhoto + 1}`} className="w-full h-full object-cover" />
              <span className="absolute top-3 left-3 bg-black/60 text-white text-xs px-2 py-1 rounded-lg">
                {activePhoto + 1} / {imagePreviews.length}
              </span>
              <button onClick={() => removePhoto(activePhoto)} className="absolute top-3 right-3 p-1.5 bg-black/60 hover:bg-red-600 text-white rounded-lg transition">
                <X size={14} />
              </button>
              {imagePreviews.length > 1 && (
                <>
                  <button
                    onClick={() => setActivePhoto((p) => (p - 1 + imagePreviews.length) % imagePreviews.length)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl transition"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setActivePhoto((p) => (p + 1) % imagePreviews.length)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-black/60 hover:bg-black/80 text-white rounded-xl transition"
                  >
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
              {activePhoto === 0 && (
                <span className="absolute bottom-3 left-3 bg-primary text-white text-xs px-2 py-1 rounded-lg font-medium">
                  ★ Photo principale
                </span>
              )}
            </div>
          )}

          <div className="flex gap-2 flex-wrap">
            {imagePreviews.map((src, idx) => (
              <div
                key={idx}
                onClick={() => setActivePhoto(idx)}
                className={`relative w-20 h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition flex-shrink-0 ${
                  idx === activePhoto ? "border-primary" : "border-transparent"
                }`}
              >
                <img src={src} alt={`miniature ${idx + 1}`} className="w-full h-full object-cover" />
                {idx === 0 && (
                  <span className="absolute bottom-0 left-0 right-0 bg-primary/80 text-white text-xs text-center py-0.5">
                    Principale
                  </span>
                )}
              </div>
            ))}
            {imageFiles.length < MAX_PHOTOS && (
              <label className="w-20 h-16 rounded-xl border-2 border-dashed border-border hover:border-primary flex flex-col items-center justify-center cursor-pointer transition flex-shrink-0 group">
                <Plus size={18} className="text-muted group-hover:text-primary transition" />
                <span className="text-muted text-xs mt-0.5 group-hover:text-primary transition">Ajouter</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
            )}
          </div>

          {imagePreviews.length === 0 && (
            <label className="block cursor-pointer mt-4">
              <div className="border-2 border-dashed border-border rounded-xl p-10 text-center hover:border-primary transition">
                <Upload size={40} className="text-muted mx-auto mb-3" />
                <p className="text-white font-semibold text-sm mb-1">Glissez vos photos ici</p>
                <p className="text-muted text-xs">Jusqu'à {MAX_PHOTOS} photos · JPG, PNG, WEBP</p>
                <p className="text-muted text-xs mt-1">La 1ère photo sera la photo principale</p>
              </div>
              <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
            </label>
          )}
        </div>

        {/* ── Informations principales ── */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Informations principales</h3>
          <div className="grid grid-cols-2 gap-4">

            {/* Marque — dynamique */}
            <DynSelect
              label="Marque" required
              value={form.marque}
              onChange={(v) => setForm((f) => ({ ...f, marque: v, modele: "" }))}
              options={opt.Marque || []}
            />

            {/* Modèle — hardcodé car /options ne fournit pas les modèles par marque */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Modèle</label>
              <select
                value={form.modele}
                onChange={(e) => set("modele", e.target.value)}
                disabled={!form.marque}
                className={`${selectClass} ${!form.marque ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <option value="">
                  {form.marque ? "Sélectionner..." : "Choisir une marque d'abord"}
                </option>
                {modelesDisponibles.map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>

            {/* Carrosserie — dynamique */}
            <DynSelect
              label="Carrosserie" required
              value={form.carrosserie}
              onChange={(v) => set("carrosserie", v)}
              options={opt.Carrosserie || []}
            />

            {/* Gouvernorat — dynamique */}
            <DynSelect
              label="Gouvernorat" required
              value={form.gouvernorat}
              onChange={(v) => set("gouvernorat", v)}
              options={opt.Gouvernorat || []}
            />

            {/* Kilométrage */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                Kilométrage (km) <span className="text-primary">*</span>
              </label>
              <input
                type="number"
                placeholder={km ? `0 – ${km.max.toLocaleString("fr-TN")}` : "Ex: 85000"}
                min={0}
                value={form.kilometrage}
                onChange={(e) => set("kilometrage", e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Âge */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                Âge du véhicule (ans){ageRange ? ` · max ${ageRange.max}` : ""}
              </label>
              <input
                type="number"
                placeholder={ageRange ? `0 – ${ageRange.max}` : "Ex: 5"}
                min={0}
                max={ageRange?.max ?? 50}
                value={form.age_voiture}
                onChange={(e) => set("age_voiture", e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Prix */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Prix demandé (TND)</label>
              <input
                type="number"
                placeholder="Ex: 25000"
                value={form.prix}
                onChange={(e) => set("prix", e.target.value)}
                className={inputClass}
              />
            </div>

            {/* Propriétaires */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Nb. propriétaires</label>
              <input
                type="number"
                placeholder="Ex: 1"
                min={1}
                value={form.proprietaires}
                onChange={(e) => set("proprietaires", e.target.value)}
                className={inputClass}
              />
            </div>

          </div>
        </div>

        {/* ── Motorisation ── */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Motorisation</h3>
          <div className="grid grid-cols-2 gap-4">

            {/* Énergie — dynamique */}
            <DynSelect
              label="Énergie" required
              value={form.energie}
              onChange={(v) => set("energie", v)}
              options={opt.Energie || []}
            />

            {/* Boîte — dynamique */}
            <DynSelect
              label="Boîte de vitesses" required
              value={form.boite_vitesse}
              onChange={(v) => set("boite_vitesse", v)}
              options={opt.Boite_vitesse || []}
            />

            {/* Transmission — dynamique */}
            <DynSelect
              label="Transmission"
              value={form.transmission}
              onChange={(v) => set("transmission", v)}
              options={opt.Transmission || []}
              placeholder="Optionnel"
            />

            {/* Puissance fiscale — select dynamique */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                Puissance fiscale <span className="text-primary">*</span>
              </label>
              <select
                value={form.puissance_fiscale}
                onChange={(e) => set("puissance_fiscale", e.target.value)}
                className={selectClass}
              >
                <option value="">Sélectionner...</option>
                {(opt.Puissance_fiscale || []).map((v) => (
                  <option key={v} value={v}>{v} CV</option>
                ))}
              </select>
            </div>

            {/* Puissance ch — select dynamique */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Puissance (ch)</label>
              <select
                value={form.puissance_ch}
                onChange={(e) => set("puissance_ch", e.target.value)}
                className={selectClass}
              >
                <option value="">Optionnel</option>
                {(opt.Puissance_ch || []).map((v) => (
                  <option key={v} value={v}>{v} ch</option>
                ))}
              </select>
            </div>

            {/* Cylindrée — select dynamique */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Cylindrée (cc)</label>
              <select
                value={form.cylindree}
                onChange={(e) => set("cylindree", e.target.value)}
                className={selectClass}
              >
                <option value="">Optionnel</option>
                {(opt.Cylindree || []).map((v) => (
                  <option key={v} value={v}>{v} cc</option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* ── Équipement ── */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Équipement</h3>
          <div className="grid grid-cols-2 gap-4">

            {/* Nombre de places — select dynamique */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Nombre de places</label>
              <select
                value={form.nombre_places}
                onChange={(e) => set("nombre_places", e.target.value)}
                className={selectClass}
              >
                <option value="">Optionnel</option>
                {(opt.Nombre_places || []).map((v) => (
                  <option key={v} value={v}>{v} places</option>
                ))}
              </select>
            </div>

            {/* Nombre de portes — select dynamique */}
            <div>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">Nombre de portes</label>
              <select
                value={form.nombre_portes}
                onChange={(e) => set("nombre_portes", e.target.value)}
                className={selectClass}
              >
                <option value="">Optionnel</option>
                {(opt.Nombre_portes || []).map((v) => (
                  <option key={v} value={v}>{v} portes</option>
                ))}
              </select>
            </div>

          </div>
        </div>

        {/* ── Couleurs & Sellerie ── */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Couleurs & Sellerie</h3>
          <div className="grid grid-cols-3 gap-4">

            <DynSelect
              label="Couleur extérieure"
              value={form.couleur_exterieure}
              onChange={(v) => set("couleur_exterieure", v)}
              options={opt.Couleur_exterieure || []}
              placeholder="Optionnel"
            />

            <DynSelect
              label="Couleur intérieure"
              value={form.couleur_interieure}
              onChange={(v) => set("couleur_interieure", v)}
              options={opt.Couleur_interieure || []}
              placeholder="Optionnel"
            />

            <DynSelect
              label="Sellerie"
              value={form.sellerie}
              onChange={(v) => set("sellerie", v)}
              options={opt.Sellerie || []}
              placeholder="Optionnel"
            />

          </div>
        </div>

        {/* ── Description ── */}
        <div className="bg-card border border-border rounded-2xl p-6">
          <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-5">Description</h3>
          <textarea
            rows={5}
            placeholder="Décrivez votre véhicule, son état, ses options..."
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition resize-none"
          />
        </div>

        {/* Erreur */}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex gap-3">
            <AlertCircle size={18} className="text-red-500 shrink-0" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Bouton publier */}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 text-sm uppercase tracking-wider"
        >
          {loading ? (
            <><Loader2 size={18} className="animate-spin" /> Publication en cours...</>
          ) : (
            "📢 Publier l'annonce"
          )}
        </button>

      </div>
    </div>
  );
}