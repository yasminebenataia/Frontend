import { useState, useRef, useEffect, useCallback } from "react";
import {
  Camera, Upload, X, Loader2, CheckCircle,
  AlertCircle, Sparkles, RotateCcw,
} from "lucide-react";

const API_BASE = "https://tricky-suspense-refurnish.ngrok-free.dev";
const POLL_INTERVAL_MS = 10000;
const MAX_WAIT_MS = 20 * 60 * 1000;

export default function Car3DGenerator({ carId, onModelReady }) {
  const [step, setStep] = useState("idle");
  const [photo, setPhoto] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [progress, setProgress] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [pollCount, setPollCount] = useState(0);

  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraActive, setCameraActive] = useState(false);

  const pollTimerRef = useRef(null);
  const startTimeRef = useRef(null);
  const activeJobId = useRef(null);
  const isCancelled = useRef(false);

  // ── Nettoyage au démontage ──
  useEffect(() => {
    return () => {
      isCancelled.current = true;
      if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    };
  }, []);

  // ── Caméra ──
  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment", width: 1280, height: 720 },
      });
      streamRef.current = stream;
      setCameraActive(true);
      setStep("capture");
      setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 100);
    } catch {
      setErrorMsg("Impossible d'accéder à la caméra. Importez une photo.");
      setStep("choose");
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob((blob) => {
      const file = new File([blob], `car_${carId}.jpg`, { type: "image/jpeg" });
      setPhotoFile(file);
      setPhoto(URL.createObjectURL(blob));
      stopCamera();
      setStep("preview");
    }, "image/jpeg", 0.92);
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraActive(false);
  };

  const handleFileImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    setPhoto(URL.createObjectURL(file));
    setStep("preview");
    e.target.value = "";
  };

  // ── Télécharger le .glb ──
  const downloadModel = useCallback(async (jobId) => {
    if (isCancelled.current) return;
    setProgress("Téléchargement du modèle 3D...");
    console.log("⬇️ Téléchargement du modèle pour job:", jobId);

    try {
      const response = await fetch(
        `${API_BASE}/process-3d?job_id=${jobId}&wait=false&download=true&timeout_sec=120`,
        {
          method: "POST",
          headers: { "ngrok-skip-browser-warning": "true" },
        }
      );

      console.log("⬇️ Download status:", response.status, "Content-Type:", response.headers.get("content-type"));

      if (!response.ok) {
        const txt = await response.text();
        throw new Error(`Erreur téléchargement ${response.status}: ${txt.slice(0, 100)}`);
      }

      const arrayBuffer = await response.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      const magic = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
      console.log("📦 Magic:", magic, "| Taille:", arrayBuffer.byteLength, "bytes");

      if (magic !== "glTF") {
        const text = new TextDecoder().decode(arrayBuffer);
        console.error("❌ Pas un GLB:", text.slice(0, 200));
        throw new Error("download_not_ready");
      }

      const blob = new Blob([arrayBuffer], { type: "model/gltf-binary" });
      const url = URL.createObjectURL(blob);
      console.log("✅ Modèle 3D prêt !");
      if (!isCancelled.current) {
        setStep("done");
        // Passer l'URL serveur persistante en plus du blob pour l'affichage immédiat
        const serverUrl = `${API_BASE}/3d_models/${activeJobId.current}.glb`;
        onModelReady?.(serverUrl); // 👈 URL serveur au lieu du blob
      }
    } catch (err) {
      if (err.message === "download_not_ready") {
        console.log("⏳ Modèle pas encore prêt au téléchargement, réessai...");
        setProgress("Finalisation du modèle... encore quelques instants.");
        if (!isCancelled.current) {
          pollTimerRef.current = setTimeout(
            () => pollStatus(activeJobId.current, pollCount + 1),
            15000
          );
        }
      } else {
        console.error("❌ Erreur download:", err);
        setErrorMsg(err.message || "Erreur lors du téléchargement.");
        setStep("error");
      }
    }
  }, [onModelReady, pollCount]);

  // ── Poller le statut ──
  const pollStatus = useCallback(async (jobId, count) => {
    if (isCancelled.current) return;

    const elapsedMs = Date.now() - startTimeRef.current;
    const elapsedMin = Math.floor(elapsedMs / 60000);

    if (elapsedMs >= MAX_WAIT_MS) {
      setErrorMsg("La génération a dépassé 20 minutes. Réessayez.");
      setStep("error");
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE}/process-3d/in-progress?job_id=${jobId}`,
        {
          method: "GET",
          headers: { "ngrok-skip-browser-warning": "true" },
        }
      );

      const data = await response.json();
      console.log(`🔄 Poll #${count} →`, data);

      if (isCancelled.current) return;
      setPollCount(count);

      // ── On utilise uniquement exists et in_progress ──
      if (!data.exists) {
        setErrorMsg("Job introuvable. Veuillez relancer la génération.");
        setStep("error");
        return;
      }

      if (!data.in_progress) {
        // exists=true mais in_progress=false → completed ou failed
        // On tente le téléchargement : si ça marche c'est completed, sinon erreur
        setProgress("✅ Génération terminée ! Téléchargement...");
        await downloadModel(jobId);
        return;
      }

      // in_progress=true → encore en cours, on repolling
      setProgress(`Traitement IA en cours... (${elapsedMin} min écoulée${elapsedMin > 1 ? "s" : ""})`);

      pollTimerRef.current = setTimeout(
        () => pollStatus(jobId, count + 1),
        POLL_INTERVAL_MS
      );

    } catch (err) {
      console.warn("⚠️ Erreur poll réseau:", err.message);
      if (!isCancelled.current) {
        pollTimerRef.current = setTimeout(
          () => pollStatus(jobId, count + 1),
          20000
        );
      }
    }
  }, [downloadModel]);

  // ────────────────────────────────────────────────────
  // Vérification au montage — uniquement exists + in_progress
  // ────────────────────────────────────────────────────
  useEffect(() => {
    if (!carId) return;

    const checkExisting = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/process-3d/in-progress?job_id=${carId}`,
          { headers: { "ngrok-skip-browser-warning": "true" } }
        );
        const data = await res.json();
        console.log("🔍 Vérification initiale:", data);

        // Pas de job connu → idle (bouton "Créer mon modèle 3D")
        if (!data.exists) return;

        activeJobId.current = String(carId);
        startTimeRef.current = Date.now();
        isCancelled.current = false;

        if (data.in_progress) {
          // Génération en cours → reprendre le polling
          setStep("generating");
          setProgress("Génération déjà en cours, reconnexion...");
          pollTimerRef.current = setTimeout(
            () => pollStatus(String(carId), 1),
            2000
          );
        } else {
          // exists=true, in_progress=false → modèle prêt → télécharger
          setStep("generating");
          setProgress("Modèle trouvé ! Téléchargement...");
          await downloadModel(String(carId));
        }
      } catch (err) {
        console.warn("⚠️ Vérification initiale échouée:", err.message);
        // Erreur réseau → rester sur "idle" silencieusement
      }
    };

    checkExisting();
  }, [carId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Soumettre le job ──
  const generate = async () => {
    if (!photoFile) return;
    isCancelled.current = false;
    setStep("generating");
    setProgress("Envoi de la photo...");
    setErrorMsg("");
    setPollCount(0);
    startTimeRef.current = Date.now();

    try {
      const formData = new FormData();
      formData.append("file", photoFile);

      console.log("📤 Soumission du job pour car:", carId);

      const response = await fetch(
        `${API_BASE}/process-3d?job_id=${carId}&wait=false&download=false&timeout_sec=30`,
        {
          method: "POST",
          body: formData,
          headers: { "ngrok-skip-browser-warning": "true" },
        }
      );

      console.log("📤 Soumission status:", response.status);

      if (!response.ok) {
        const txt = await response.text();
        let msg = `Erreur ${response.status}`;
        try { msg = JSON.parse(txt).detail || msg; } catch {}
        throw new Error(msg);
      }

      const data = await response.json();
      console.log("✅ Job soumis:", data);

      const jobId = data.job_id || String(carId);
      activeJobId.current = jobId;

      setProgress("Photo reçue ! Démarrage de la génération...");
      pollTimerRef.current = setTimeout(
        () => pollStatus(jobId, 1),
        5000
      );

    } catch (err) {
      console.error("❌ Erreur soumission:", err);
      setErrorMsg(err.message || "Erreur lors de l'envoi. Réessayez.");
      setStep("error");
    }
  };

  // ── Reset ──
  const reset = () => {
    isCancelled.current = true;
    if (pollTimerRef.current) clearTimeout(pollTimerRef.current);
    stopCamera();
    if (photo) URL.revokeObjectURL(photo);
    setStep("idle");
    setPhoto(null);
    setPhotoFile(null);
    setProgress("");
    setErrorMsg("");
    setPollCount(0);
    activeJobId.current = null;
    setTimeout(() => { isCancelled.current = false; }, 100);
  };

  // ── RENDU ──

  if (step === "idle") {
    return (
      <button
        onClick={() => setStep("choose")}
        className="w-full flex items-center justify-center gap-3 py-4 bg-primary/10 hover:bg-primary/20 border-2 border-dashed border-primary/40 hover:border-primary rounded-2xl text-white font-semibold transition-all duration-200 group"
      >
        <Sparkles size={20} className="text-primary group-hover:scale-110 transition-transform" />
        Créer mon modèle 3D
      </button>
    );
  }

  return (
    <div className="w-full rounded-2xl border border-border bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <span className="font-semibold text-sm flex items-center gap-2">
          <Sparkles size={16} className="text-primary" />
          Créer le modèle 3D
        </span>
        {step !== "generating" && (
          <button onClick={reset} className="text-muted hover:text-white transition p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="p-5">

        {/* ── Choix méthode ── */}
        {step === "choose" && (
          <div className="space-y-3">
            <p className="text-muted text-sm text-center mb-5">
              Prenez ou importez une photo de votre voiture
            </p>
            <button onClick={openCamera}
              className="w-full flex items-center gap-4 px-5 py-4 bg-primary hover:bg-red-700 text-white rounded-xl font-medium transition-all duration-200">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Camera size={20} />
              </div>
              <div className="text-left">
                <p className="font-semibold">Prendre une photo</p>
                <p className="text-white/60 text-xs">Utiliser la caméra</p>
              </div>
            </button>
            <button onClick={() => fileInputRef.current?.click()}
              className="w-full flex items-center gap-4 px-5 py-4 bg-card border border-border hover:border-primary rounded-xl font-medium transition-all duration-200">
              <div className="w-10 h-10 bg-white/5 rounded-xl flex items-center justify-center flex-shrink-0">
                <Upload size={20} className="text-muted" />
              </div>
              <div className="text-left">
                <p className="font-semibold">Importer une photo</p>
                <p className="text-muted text-xs">Depuis votre appareil</p>
              </div>
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileImport} />
            {errorMsg && <p className="text-red-400 text-xs text-center mt-2">{errorMsg}</p>}
          </div>
        )}

        {/* ── Caméra ── */}
        {step === "capture" && cameraActive && (
          <div className="space-y-3">
            <div className="relative rounded-xl overflow-hidden bg-black" style={{ height: "240px" }}>
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="border-2 border-white/40 rounded-xl w-4/5 h-4/5" />
              </div>
            </div>
            <p className="text-muted text-xs text-center">Cadrez bien la voiture entière</p>
            <div className="flex gap-3">
              <button onClick={() => { stopCamera(); setStep("choose"); }}
                className="px-4 py-3 border border-border hover:border-primary rounded-xl text-sm transition text-muted hover:text-white">
                Annuler
              </button>
              <button onClick={capturePhoto}
                className="flex-1 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-semibold transition flex items-center justify-center gap-2">
                <Camera size={18} /> Prendre la photo
              </button>
            </div>
          </div>
        )}

        {/* ── Prévisualisation ── */}
        {step === "preview" && photo && (
          <div className="space-y-4">
            <div className="rounded-xl overflow-hidden relative" style={{ height: "220px" }}>
              <img src={photo} alt="Votre voiture" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
              <span className="absolute bottom-3 left-3 text-white/70 text-xs bg-black/50 px-2 py-1 rounded-lg">Aperçu</span>
            </div>
            <p className="text-muted text-xs text-center">
              ✅ Bonne photo ? La génération prend 5 à 15 minutes.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => { URL.revokeObjectURL(photo); setPhoto(null); setPhotoFile(null); setStep("choose"); }}
                className="flex-1 py-3 border border-border hover:border-primary rounded-xl text-sm transition text-muted hover:text-white flex items-center justify-center gap-2">
                <RotateCcw size={14} /> Rechoisir
              </button>
              <button onClick={generate}
                className="flex-1 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-semibold transition flex items-center justify-center gap-2">
                <Sparkles size={16} /> Générer
              </button>
            </div>
          </div>
        )}

        {/* ── Génération en cours ── */}
        {step === "generating" && (
          <div className="py-6 text-center space-y-5">
            <Loader2 size={52} className="text-primary animate-spin mx-auto" />
            <div>
              <p className="text-white font-semibold mb-1">Génération en cours...</p>
              <p className="text-muted text-sm min-h-[20px]">{progress}</p>
            </div>

            <div className="bg-darker border border-border rounded-xl p-4 text-left space-y-3">
              <p className="text-xs text-muted font-medium uppercase tracking-wider">Progression</p>
              {[
                { label: "Photo envoyée", done: pollCount >= 0 },
                { label: "Analyse IA en cours", done: pollCount >= 2 },
                { label: "Reconstruction 3D", done: pollCount >= 5 },
                { label: "Téléchargement du modèle", done: false },
              ].map(({ label, done }, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 border ${done ? "bg-primary border-primary" : "border-border"}`}>
                    {done
                      ? <CheckCircle size={12} className="text-white" />
                      : <div className="w-1.5 h-1.5 rounded-full bg-primary/50 animate-pulse" />
                    }
                  </div>
                  <span className={`text-xs ${done ? "text-white" : "text-muted"}`}>{label}</span>
                </div>
              ))}
            </div>

            {pollCount > 0 && (
              <p className="text-muted text-xs">Vérification #{pollCount}</p>
            )}
            <p className="text-muted text-xs">⏱ Ne fermez pas cette page. Temps estimé : 5-15 min.</p>

            <div className="w-full bg-border rounded-full h-1 overflow-hidden">
              <div className="h-1 bg-primary rounded-full" style={{ animation: "progress-bar 2s ease-in-out infinite" }} />
            </div>
            <style>{`
              @keyframes progress-bar {
                0%   { margin-left: 0%;  width: 30%; }
                50%  { margin-left: 50%; width: 40%; }
                100% { margin-left: 0%;  width: 30%; }
              }
            `}</style>
          </div>
        )}

        {/* ── Succès ── */}
        {step === "done" && (
          <div className="py-8 text-center space-y-3">
            <CheckCircle size={52} className="text-green-400 mx-auto" />
            <p className="text-white font-semibold text-lg">Modèle 3D créé avec succès !</p>
            <p className="text-muted text-sm">Visualisez-le et faites-le tourner ci-dessous.</p>
          </div>
        )}

        {/* ── Erreur ── */}
        {step === "error" && (
          <div className="py-8 text-center space-y-4">
            <AlertCircle size={52} className="text-red-400 mx-auto" />
            <div>
              <p className="text-white font-semibold mb-1">Erreur de génération</p>
              <p className="text-muted text-sm">{errorMsg}</p>
            </div>
            <button onClick={reset}
              className="px-6 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-medium transition">
              Réessayer
            </button>
          </div>
        )}

      </div>
    </div>
  );
}