import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  User, Phone, MapPin, FileText, Camera,
  Save, Eye, EyeOff, CheckCircle, AlertCircle, Mail,
  Shield, UserCircle, X
} from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const GOUVERNORATS = [
  "Tunis", "Ariana", "Ben Arous", "Manouba", "Nabeul", "Zaghouan", "Bizerte", "Béja",
  "Jendouba", "Kef", "Siliana", "Sousse", "Monastir", "Mahdia", "Sfax", "Kairouan",
  "Kasserine", "Sidi Bouzid", "Gabès", "Médenine", "Tataouine", "Gafsa", "Tozeur", "Kébili"
];

// ── Helpers ───────────────────────────────────────────────────────────────────

// Fetch an image through axios so ngrok headers are included,
// then return a local blob URL the <img> can use without CORS issues.
async function fetchAvatarBlob(url) {
  if (!url) return null;
  try {
    const res = await axios.get(url, {
      responseType: "blob",
      headers: { "ngrok-skip-browser-warning": "true" },
    });
    return URL.createObjectURL(res.data);
  } catch (err) {
    console.error("[Avatar] blob fetch failed:", err);
    return null;
  }
}

// Revoke a blob URL if it is one, to avoid memory leaks.
function revokeBlobUrl(url) {
  if (url && url.startsWith("blob:")) URL.revokeObjectURL(url);
}

export default function Profile() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const prevBlobRef = useRef(null); // track blob URLs so we can revoke old ones

  const getToken = () => localStorage.getItem("token");

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("info");

  // avatarSrc is always either a blob: URL or null — never a remote URL.
  // This sidesteps every CORS / ngrok interstitial issue for <img> tags.
  const [avatarSrc, setAvatarSrc] = useState(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [form, setForm] = useState({
    nom: "", prenom: "", email: "", telephone: "",
    gouvernorat: "", bio: "",
    current_password: "", new_password: "", confirm_password: ""
  });

  const [showPw, setShowPw] = useState({ current: false, new: false, confirm: false });

  // Helper to update avatarSrc and revoke the previous blob
  const setAvatarBlob = (blobUrl) => {
    revokeBlobUrl(prevBlobRef.current);
    prevBlobRef.current = blobUrl;
    setAvatarSrc(blobUrl);
    setAvatarBroken(false);
  };

  // Revoke blob on unmount
  useEffect(() => {
    return () => revokeBlobUrl(prevBlobRef.current);
  }, []);

  // ── Fetch profile ───────────────────────────────────────────────────────────
  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(
          "https://tricky-suspense-refurnish.ngrok-free.dev/auth/profile",
          {
            headers: {
              Authorization: `Bearer ${getToken()}`,
              "ngrok-skip-browser-warning": "true",
            },
          }
        );
        const data = res.data;
        console.log("[Profile] fetched:", data);

        setProfile(data);
        setForm({
          nom: data.nom || "", prenom: data.prenom || "",
          email: data.email || "", telephone: data.telephone || "",
          gouvernorat: data.gouvernorat || "", bio: data.bio || "",
          current_password: "", new_password: "", confirm_password: ""
        });

        // Fetch avatar as a blob so ngrok headers are sent
        if (data.avatar_url) {
          const blob = await fetchAvatarBlob(data.avatar_url);
          setAvatarBlob(blob);
        }
      } catch (err) {
        console.error("[Profile] fetch error:", err);
        setError("Impossible de charger le profil.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  // ── Avatar upload ───────────────────────────────────────────────────────────
  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Show an instant local preview
    const localBlob = URL.createObjectURL(file);
    setAvatarBlob(localBlob);
    setAvatarLoading(true);
    setError("");

    try {
      const fd = new FormData();
      fd.append("file", file);

      const res = await axios.post(
        "https://tricky-suspense-refurnish.ngrok-free.dev/auth/avatar",
        fd,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
            "Content-Type": "multipart/form-data",
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      console.log("[Avatar] upload response:", res.data);
      const newUrl = res.data.avatar_url;

      if (!newUrl) {
        setError("Photo uploadée mais l'URL de retour est manquante.");
        return;
      }

      // Re-fetch the server image as a blob (with ngrok headers)
      const serverBlob = await fetchAvatarBlob(newUrl);
      if (serverBlob) {
        setAvatarBlob(serverBlob);
      }
      // If blob fetch failed, keep the local preview — still looks correct

      setProfile(p => ({ ...p, avatar_url: newUrl }));
      updateUser({ avatar_url: newUrl });

    } catch (err) {
      console.error("[Avatar] upload error:", err);
      // Revert to previous server avatar
      if (profile?.avatar_url) {
        const fallback = await fetchAvatarBlob(profile.avatar_url);
        setAvatarBlob(fallback);
      } else {
        setAvatarBlob(null);
      }
      setError("Erreur lors du téléchargement de la photo.");
    } finally {
      setAvatarLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ── Save profile ────────────────────────────────────────────────────────────
  const handleSave = async () => {
    setError(""); setSuccess("");

    if (form.new_password || form.confirm_password) {
      if (form.new_password !== form.confirm_password) {
        setError("Les nouveaux mots de passe ne correspondent pas."); return;
      }
      if (form.new_password.length < 6) {
        setError("Le nouveau mot de passe doit contenir au moins 6 caractères."); return;
      }
    }

    const emailChanged = form.email !== profile?.email;
    const passwordChanged = form.new_password.length > 0;

    if ((emailChanged || passwordChanged) && !form.current_password) {
      setError("Veuillez saisir votre mot de passe actuel pour modifier l'email ou le mot de passe."); return;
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
        new_password: passwordChanged ? form.new_password : null,
      };

      const res = await axios.put(
        "https://tricky-suspense-refurnish.ngrok-free.dev/auth/profile",
        payload,
        {
          headers: {
            Authorization: `Bearer ${getToken()}`,
            "ngrok-skip-browser-warning": "true",
          },
        }
      );

      if (res.data.access_token) {
        localStorage.setItem("token", res.data.access_token);
        axios.defaults.headers.common["Authorization"] = `Bearer ${res.data.access_token}`;
      }

      const updatedUser = {
        id: res.data.id,
        nom: res.data.nom,
        prenom: res.data.prenom,
        email: res.data.email,
        telephone: res.data.telephone,
        gouvernorat: res.data.gouvernorat,
        bio: res.data.bio,
        avatar_url: res.data.avatar_url || profile?.avatar_url,
      };

      updateUser(updatedUser);
      setProfile(updatedUser);
      setForm(f => ({ ...f, ...updatedUser, current_password: "", new_password: "", confirm_password: "" }));
      setSuccess("Profil mis à jour avec succès ! Redirection...");
      setTimeout(() => { logout(); navigate("/login"); }, 2000);

    } catch (e) {
      setError(e.response?.data?.detail || "Erreur lors de la mise à jour.");
    } finally {
      setSaving(false);
    }
  };

  // ── Display helpers ─────────────────────────────────────────────────────────
  const initiale = (
    profile?.prenom?.charAt(0) ||
    profile?.nom?.charAt(0) ||
    user?.prenom?.charAt(0) ||
    "U"
  ).toUpperCase();

  const showImage = avatarSrc && !avatarBroken;

  // ── Loading screen ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
        <div style={{ fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a0a0f" }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 48, height: 48, borderRadius: "50%", border: "3px solid rgba(230,57,70,0.2)", borderTopColor: "#e63946", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
            <p style={{ color: "rgba(255,255,255,0.4)", marginTop: 16, fontSize: 14 }}>Chargement...</p>
          </div>
        </div>
      </>
    );
  }

  // ── Main render ─────────────────────────────────────────────────────────────
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: none; }
        }

        .prf-root {
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
          background: #0a0a0f;
          padding: 40px 16px 60px;
          position: relative;
          overflow-x: hidden;
        }
        .prf-root::before {
          content: '';
          position: fixed; top: -200px; right: -200px;
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(230,57,70,0.06) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
        }

        .prf-wrap {
          max-width: 720px; margin: 0 auto;
          position: relative; z-index: 1;
          animation: fadeUp 0.4s ease;
        }

        .prf-title { font-size: 28px; font-weight: 800; color: rgba(255,255,255,0.95); margin-bottom: 4px; }
        .prf-subtitle { font-size: 14px; color: rgba(255,255,255,0.35); margin-bottom: 32px; }

        .prf-hero {
          background: linear-gradient(135deg, rgba(230,57,70,0.08) 0%, rgba(255,255,255,0.03) 100%);
          border: 1px solid rgba(230,57,70,0.18);
          border-radius: 24px; padding: 28px;
          display: flex; align-items: center; gap: 24px;
          margin-bottom: 28px; position: relative; overflow: hidden;
        }
        .prf-hero::after {
          content: ''; position: absolute; top: 0; right: 0;
          width: 200px; height: 200px;
          background: radial-gradient(circle, rgba(230,57,70,0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .prf-avatar-wrap { position: relative; flex-shrink: 0; }
        .prf-avatar {
          width: 88px; height: 88px; border-radius: 22px;
          background: linear-gradient(135deg, #e63946, #9b2335);
          display: flex; align-items: center; justify-content: center;
          font-size: 32px; font-weight: 800; color: white;
          overflow: hidden;
          box-shadow: 0 8px 32px rgba(230,57,70,0.3);
          border: 2px solid rgba(230,57,70,0.3);
          user-select: none;
        }
        .prf-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }

        .prf-avatar-btn {
          position: absolute; bottom: -6px; right: -6px;
          width: 30px; height: 30px; border-radius: 10px;
          background: #e63946;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; border: 2px solid #0a0a0f; transition: all 0.2s;
        }
        .prf-avatar-btn:hover { background: #c1121f; transform: scale(1.1); }

        .prf-avatar-overlay {
          position: absolute; inset: 0; border-radius: 22px;
          background: rgba(0,0,0,0.5);
          display: flex; align-items: center; justify-content: center;
        }

        .prf-hero-info { flex: 1; min-width: 0; }
        .prf-hero-name { font-size: 22px; font-weight: 800; color: rgba(255,255,255,0.95); margin-bottom: 4px; }
        .prf-hero-email { font-size: 13px; color: rgba(255,255,255,0.4); display: flex; align-items: center; gap: 5px; margin-bottom: 10px; }
        .prf-hero-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(34,197,94,0.1); border: 1px solid rgba(34,197,94,0.2);
          border-radius: 20px; padding: 3px 10px;
          font-size: 11px; font-weight: 600; color: #22c55e;
        }

        .prf-tabs {
          display: flex; gap: 4px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 16px; padding: 4px; margin-bottom: 24px;
        }
        .prf-tab {
          flex: 1; display: flex; align-items: center; justify-content: center;
          gap: 8px; padding: 10px 16px; border-radius: 12px;
          border: none; cursor: pointer;
          font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600;
          transition: all 0.2s; background: transparent; color: rgba(255,255,255,0.35);
        }
        .prf-tab:hover { color: rgba(255,255,255,0.6); background: rgba(255,255,255,0.04); }
        .prf-tab.active { background: rgba(230,57,70,0.15); color: #e63946; border: 1px solid rgba(230,57,70,0.25); }

        .prf-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 20px; padding: 28px; margin-bottom: 16px; }
        .prf-card-title {
          font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.6);
          text-transform: uppercase; letter-spacing: 0.07em; margin-bottom: 20px;
          display: flex; align-items: center; gap: 8px;
        }
        .prf-card-title::after { content: ''; flex: 1; height: 1px; background: rgba(255,255,255,0.06); }

        .prf-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 540px) { .prf-grid { grid-template-columns: 1fr; } }

        .prf-field { display: flex; flex-direction: column; gap: 6px; }
        .prf-label { font-size: 12px; font-weight: 600; color: rgba(255,255,255,0.45); text-transform: uppercase; letter-spacing: 0.06em; display: flex; align-items: center; gap: 6px; }
        .prf-label-badge { background: rgba(245,158,11,0.15); border: 1px solid rgba(245,158,11,0.25); color: #f59e0b; font-size: 10px; font-weight: 700; border-radius: 6px; padding: 1px 6px; }

        .prf-input {
          background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 11px 14px;
          color: rgba(255,255,255,0.9); font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 500; outline: none; transition: all 0.2s; width: 100%;
        }
        .prf-input:focus { border-color: rgba(230,57,70,0.5); background: rgba(230,57,70,0.04); box-shadow: 0 0 0 3px rgba(230,57,70,0.08); }
        .prf-input::placeholder { color: rgba(255,255,255,0.2); }
        .prf-input option { background: #1a1a24; color: white; }

        .prf-textarea {
          background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 12px; padding: 11px 14px;
          color: rgba(255,255,255,0.9); font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 500; outline: none; transition: all 0.2s;
          width: 100%; resize: none;
        }
        .prf-textarea:focus { border-color: rgba(230,57,70,0.5); background: rgba(230,57,70,0.04); box-shadow: 0 0 0 3px rgba(230,57,70,0.08); }
        .prf-textarea::placeholder { color: rgba(255,255,255,0.2); }

        .prf-pw-wrap { position: relative; }
        .prf-pw-wrap .prf-input { padding-right: 44px; }
        .prf-pw-toggle { position: absolute; right: 14px; top: 50%; transform: translateY(-50%); background: none; border: none; cursor: pointer; color: rgba(255,255,255,0.3); transition: color 0.2s; display: flex; align-items: center; }
        .prf-pw-toggle:hover { color: rgba(255,255,255,0.7); }

        .prf-pw-checks { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 12px; padding: 14px 16px; display: flex; flex-direction: column; gap: 8px; }
        .prf-pw-check { display: flex; align-items: center; gap: 8px; font-size: 12px; font-weight: 500; }
        .prf-pw-check-icon { width: 18px; height: 18px; border-radius: 6px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .prf-pw-check.ok .prf-pw-check-icon { background: rgba(34,197,94,0.15); }
        .prf-pw-check.ok { color: #22c55e; }
        .prf-pw-check.nok .prf-pw-check-icon { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); }
        .prf-pw-check.nok { color: rgba(255,255,255,0.3); }

        .prf-alert { border-radius: 14px; padding: 14px 16px; display: flex; align-items: flex-start; gap: 10px; font-size: 13px; font-weight: 500; margin-bottom: 16px; }
        .prf-alert.success { background: rgba(34,197,94,0.08); border: 1px solid rgba(34,197,94,0.2); color: #22c55e; }
        .prf-alert.error { background: rgba(230,57,70,0.08); border: 1px solid rgba(230,57,70,0.2); color: #f87171; }

        .prf-save-btn {
          width: 100%; padding: 14px;
          background: linear-gradient(135deg, #e63946, #c1121f);
          color: white; border: none; border-radius: 14px;
          font-family: 'DM Sans', sans-serif; font-size: 15px; font-weight: 700;
          cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          box-shadow: 0 4px 20px rgba(230,57,70,0.3);
        }
        .prf-save-btn:hover { transform: translateY(-1px); box-shadow: 0 8px 28px rgba(230,57,70,0.4); }
        .prf-save-btn:active { transform: scale(0.98); }
        .prf-save-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }

        .prf-stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-top: 20px; }
        @media (max-width: 480px) { .prf-stats { grid-template-columns: 1fr; } }
        .prf-stat { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 16px; padding: 16px; }
        .prf-stat-label { font-size: 11px; font-weight: 600; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; }
        .prf-stat-value { font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.85); }
      `}</style>

      <div className="prf-root">
        <div className="prf-wrap">

          <h1 className="prf-title">Mon Profil</h1>
          <p className="prf-subtitle">Gérez vos informations personnelles et votre sécurité</p>

          {/* ── Hero ── */}
          <div className="prf-hero">
            <div className="prf-avatar-wrap">
              <div className="prf-avatar">
                {showImage ? (
                  <img
                    src={avatarSrc}
                    alt="avatar"
                    onError={() => {
                      console.warn("[Avatar] blob render failed");
                      setAvatarBroken(true);
                    }}
                  />
                ) : (
                  <span>{initiale}</span>
                )}
                {avatarLoading && (
                  <div className="prf-avatar-overlay">
                    <div style={{ width: 22, height: 22, borderRadius: "50%", border: "2.5px solid rgba(255,255,255,0.3)", borderTopColor: "white", animation: "spin 0.6s linear infinite" }} />
                  </div>
                )}
              </div>

              <label className="prf-avatar-btn" title="Changer la photo">
                <Camera size={14} color="white" />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatar}
                  style={{ display: "none" }}
                  disabled={avatarLoading}
                />
              </label>
            </div>

            <div className="prf-hero-info">
              <div className="prf-hero-name">{profile?.prenom} {profile?.nom}</div>
              <div className="prf-hero-email"><Mail size={13} />{profile?.email}</div>
              <div className="prf-hero-badge">
                <span style={{ width: 6, height: 6, background: "#22c55e", borderRadius: "50%" }} />
                Compte actif
              </div>
            </div>
          </div>

          {/* ── Tabs ── */}
          <div className="prf-tabs">
            <button className={`prf-tab ${activeTab === "info" ? "active" : ""}`} onClick={() => setActiveTab("info")}>
              <UserCircle size={16} />Informations
            </button>
            <button className={`prf-tab ${activeTab === "security" ? "active" : ""}`} onClick={() => setActiveTab("security")}>
              <Shield size={16} />Sécurité
            </button>
          </div>

          {/* ── Alerts ── */}
          {success && (
            <div className="prf-alert success">
              <CheckCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />{success}
            </div>
          )}
          {error && (
            <div className="prf-alert error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ flex: 1 }}>{error}</span>
              <button onClick={() => setError("")} style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", display: "flex", padding: 0 }}>
                <X size={16} />
              </button>
            </div>
          )}

          {/* ── TAB : Informations ── */}
          {activeTab === "info" && (
            <>
              <div className="prf-card">
                <div className="prf-card-title"><User size={14} />Identité</div>
                <div className="prf-grid">
                  <div className="prf-field">
                    <label className="prf-label">Prénom</label>
                    <input className="prf-input" type="text" value={form.prenom}
                      onChange={e => setField("prenom", e.target.value)} placeholder="Votre prénom" />
                  </div>
                  <div className="prf-field">
                    <label className="prf-label">Nom</label>
                    <input className="prf-input" type="text" value={form.nom}
                      onChange={e => setField("nom", e.target.value)} placeholder="Votre nom" />
                  </div>
                </div>
              </div>

              <div className="prf-card">
                <div className="prf-card-title"><Mail size={14} />Contact</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                  <div className="prf-field">
                    <label className="prf-label">
                      Email
                      {form.email !== profile?.email && <span className="prf-label-badge">Modifié</span>}
                    </label>
                    <input className="prf-input" type="email" value={form.email}
                      onChange={e => setField("email", e.target.value)} placeholder="votre@email.com" />
                  </div>
                  <div className="prf-grid">
                    <div className="prf-field">
                      <label className="prf-label"><Phone size={12} />Téléphone</label>
                      <input className="prf-input" type="tel" value={form.telephone}
                        onChange={e => setField("telephone", e.target.value)} placeholder="Ex: 22 222 222" />
                    </div>
                    <div className="prf-field">
                      <label className="prf-label"><MapPin size={12} />Gouvernorat</label>
                      <select className="prf-input" value={form.gouvernorat}
                        onChange={e => setField("gouvernorat", e.target.value)}>
                        <option value="">Sélectionner...</option>
                        {GOUVERNORATS.map(g => <option key={g} value={g}>{g}</option>)}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="prf-card">
                <div className="prf-card-title"><FileText size={14} />À propos</div>
                <div className="prf-field">
                  <label className="prf-label">Bio</label>
                  <textarea className="prf-textarea" rows={3} value={form.bio}
                    onChange={e => setField("bio", e.target.value)}
                    placeholder="Décrivez-vous en quelques mots..." />
                </div>
              </div>
            </>
          )}

          {/* ── TAB : Sécurité ── */}
          {activeTab === "security" && (
            <div className="prf-card">
              <div className="prf-card-title"><Shield size={14} />Changer le mot de passe</div>
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

                <div className="prf-field">
                  <label className="prf-label">Mot de passe actuel <span style={{ color: "#e63946" }}>*</span></label>
                  <div className="prf-pw-wrap">
                    <input className="prf-input" type={showPw.current ? "text" : "password"}
                      value={form.current_password}
                      onChange={e => setField("current_password", e.target.value)}
                      placeholder="Mot de passe actuel" />
                    <button type="button" className="prf-pw-toggle"
                      onClick={() => setShowPw(p => ({ ...p, current: !p.current }))}>
                      {showPw.current ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="prf-field">
                  <label className="prf-label">Nouveau mot de passe</label>
                  <div className="prf-pw-wrap">
                    <input className="prf-input" type={showPw.new ? "text" : "password"}
                      value={form.new_password}
                      onChange={e => setField("new_password", e.target.value)}
                      placeholder="Laissez vide pour ne pas changer" />
                    <button type="button" className="prf-pw-toggle"
                      onClick={() => setShowPw(p => ({ ...p, new: !p.new }))}>
                      {showPw.new ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                <div className="prf-field">
                  <label className="prf-label">Confirmer le nouveau mot de passe</label>
                  <div className="prf-pw-wrap">
                    <input className="prf-input" type={showPw.confirm ? "text" : "password"}
                      value={form.confirm_password}
                      onChange={e => setField("confirm_password", e.target.value)}
                      placeholder="Confirmez le nouveau mot de passe" />
                    <button type="button" className="prf-pw-toggle"
                      onClick={() => setShowPw(p => ({ ...p, confirm: !p.confirm }))}>
                      {showPw.confirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {form.new_password.length > 0 && (
                  <div className="prf-pw-checks">
                    {[
                      { ok: form.new_password.length >= 6, label: "Au moins 6 caractères" },
                      { ok: form.new_password === form.confirm_password && form.confirm_password.length > 0, label: "Les mots de passe correspondent" },
                    ].map((c, i) => (
                      <div key={i} className={`prf-pw-check ${c.ok ? "ok" : "nok"}`}>
                        <div className="prf-pw-check-icon">
                          {c.ok && <CheckCircle size={11} />}
                        </div>
                        {c.label}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Save ── */}
          <button className="prf-save-btn" onClick={handleSave} disabled={saving}>
            {saving
              ? <><div style={{ width: 18, height: 18, borderRadius: "50%", border: "2.5px solid rgba(255,255,255,0.3)", borderTopColor: "white", animation: "spin 0.7s linear infinite" }} />Sauvegarde...</>
              : <><Save size={18} />Sauvegarder les modifications</>
            }
          </button>

          {/* ── Stats ── */}
          <div className="prf-stats">
            <div className="prf-stat">
              <div className="prf-stat-label">Statut</div>
              <div className="prf-stat-value" style={{ color: "#22c55e", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ width: 7, height: 7, background: "#22c55e", borderRadius: "50%" }} />Actif
              </div>
            </div>
            <div className="prf-stat">
              <div className="prf-stat-label">Membre depuis</div>
              <div className="prf-stat-value">
                {profile?.created_at
                  ? new Date(profile.created_at).toLocaleDateString("fr-TN", { month: "short", year: "numeric" })
                  : "—"}
              </div>
            </div>
            <div className="prf-stat">
              <div className="prf-stat-label">Dernière modif.</div>
              <div className="prf-stat-value">
                {new Date().toLocaleDateString("fr-TN", { day: "numeric", month: "short" })}
              </div>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}