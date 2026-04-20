import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, Phone, MapPin, FileText, Camera,
  Save, Lock, Eye, EyeOff, CheckCircle, AlertCircle, Mail
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const GOUVERNORATS = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte", "Béja",
  "Jendouba", "Kef", "Siliana", "Sousse", "Monastir", "Mahdia", "Sfax", "Kairouan",
  "Kasserine", "Sidi Bouzid", "Gabès", "Médenine", "Tataouine", "Gafsa", "Tozeur", "Kébili"
];

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [avatarLoading, setAvatarLoading] = useState(false);

  const [form, setForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    telephone: "",
    gouvernorat: "",
    bio: "",
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const [showPw, setShowPw] = useState({
    current: false,
    new: false,
    confirm: false
  });

  useEffect(() => {
    axios.get("http://localhost:8000/auth/profile", {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setProfile(res.data);
      setForm({
        nom: res.data.nom || "",
        prenom: res.data.prenom || "",
        email: res.data.email || "",
        telephone: res.data.telephone || "",
        gouvernorat: res.data.gouvernorat || "",
        bio: res.data.bio || "",
        current_password: "",
        new_password: "",
        confirm_password: ""
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setAvatarLoading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await axios.post("http://localhost:8000/auth/avatar", fd, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });
      const newAvatarUrl = res.data.avatar_url;
      setProfile(p => ({ ...p, avatar_url: newAvatarUrl }));
      updateUser({ avatar_url: newAvatarUrl });
    } catch {
      setError("Erreur lors du téléchargement de la photo.");
    } finally {
      setAvatarLoading(false);
    }
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (form.new_password || form.confirm_password) {
      if (form.new_password !== form.confirm_password) {
        setError("Les nouveaux mots de passe ne correspondent pas.");
        return;
      }
      if (form.new_password.length < 6) {
        setError("Le nouveau mot de passe doit contenir au moins 6 caractères.");
        return;
      }
    }

    const emailChanged = form.email !== profile?.email;
    const passwordChanged = form.new_password.length > 0;
    if ((emailChanged || passwordChanged) && !form.current_password) {
      setError("Veuillez saisir votre mot de passe actuel pour modifier l'email ou le mot de passe.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        nom: form.nom || null,
        prenom: form.prenom || null,
        telephone: form.telephone || null,
        gouvernorat: form.gouvernorat || null,
        bio: form.bio || null,
        email: emailChanged ? form.email : null,
        current_password: (emailChanged || passwordChanged) ? form.current_password : null,
        new_password: passwordChanged ? form.new_password : null
      };

      const res = await axios.put("http://localhost:8000/auth/profile", payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.data.access_token) {
        const newToken = res.data.access_token;
        localStorage.setItem("token", newToken);
        axios.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;
      }

      const updatedUser = {
        id: res.data.id,
        nom: res.data.nom,
        prenom: res.data.prenom,
        email: res.data.email,
        telephone: res.data.telephone,
        gouvernorat: res.data.gouvernorat,
        bio: res.data.bio,
        avatar_url: res.data.avatar_url || profile?.avatar_url
      };

      updateUser(updatedUser);
      setProfile(updatedUser);
      setForm({
        ...form,
        nom: updatedUser.nom || "",
        prenom: updatedUser.prenom || "",
        email: updatedUser.email || "",
        telephone: updatedUser.telephone || "",
        gouvernorat: updatedUser.gouvernorat || "",
        bio: updatedUser.bio || "",
        current_password: "",
        new_password: "",
        confirm_password: ""
      });

      setSuccess("Profil mis à jour avec succès ! Redirection vers la connexion...");

      // ✅ Déconnexion + redirection vers login
      setTimeout(() => {
        logout();
        navigate("/login");
      }, 2000);
    } catch (e) {
      setError(e.response?.data?.detail || "Erreur lors de la mise à jour.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-20 text-center">
        <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-10 h-10 mx-auto" />
        <p className="text-muted mt-4">Chargement du profil...</p>
      </div>
    );
  }

  const initiale = profile?.prenom?.charAt(0).toUpperCase() || "U";

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      {/* Header avec avatar */}
      <div className="bg-card border border-border rounded-2xl p-8 mb-6">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden bg-primary/20 border-2 border-primary/30 flex items-center justify-center">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-primary font-black text-4xl">{initiale}</span>
              )}
            </div>
            <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary hover:bg-red-700 rounded-full flex items-center justify-center cursor-pointer transition shadow-lg">
              {avatarLoading ? (
                <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" />
              ) : (
                <Camera size={14} className="text-white" />
              )}
              <input type="file" accept="image/*" onChange={handleAvatar} className="hidden" />
            </label>
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">
              {profile?.prenom} {profile?.nom}
            </h1>
            <p className="text-muted text-sm mt-1">{profile?.email}</p>
            {profile?.gouvernorat && (
              <p className="text-muted text-xs flex items-center gap-1 mt-1">
                <MapPin size={12} /> {profile.gouvernorat}
              </p>
            )}
            <p className="text-muted text-xs mt-2">
              Membre depuis {new Date(profile?.created_at).toLocaleDateString("fr-TN", { month: "long", year: "numeric" })}
            </p>
          </div>
        </div>
        {profile?.bio && (
          <p className="text-muted text-sm mt-4 pt-4 border-t border-border/50 italic">
            "{profile.bio}"
          </p>
        )}
      </div>

      {/* Formulaire unique */}
      <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
        <h2 className="font-bold text-sm uppercase tracking-wider text-primary">
          Modifier mes informations
        </h2>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted uppercase tracking-wider block mb-1">Prénom</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={form.prenom}
                onChange={(e) => setField("prenom", e.target.value)}
                className="w-full bg-darker border border-border text-white text-sm pl-9 pr-4 py-3 rounded-xl outline-none focus:border-primary transition"
                placeholder="Votre prénom"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted uppercase tracking-wider block mb-1">Nom</label>
            <div className="relative">
              <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={form.nom}
                onChange={(e) => setField("nom", e.target.value)}
                className="w-full bg-darker border border-border text-white text-sm pl-9 pr-4 py-3 rounded-xl outline-none focus:border-primary transition"
                placeholder="Votre nom"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs text-muted uppercase tracking-wider block mb-1">
            Email
            {form.email !== profile?.email && (
              <span className="ml-2 text-yellow-400 normal-case text-[10px]">⚠ modifié — mot de passe requis</span>
            )}
          </label>
          <div className="relative">
            <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="email"
              value={form.email}
              onChange={(e) => setField("email", e.target.value)}
              className="w-full bg-darker border border-border text-white text-sm pl-9 pr-4 py-3 rounded-xl outline-none focus:border-primary transition"
              placeholder="votre@email.com"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-muted uppercase tracking-wider block mb-1">Téléphone</label>
          <div className="relative">
            <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="tel"
              value={form.telephone}
              onChange={(e) => setField("telephone", e.target.value)}
              className="w-full bg-darker border border-border text-white text-sm pl-9 pr-4 py-3 rounded-xl outline-none focus:border-primary transition"
              placeholder="Ex: 22 222 222"
            />
          </div>
        </div>

        <div>
          <label className="text-xs text-muted uppercase tracking-wider block mb-1">Gouvernorat</label>
          <div className="relative">
            <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <select
              value={form.gouvernorat}
              onChange={(e) => setField("gouvernorat", e.target.value)}
              className="w-full bg-darker border border-border text-white text-sm pl-9 pr-4 py-3 rounded-xl outline-none focus:border-primary transition appearance-none"
            >
              <option value="">Sélectionner...</option>
              {GOUVERNORATS.map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-muted uppercase tracking-wider block mb-1">Bio</label>
          <div className="relative">
            <FileText size={14} className="absolute left-3 top-3.5 text-muted" />
            <textarea
              value={form.bio}
              onChange={(e) => setField("bio", e.target.value)}
              rows={3}
              placeholder="Décrivez-vous en quelques mots..."
              className="w-full bg-darker border border-border text-white text-sm pl-9 pr-4 py-3 rounded-xl outline-none focus:border-primary transition resize-none"
            />
          </div>
        </div>

        <div className="border-t border-border/50 pt-5 mt-2">
          <h3 className="font-bold text-sm uppercase tracking-wider text-primary mb-3">Sécurité</h3>

          <div className="mb-4">
            <label className="text-xs text-muted uppercase tracking-wider block mb-1">
              Mot de passe actuel <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type={showPw.current ? "text" : "password"}
                value={form.current_password}
                onChange={(e) => setField("current_password", e.target.value)}
                placeholder="Mot de passe actuel"
                className="w-full bg-darker border border-border text-white text-sm pl-9 pr-10 py-3 rounded-xl outline-none focus:border-primary transition"
              />
              <button
                type="button"
                onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
              >
                {showPw.current ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-xs text-muted uppercase tracking-wider block mb-1">Nouveau mot de passe</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type={showPw.new ? "text" : "password"}
                value={form.new_password}
                onChange={(e) => setField("new_password", e.target.value)}
                placeholder="Laisser vide pour ne pas changer"
                className="w-full bg-darker border border-border text-white text-sm pl-9 pr-10 py-3 rounded-xl outline-none focus:border-primary transition"
              />
              <button
                type="button"
                onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
              >
                {showPw.new ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>

          <div className="mb-4">
            <label className="text-xs text-muted uppercase tracking-wider block mb-1">Confirmer le nouveau mot de passe</label>
            <div className="relative">
              <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type={showPw.confirm ? "text" : "password"}
                value={form.confirm_password}
                onChange={(e) => setField("confirm_password", e.target.value)}
                placeholder="Confirmer le nouveau mot de passe"
                className="w-full bg-darker border border-border text-white text-sm pl-9 pr-10 py-3 rounded-xl outline-none focus:border-primary transition"
              />
              <button
                type="button"
                onClick={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
              >
                {showPw.confirm ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {form.new_password.length > 0 && (
              <div className="mt-2 space-y-1">
                <div className={`flex items-center gap-2 text-xs ${form.new_password.length >= 6 ? "text-green-400" : "text-muted"}`}>
                  <span>{form.new_password.length >= 6 ? "✓" : "○"}</span> Au moins 6 caractères
                </div>
                <div className={`flex items-center gap-2 text-xs ${form.new_password === form.confirm_password && form.confirm_password.length > 0 ? "text-green-400" : "text-muted"}`}>
                  <span>{form.new_password === form.confirm_password && form.confirm_password.length > 0 ? "✓" : "○"}</span> Les mots de passe correspondent
                </div>
              </div>
            )}
          </div>
        </div>

        {success && (
          <div className="flex items-center gap-2 p-3 bg-green-500/10 border border-green-500/30 rounded-xl text-green-400 text-sm">
            <CheckCircle size={16} /> {success}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {saving ? (
            <><span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" /> Sauvegarde en cours...</>
          ) : (
            <><Save size={16} /> Sauvegarder toutes les modifications</>
          )}
        </button>
      </div>
    </div>
  );
}