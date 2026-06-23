import { useState, useEffect } from "react";
import axios from "axios";

const API_BASE = "https://tricky-suspense-refurnish.ngrok-free.dev";

// ─── Gouvernorats propres extraits depuis les clés brutes du backend ──────────
// Le backend retourne des valeurs sales comme "KM PRIX NON SPÉCIFIÉ NÉGOCIABLE TUNIS"
// On extrait uniquement le nom du gouvernorat final.
const CLEAN_GOUVERNORATS = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan",
  "Bizerte", "Béja", "Jendouba", "Kef", "Siliana", "Sousse",
  "Monastir", "Mahdia", "Sfax", "Kairouan", "Kasserine", "Sidi Bouzid",
  "Gabès", "Médenine", "Tataouine", "Gafsa", "Tozeur", "Kébili",
];

// Normalise les valeurs catégorielles (UPPERCASE → Capitalize)
function capitalize(str) {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// Mappe les valeurs brutes du backend vers des labels lisibles
function normalizeOptions(rawOptions) {
  const normalized = {};

  // Catégoriels simples à normaliser
  const simpleFields = ["Energie", "Boite_vitesse", "Transmission", "Carrosserie", "Couleur_exterieure", "Couleur_interieure", "Sellerie"];

  for (const field of simpleFields) {
    if (rawOptions[field]) {
      // Déduplique + normalise la casse + filtre les valeurs parasites
      const seen = new Set();
      normalized[field] = rawOptions[field]
        .map(capitalize)
        .filter((v) => {
          const key = v.toUpperCase();
          if (seen.has(key)) return false;
          seen.add(key);
          return v.length < 30; // filtre les valeurs trop longues (données sales)
        })
        .sort();
    }
  }

  // Marques : uppercase → Title Case
  if (rawOptions["Marque"]) {
    const seen = new Set();
    normalized["Marque"] = rawOptions["Marque"]
      .map((m) => m.split(" ").map(capitalize).join(" "))
      .filter((v) => {
        const key = v.toUpperCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return v.length < 25;
      })
      .sort();
  }

  // Gouvernorats : on utilise la liste propre (les données brutes sont trop sales)
  normalized["Gouvernorat"] = CLEAN_GOUVERNORATS;

  // Numériques : garder tels quels
  const numericFields = ["Puissance_fiscale", "Puissance_ch", "Nombre_places", "Nombre_portes", "Cylindree"];
  for (const field of numericFields) {
    if (rawOptions[field]) {
      normalized[field] = rawOptions[field];
    }
  }

  return normalized;
}

// ─── Hook principal ───────────────────────────────────────────────────────────
export function useOptions() {
  const [options, setOptions]               = useState(null);
  const [numericRanges, setNumericRanges]   = useState(null);
  const [loading, setLoading]               = useState(true);
  const [error, setError]                   = useState(null);

  useEffect(() => {
    let cancelled = false;

    const fetchOptions = async () => {
      try {
        setLoading(true);
        setError(null);
        const { data } = await axios.get(`${API_BASE}/options`);

        if (cancelled) return;

        const cleanedOptions = normalizeOptions(data.options || {});
        setOptions(cleanedOptions);
        setNumericRanges(data.numeric_ranges || {});
      } catch (err) {
        if (cancelled) return;
        console.error("[useOptions] Erreur fetch /options:", err);
        setError(
          err.response
            ? `Erreur serveur ${err.response.status}: ${err.response.data?.detail || "Inconnue"}`
            : "Impossible de contacter le backend (https://tricky-suspense-refurnish.ngrok-free.dev). Vérifiez que FastAPI est démarré."
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchOptions();
    return () => { cancelled = true; };
  }, []);

  // Retry manuel
  const retry = () => {
    setOptions(null);
    setNumericRanges(null);
    setError(null);
    setLoading(true);
    axios.get(`${API_BASE}/options`)
      .then(({ data }) => {
        setOptions(normalizeOptions(data.options || {}));
        setNumericRanges(data.numeric_ranges || {});
      })
      .catch((err) => {
        setError(
          err.response
            ? `Erreur serveur ${err.response.status}`
            : "Impossible de contacter le backend."
        );
      })
      .finally(() => setLoading(false));
  };

  return { options, numericRanges, loading, error, retry };
}