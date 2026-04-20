import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Car, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [tab, setTab] = useState("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [regForm, setRegForm] = useState({
    nom: "",
    prenom: "",
    email: "",
    password: "",
    telephone: "",
  });

  const resetMessages = () => {
    setError(null);
    setSuccess(null);
  };

  // ── Changer de tab ─────────────────────────────────────
  const switchTab = (t) => {
    setTab(t);
    resetMessages();
  };

  // ── Sign In ────────────────────────────────────────────
  const handleLogin = async () => {
    if (!loginForm.email || !loginForm.password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }
    setLoading(true);
    resetMessages();
    try {
      await login(loginForm.email, loginForm.password);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.detail || "Email ou mot de passe incorrect.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ── Sign Up ────────────────────────────────────────────
  const handleRegister = async () => {
    if (
      !regForm.nom ||
      !regForm.prenom ||
      !regForm.email ||
      !regForm.password
    ) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    if (regForm.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    setLoading(true);
    resetMessages();
    try {
      await register(
        regForm.nom,
        regForm.prenom,
        regForm.email,
        regForm.password,
        regForm.telephone,
      );

      // ✅ Compte créé → retour sur login avec message succès
      setRegForm({
        nom: "",
        prenom: "",
        email: "",
        password: "",
        telephone: "",
      });
      setTab("login");
      setSuccess("Compte créé avec succès ! Connectez-vous maintenant.");
    } catch (err) {
      setError(err.response?.data?.detail || "Erreur lors de l'inscription.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition placeholder:text-muted";

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      {/* ── Background ── */}
      <div className="absolute inset-0 bg-dark" />
      <div className="absolute inset-0 bg-[url('https://i.pinimg.com/1200x/66/26/a0/6626a01d9c44f6bc33de334fbf72098b.jpg')] bg-cover bg-center opacity-10" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px]" />

      <div className="relative z-10 w-full max-w-md">
        {/* ── Logo ── */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <Car size={32} className="text-primary" />
          <span className="text-2xl font-black">
            AutoMarket<span className="text-primary">.</span>
          </span>
        </div>

        {/* ── Card ── */}
        <div className="bg-card border border-border rounded-2xl p-8">
          {/* Tabs */}
          <div className="flex bg-darker rounded-xl p-1 mb-8">
            <button
              onClick={() => switchTab("login")}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition ${
                tab === "login"
                  ? "bg-primary text-white"
                  : "text-muted hover:text-white"
              }`}
            >
              Se connecter
            </button>
            <button
              onClick={() => switchTab("register")}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition ${
                tab === "register"
                  ? "bg-primary text-white"
                  : "text-muted hover:text-white"
              }`}
            >
              S'inscrire
            </button>
          </div>

          {/* ════════════════════════════════
              SIGN IN
          ════════════════════════════════ */}
          {tab === "login" && (
            <div className="space-y-4">
              {/* Message succès après inscription */}
              {success && (
                <div className="flex gap-2 bg-green-500/10 border border-green-500/30 rounded-xl p-3">
                  <CheckCircle
                    size={16}
                    className="text-green-400 shrink-0 mt-0.5"
                  />
                  <p className="text-green-400 text-xs">{success}</p>
                </div>
              )}

              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                  Email
                </label>
                <input
                  type="email"
                  placeholder="votre@email.com"
                  value={loginForm.email}
                  onChange={(e) =>
                    setLoginForm({ ...loginForm, email: e.target.value })
                  }
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="••••••••"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm({ ...loginForm, password: e.target.value })
                    }
                    onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {/* Erreur login */}
              {error && (
                <div className="flex gap-2 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                  <AlertCircle
                    size={16}
                    className="text-red-500 shrink-0 mt-0.5"
                  />
                  <p className="text-red-400 text-xs">{error}</p>
                </div>
              )}

              <button
                onClick={handleLogin}
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" />
                    Connexion...
                  </>
                ) : (
                  "Se connecter"
                )}
              </button>

              {/* Lien vers inscription */}
              <p className="text-center text-muted text-xs mt-2">
                Pas encore de compte ?{" "}
                <button
                  onClick={() => switchTab("register")}
                  className="text-primary hover:underline"
                >
                  S'inscrire
                </button>
              </p>
            </div>
          )}

          {/* ════════════════════════════════
              SIGN UP
          ════════════════════════════════ */}
          {tab === "register" && (
            <div className="space-y-4">
              {/* Nom + Prénom */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                    Nom <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ben Ali"
                    value={regForm.nom}
                    onChange={(e) =>
                      setRegForm({ ...regForm, nom: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                    Prénom <span className="text-primary">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Ahmed"
                    value={regForm.prenom}
                    onChange={(e) =>
                      setRegForm({ ...regForm, prenom: e.target.value })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                  Email <span className="text-primary">*</span>
                </label>
                <input
                  type="email"
                  placeholder="votre@email.com"
                  value={regForm.email}
                  onChange={(e) =>
                    setRegForm({ ...regForm, email: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              {/* Mot de passe */}
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                  Mot de passe <span className="text-primary">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Minimum 6 caractères"
                    value={regForm.password}
                    onChange={(e) =>
                      setRegForm({ ...regForm, password: e.target.value })
                    }
                    className={`${inputClass} pr-12`}
                  />
                  <button
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                {/* Indicateur force mot de passe */}
                {regForm.password && (
                  <div className="mt-2 flex gap-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition ${
                          regForm.password.length >= i * 3
                            ? i === 1
                              ? "bg-red-500"
                              : i === 2
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                  Téléphone
                </label>
                <input
                  type="tel"
                  placeholder="+216 XX XXX XXX"
                  value={regForm.telephone}
                  onChange={(e) =>
                    setRegForm({ ...regForm, telephone: e.target.value })
                  }
                  className={inputClass}
                />
              </div>

              {/* Erreur inscription */}
              {error && (
                <div className="flex gap-2 bg-red-500/10 border border-red-500/30 rounded-xl p-3">
                  <AlertCircle
                    size={16}
                    className="text-red-500 shrink-0 mt-0.5"
                  />
                  <p className="text-red-400 text-xs">{error}</p>
                </div>
              )}

              <button
                onClick={handleRegister}
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-red-700 text-white font-bold rounded-xl transition disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin border-2 border-white/30 border-t-white rounded-full w-4 h-4" />
                    Inscription...
                  </>
                ) : (
                  "Créer mon compte"
                )}
              </button>

              {/* Lien vers login */}
              <p className="text-center text-muted text-xs mt-2">
                Déjà un compte ?{" "}
                <button
                  onClick={() => switchTab("login")}
                  className="text-primary hover:underline"
                >
                  Se connecter
                </button>
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-muted text-xs mt-6">
          En continuant, vous acceptez nos{" "}
          <span className="text-primary cursor-pointer hover:underline">
            CGU
          </span>{" "}
          et notre{" "}
          <span className="text-primary cursor-pointer hover:underline">
            Politique de confidentialité
          </span>
        </p>
      </div>
    </div>
  );
}
