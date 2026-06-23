import { useState, useEffect } from "react";
import axios from "axios";

// ⚠️ VÉRIFIEZ BIEN QUE CETTE URL EST VOTRE URL NGROK ACTUELLE
const API_BASE = "https://tricky-suspense-refurnish.ngrok-free.dev";

export default function NgrokImage({ src, alt, className, onClick, style }) {
  const [blobUrl, setBlobUrl] = useState(null);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let localBlob = null;

    const fetchBlob = async () => {
      if (!src) return;

      // 1. Remplacer les anti-slashs Windows (\) par des slashs normaux (/)
      let cleanSrc = src.replace(/\\/g, "/");

      // 2. 🛡️ PROTECTION LOCALHOST (Mixed Content)
      // Si l'URL contient "localhost" ou "127.0.0.1", le navigateur bloque la requête car le site est en HTTPS (Ngrok)
      // On extrait la partie relative (/static/... ou /3d_models/...) et on force l'URL Ngrok
      if (cleanSrc.includes("localhost:") || cleanSrc.includes("127.0.0.1:")) {
        const staticIdx = cleanSrc.indexOf("/static/");
        const modelsIdx = cleanSrc.indexOf("/3d_models/");
        
        if (staticIdx !== -1) {
          cleanSrc = cleanSrc.substring(staticIdx);
        } else if (modelsIdx !== -1) {
          cleanSrc = cleanSrc.substring(modelsIdx);
        }
      }

      // 3. Si c'est une image externe pure (comme Unsplash), on l'utilise directement
      if (cleanSrc.startsWith("http") && !cleanSrc.includes("ngrok-free.dev")) {
        if (isMounted) setBlobUrl(cleanSrc);
        return;
      }

      // 4. Construire l'URL finale sécurisée sur la base de Ngrok
      const finalUrl = cleanSrc.startsWith("http") 
        ? cleanSrc 
        : `${API_BASE}${cleanSrc.startsWith("/") ? "" : "/"}${cleanSrc}`;

      console.log("[NgrokImage] Chargement sécurisé de :", finalUrl);

      try {
        const res = await axios.get(finalUrl, {
          responseType: "blob",
          headers: { "ngrok-skip-browser-warning": "true" },
        });

        if (isMounted) {
          localBlob = URL.createObjectURL(res.data);
          setBlobUrl(localBlob);
        }
      } catch (err) {
        console.error("[NgrokImage] Échec du chargement :", finalUrl, err);
        if (isMounted) {
          setHasError(true);
        }
      }
    };

    fetchBlob();

    return () => {
      isMounted = false;
      if (localBlob) {
        URL.revokeObjectURL(localBlob);
      }
    };
  }, [src]);

  // Si l'image est introuvable ou bloquée, on affiche un petit carré gris d'attente
  if (hasError) {
    return (
      <div className={`bg-gray-800 flex items-center justify-center ${className}`} style={style} onClick={onClick}>
        <span className="text-white/20 text-[10px]">Image</span>
      </div>
    );
  }

  // Pendant le chargement, effet "squelette" pulsé
  if (!blobUrl) {
    return <div className={`bg-white/10 animate-pulse ${className}`} style={style} />;
  }

  return <img src={blobUrl} alt={alt} className={className} onClick={onClick} style={style} />;
}