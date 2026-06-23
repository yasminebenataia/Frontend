import axios from "axios";

const API = axios.create({
  baseURL: "https://tricky-suspense-refurnish.ngrok-free.dev",
  headers: { "Content-Type": "application/json" },
});

export const predictPrice = async (formData) => {
  const payload = {
    Marque: formData.Marque,
    Kilometrage: parseFloat(formData.Kilometrage),
    Energie: formData.Energie,
    Boite_vitesse: formData.Boite_vitesse,
    Puissance_fiscale: parseInt(formData.Puissance_fiscale),
    Puissance_ch: formData.Puissance_ch
      ? parseInt(formData.Puissance_ch)
      : null,
    Transmission: formData.Transmission,
    Carrosserie: formData.Carrosserie,
    Proprietaires: parseInt(formData.Proprietaires),
    Gouvernorat: formData.Gouvernorat,
    Couleur_exterieure: formData.Couleur_exterieure || null,
    Couleur_interieure: formData.Couleur_interieure || null,
    Sellerie: formData.Sellerie || null,
    Nombre_places: formData.Nombre_places
      ? parseInt(formData.Nombre_places)
      : null,
    Nombre_portes: formData.Nombre_portes
      ? parseInt(formData.Nombre_portes)
      : null,
    Cylindree: formData.Cylindree ? parseFloat(formData.Cylindree) : null,
    age_voiture: formData.age_voiture ? parseInt(formData.age_voiture) : null,
  };

  const response = await API.post("/predict", payload);
  return response.data;
};

export default API;
