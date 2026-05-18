import { useEffect, useRef, useState } from "react";
import { Box, AlertCircle, Loader2 } from "lucide-react";

export default function CarViewer3D({ modelUrl }) {
  const containerRef = useRef(null);
  const [viewerReady, setViewerReady] = useState(false);
  const [viewerError, setViewerError] = useState(false);
  const [loading, setLoading] = useState(true);

  // ✅ Charger model-viewer une seule fois
  useEffect(() => {
    if (customElements.get("model-viewer")) {
      setViewerReady(true);
      return;
    }
    const script = document.createElement("script");
    script.type = "module";
    script.src = "https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js";
    script.onload = () => setViewerReady(true);
    script.onerror = () => {
      console.error("Impossible de charger model-viewer");
      setViewerError(true);
    };
    document.head.appendChild(script);
  }, []);

  // ✅ Attacher les listeners sur model-viewer après rendu
  useEffect(() => {
    if (!viewerReady || !containerRef.current) return;

    const timer = setTimeout(() => {
      const mv = containerRef.current?.querySelector("model-viewer");
      if (!mv) return;

      const handleLoad = () => {
        console.log("✅ model-viewer: modèle chargé");
        setLoading(false);
      };
      const handleError = (e) => {
        console.error("❌ model-viewer erreur:", e.detail || e);
        setViewerError(true);
        setLoading(false);
      };
      const handleProgress = (e) => {
        console.log("⏳ Chargement:", Math.round(e.detail.totalProgress * 100) + "%");
      };

      mv.addEventListener("load", handleLoad);
      mv.addEventListener("error", handleError);
      mv.addEventListener("progress", handleProgress);

      return () => {
        mv.removeEventListener("load", handleLoad);
        mv.removeEventListener("error", handleError);
        mv.removeEventListener("progress", handleProgress);
      };
    }, 300);

    return () => clearTimeout(timer);
  }, [viewerReady, modelUrl]);

  if (!modelUrl) return null;

  if (viewerError) {
    return (
      <div
        className="w-full rounded-2xl border border-red-500/30 bg-card flex items-center justify-center"
        style={{ height: "300px" }}
      >
        <div className="text-center space-y-2 px-4">
          <AlertCircle size={36} className="text-red-400 mx-auto" />
          <p className="text-red-400 text-sm font-medium">Erreur d'affichage du modèle</p>
          <p className="text-muted text-xs">
            Le fichier GLB est peut-être invalide ou le chargement a échoué.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="w-full rounded-2xl overflow-hidden border border-border bg-card relative"
      style={{ height: "300px" }}
    >
      {/* Label */}
      <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 bg-black/60 text-white/70 text-xs px-2.5 py-1 rounded-lg pointer-events-none">
        <Box size={12} />
        Vue 3D interactive
      </div>

      {/* Spinner pendant le chargement */}
      {loading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-card/80">
          <div className="text-center space-y-2">
            <Loader2 size={32} className="text-primary animate-spin mx-auto" />
            <p className="text-muted text-xs">Chargement du modèle...</p>
          </div>
        </div>
      )}

      {/* Hint rotation */}
      {!loading && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 bg-black/50 text-white/50 text-xs px-3 py-1 rounded-full pointer-events-none">
          Faites glisser pour faire tourner
        </div>
      )}

      {/* model-viewer — uniquement si le script est chargé */}
      {viewerReady && (
        <model-viewer
          src={modelUrl}
          alt="Modèle 3D de la voiture"
          auto-rotate
          camera-controls
          shadow-intensity="1"
          environment-image="neutral"
          style={{ width: "100%", height: "100%", background: "transparent" }}
        />
      )}
    </div>
  );
}