import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Bot, User, Loader2, Sparkles } from "lucide-react";

// ─── Markdown renderer minimaliste ───────────────────────────────────────────
function MarkdownText({ text }) {
  const lines = text.split("\n");

  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        // Titre **texte**
        if (/^\*\*(.+)\*\*$/.test(line.trim())) {
          return (
            <p key={i} className="font-bold text-white text-sm">
              {line.replace(/\*\*/g, "")}
            </p>
          );
        }
        // Bullet point *   texte
        if (/^\*\s+/.test(line)) {
          const content = line.replace(/^\*\s+/, "").replace(/\*\*(.+?)\*\*/g, "$1");
          const parts = line.replace(/^\*\s+/, "").split(/\*\*(.+?)\*\*/g);
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="text-primary mt-1 shrink-0">▸</span>
              <p className="text-sm text-gray-200 leading-relaxed">
                {parts.map((part, j) =>
                  j % 2 === 1 ? (
                    <span key={j} className="font-semibold text-white">
                      {part}
                    </span>
                  ) : (
                    part
                  )
                )}
              </p>
            </div>
          );
        }
        // Ligne vide
        if (line.trim() === "") return <div key={i} className="h-1" />;
        // Texte normal avec **bold**
        const parts = line.split(/\*\*(.+?)\*\*/g);
        return (
          <p key={i} className="text-sm text-gray-200 leading-relaxed">
            {parts.map((part, j) =>
              j % 2 === 1 ? (
                <span key={j} className="font-semibold text-white">
                  {part}
                </span>
              ) : (
                part
              )
            )}
          </p>
        );
      })}
    </div>
  );
}

// ─── Suggestions rapides ──────────────────────────────────────────────────────
const SUGGESTIONS = [
  "Voitures tendance 🔥",
  "Voitures moins de 10 000 DT",
  "Meilleure marque fiable",
  "SUV ou Berline ?",
];

// ─── Composant principal ──────────────────────────────────────────────────────
export default function ChatBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Bonjour 👋 Je suis **AutoAI**, votre assistant automobile.\n\nPosez-moi n'importe quelle question sur le marché : tendances, prix, marques, modèles...",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasNewMessage, setHasNewMessage] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll vers le bas
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Focus sur l'input à l'ouverture
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
      setHasNewMessage(false);
    }
  }, [isOpen]);

  // Construire l'historique pour l'API
  const buildHistory = () => {
    return messages.slice(1).map((m) => ({
      role: m.role,
      content: m.content,
    }));
  };

  const sendMessage = async (text) => {
    const question = (text || input).trim();
    if (!question || loading) return;

    const userMsg = { role: "user", content: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("https://tricky-suspense-refurnish.ngrok-free.dev/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          history: buildHistory(),
        }),
      });

      if (!response.ok) throw new Error("Erreur serveur");

      const data = await response.json();
      const botMsg = {
        role: "assistant",
        content: data.answer || "Je n'ai pas pu répondre à cette question.",
      };
      setMessages((prev) => [...prev, botMsg]);

      // Badge si le chat est fermé
      if (!isOpen) setHasNewMessage(true);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "❌ Je ne peux pas me connecter au serveur. Vérifiez que le backend est bien démarré.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* ── Panneau de chat ─────────────────────────────── */}
      <div
        className={`fixed bottom-24 right-6 z-50 flex flex-col transition-all duration-300 ease-out ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-6 pointer-events-none"
        }`}
        style={{ width: "380px", height: "540px" }}
      >
        <div
          className="flex flex-col h-full rounded-2xl overflow-hidden shadow-2xl border border-white/10"
          style={{ background: "#0d0d0f" }}
        >
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b border-white/10"
            style={{ background: "#111113" }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                  <Bot size={18} className="text-primary" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[#111113]" />
              </div>
              <div>
                <p className="text-white text-sm font-bold leading-none">AutoAI</p>
                <p className="text-green-400 text-xs mt-0.5">En ligne · Prêt à vous aider</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <X size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 scrollbar-thin scrollbar-thumb-white/10">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                {/* Avatar */}
                <div className="shrink-0">
                  {msg.role === "assistant" ? (
                    <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mt-0.5">
                      <Bot size={13} className="text-primary" />
                    </div>
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-white/10 border border-white/20 flex items-center justify-center mt-0.5">
                      <User size={13} className="text-gray-300" />
                    </div>
                  )}
                </div>

                {/* Bulle */}
                <div
                  className={`max-w-[78%] rounded-2xl px-3.5 py-2.5 ${
                    msg.role === "user"
                      ? "bg-primary text-white rounded-tr-sm"
                      : "rounded-tl-sm border border-white/8"
                  }`}
                  style={
                    msg.role === "assistant"
                      ? { background: "#1a1a1f" }
                      : {}
                  }
                >
                  {msg.role === "assistant" ? (
                    <MarkdownText text={msg.content} />
                  ) : (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  )}
                </div>
              </div>
            ))}

            {/* Indicateur de chargement */}
            {loading && (
              <div className="flex gap-2.5">
                <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot size={13} className="text-primary" />
                </div>
                <div
                  className="rounded-2xl rounded-tl-sm px-4 py-3 border border-white/8"
                  style={{ background: "#1a1a1f" }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggestions (affichées seulement si 1 seul message = message d'accueil) */}
          {messages.length === 1 && (
            <div className="px-4 pb-3">
              <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                <Sparkles size={11} /> Suggestions
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className="text-xs text-gray-300 bg-white/5 hover:bg-primary/20 hover:text-white border border-white/10 hover:border-primary/40 rounded-xl px-3 py-2 text-left transition-all duration-150"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Zone de saisie */}
          <div
            className="px-3 py-3 border-t border-white/10"
            style={{ background: "#111113" }}
          >
            <div className="flex items-end gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2 focus-within:border-primary/50 transition-colors">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Posez votre question..."
                rows={1}
                className="flex-1 bg-transparent text-white text-sm placeholder:text-gray-500 outline-none resize-none leading-relaxed max-h-28 overflow-y-auto"
                style={{ scrollbarWidth: "none" }}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                  input.trim() && !loading
                    ? "bg-primary hover:bg-red-700 text-white"
                    : "bg-white/5 text-gray-500 cursor-not-allowed"
                }`}
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Send size={14} />
                )}
              </button>
            </div>
            <p className="text-center text-gray-600 text-xs mt-2">
              Entrée pour envoyer · Shift+Entrée pour retour à la ligne
            </p>
          </div>
        </div>
      </div>

      {/* ── Bouton flottant ──────────────────────────────── */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={`fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? "bg-white/10 border border-white/20 rotate-0 scale-95"
            : "bg-primary hover:bg-red-700 hover:scale-110"
        }`}
        aria-label="Ouvrir le chat IA"
      >
        {isOpen ? (
          <X size={22} className="text-white" />
        ) : (
          <MessageCircle size={22} className="text-white" />
        )}

        {/* Badge nouvelle réponse */}
        {!isOpen && hasNewMessage && (
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-[#0d0d0f] animate-pulse" />
        )}
      </button>
    </>
  );
}