import { useState, useRef, useEffect } from "react";
import {
  Mic,
  MicOff,
  Upload,
  X,
  Bot,
  Loader2,
  Volume2,
  FileAudio,
  ChevronDown,
  Radio,
} from "lucide-react";

// ─── Markdown renderer (identique au ChatBot texte) ──────────────────────────
function MarkdownText({ text }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-1">
      {lines.map((line, i) => {
        if (/^\*\*(.+)\*\*$/.test(line.trim())) {
          return (
            <p key={i} className="font-bold text-white text-sm">
              {line.replace(/\*\*/g, "")}
            </p>
          );
        }
        if (/^\*\s+/.test(line)) {
          const parts = line.replace(/^\*\s+/, "").split(/\*\*(.+?)\*\*/g);
          return (
            <div key={i} className="flex items-start gap-2">
              <span className="text-primary mt-1 shrink-0">▸</span>
              <p className="text-sm text-gray-200 leading-relaxed">
                {parts.map((part, j) =>
                  j % 2 === 1 ? (
                    <span key={j} className="font-semibold text-white">{part}</span>
                  ) : (
                    part
                  )
                )}
              </p>
            </div>
          );
        }
        if (line.trim() === "") return <div key={i} className="h-1" />;
        const parts = line.split(/\*\*(.+?)\*\*/g);
        return (
          <p key={i} className="text-sm text-gray-200 leading-relaxed">
            {parts.map((part, j) =>
              j % 2 === 1 ? (
                <span key={j} className="font-semibold text-white">{part}</span>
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

// ─── Visualiseur de son animé ─────────────────────────────────────────────────
function SoundWave({ active }) {
  const bars = [3, 5, 8, 12, 8, 14, 10, 6, 12, 8, 5, 10, 7, 4, 9];
  return (
    <div className="flex items-center justify-center gap-[3px] h-10">
      {bars.map((h, i) => (
        <div
          key={i}
          className="w-1 rounded-full transition-all"
          style={{
            height: active ? `${h * 2 + 4}px` : "4px",
            background: active ? "#ef4444" : "rgba(255,255,255,0.15)",
            animation: active
              ? `pulse-bar ${0.4 + (i % 5) * 0.1}s ease-in-out infinite alternate`
              : "none",
            animationDelay: `${i * 40}ms`,
          }}
        />
      ))}
      <style>{`
        @keyframes pulse-bar {
          from { transform: scaleY(0.4); opacity: 0.7; }
          to   { transform: scaleY(1);   opacity: 1; }
        }
      `}</style>
    </div>
  );
}

// ─── Formatage durée ──────────────────────────────────────────────────────────
function formatDuration(seconds) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// ─── Composant principal ──────────────────────────────────────────────────────
export default function VoiceChat() {
  const [isOpen, setIsOpen]           = useState(false);
  const [mode, setMode]               = useState("record"); // "record" | "upload"
  const [recordState, setRecordState] = useState("idle");   // "idle" | "recording" | "recorded"
  const [duration, setDuration]       = useState(0);
  const [audioBlob, setAudioBlob]     = useState(null);
  const [audioURL, setAudioURL]       = useState(null);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [loading, setLoading]         = useState(false);
  const [result, setResult]           = useState(null); // { transcription, answer }
  const [error, setError]             = useState("");

  const mediaRecorderRef = useRef(null);
  const chunksRef        = useRef([]);
  const timerRef         = useRef(null);
  const fileInputRef     = useRef(null);

  // Nettoyage à la fermeture
  useEffect(() => {
    if (!isOpen) {
      stopRecording();
      clearTimer();
    }
  }, [isOpen]);

  const clearTimer = () => {
    if (timerRef.current) clearInterval(timerRef.current);
  };

  // ── Enregistrement ──────────────────────────────────────────────────────────
  const startRecording = async () => {
    setError("");
    setResult(null);
    setAudioBlob(null);
    setAudioURL(null);
    chunksRef.current = [];

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream, { mimeType: "audio/webm" });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url  = URL.createObjectURL(blob);
        setAudioBlob(blob);
        setAudioURL(url);
        setRecordState("recorded");
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start(100);
      mediaRecorderRef.current = recorder;
      setRecordState("recording");
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((d) => d + 1);
      }, 1000);
    } catch (err) {
      setError("Microphone inaccessible. Autorisez l'accès dans votre navigateur.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    clearTimer();
  };

  const resetRecording = () => {
    setRecordState("idle");
    setAudioBlob(null);
    setAudioURL(null);
    setDuration(0);
    setResult(null);
    setError("");
  };

  // ── Upload fichier ──────────────────────────────────────────────────────────
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["audio/mpeg", "audio/wav", "audio/webm", "audio/ogg", "audio/mp4", "audio/x-m4a"];
    if (!allowed.includes(file.type) && !file.name.match(/\.(mp3|wav|webm|ogg|m4a|flac)$/i)) {
      setError("Format non supporté. Utilisez : mp3, wav, webm, ogg, m4a.");
      return;
    }
    setUploadedFile(file);
    setResult(null);
    setError("");
  };

  // ── Envoi au backend ────────────────────────────────────────────────────────
  const sendAudio = async () => {
    const fileToSend = mode === "record" ? audioBlob : uploadedFile;
    if (!fileToSend) return;

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    const filename = mode === "record" ? "recording.webm" : uploadedFile.name;
    formData.append("file", fileToSend, filename);

    try {
      const response = await fetch("https://tricky-suspense-refurnish.ngrok-free.dev/chat/audio", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Erreur serveur");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || "Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  };

  const canSend =
    !loading &&
    (mode === "record" ? recordState === "recorded" : !!uploadedFile);

  return (
    <>
      {/* ── Panneau vocal ───────────────────────────────── */}
      <div
        className={`fixed bottom-24 right-24 z-50 transition-all duration-300 ease-out ${
          isOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 translate-y-6 pointer-events-none"
        }`}
        style={{ width: "380px" }}
      >
        <div
          className="flex flex-col rounded-2xl overflow-hidden shadow-2xl border border-white/10"
          style={{ background: "#0d0d0f" }}
        >
          {/* ── Header ── */}
          <div
            className="flex items-center justify-between px-4 py-3 border-b border-white/10"
            style={{ background: "#111113" }}
          >
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center">
                  <Radio size={17} className="text-primary" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-green-400 rounded-full border-2 border-[#111113]" />
              </div>
              <div>
                <p className="text-white text-sm font-bold leading-none">AutoAI Vocal</p>
                <p className="text-green-400 text-xs mt-0.5">Parlez en arabe, français ou anglais</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <X size={16} />
            </button>
          </div>

          {/* ── Tabs ── */}
          <div className="flex border-b border-white/10" style={{ background: "#111113" }}>
            {[
              { id: "record", label: "Enregistrer", icon: <Mic size={13} /> },
              { id: "upload", label: "Importer",    icon: <Upload size={13} /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => { setMode(tab.id); setResult(null); setError(""); }}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-all border-b-2 ${
                  mode === tab.id
                    ? "text-primary border-primary"
                    : "text-gray-500 border-transparent hover:text-gray-300"
                }`}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          {/* ── Corps ── */}
          <div className="px-5 py-5 space-y-4">

            {/* MODE ENREGISTREMENT */}
            {mode === "record" && (
              <div className="flex flex-col items-center gap-4">
                {/* Visualiseur */}
                <div
                  className="w-full rounded-xl px-4 py-3 flex flex-col items-center gap-2 border border-white/8"
                  style={{ background: "#15151a" }}
                >
                  <SoundWave active={recordState === "recording"} />
                  {recordState === "recording" && (
                    <p className="text-primary text-xs font-mono tracking-widest animate-pulse">
                      ● REC {formatDuration(duration)}
                    </p>
                  )}
                  {recordState === "recorded" && (
                    <p className="text-green-400 text-xs">
                      Enregistrement prêt · {formatDuration(duration)}
                    </p>
                  )}
                  {recordState === "idle" && (
                    <p className="text-gray-500 text-xs">
                      Appuyez sur le micro pour commencer
                    </p>
                  )}
                </div>

                {/* Lecteur audio si enregistré */}
                {audioURL && recordState === "recorded" && (
                  <audio
                    src={audioURL}
                    controls
                    className="w-full h-9 rounded-lg"
                    style={{ colorScheme: "dark" }}
                  />
                )}

                {/* Boutons contrôle */}
                <div className="flex items-center gap-3">
                  {recordState === "idle" && (
                    <button
                      onClick={startRecording}
                      className="w-16 h-16 rounded-full bg-primary hover:bg-red-700 flex items-center justify-center shadow-lg shadow-primary/30 transition-all hover:scale-105"
                    >
                      <Mic size={26} className="text-white" />
                    </button>
                  )}

                  {recordState === "recording" && (
                    <button
                      onClick={stopRecording}
                      className="w-16 h-16 rounded-full bg-white/10 border-2 border-primary hover:bg-primary/20 flex items-center justify-center transition-all animate-pulse"
                    >
                      <MicOff size={26} className="text-primary" />
                    </button>
                  )}

                  {recordState === "recorded" && (
                    <>
                      <button
                        onClick={resetRecording}
                        className="w-11 h-11 rounded-full bg-white/5 border border-white/15 hover:bg-white/10 flex items-center justify-center transition-all"
                        title="Recommencer"
                      >
                        <X size={18} className="text-gray-400" />
                      </button>
                      <button
                        onClick={startRecording}
                        className="w-11 h-11 rounded-full bg-white/5 border border-white/15 hover:bg-white/10 flex items-center justify-center transition-all"
                        title="Ré-enregistrer"
                      >
                        <Mic size={18} className="text-gray-400" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* MODE UPLOAD */}
            {mode === "upload" && (
              <div className="flex flex-col gap-3">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full rounded-xl border-2 border-dashed px-4 py-6 flex flex-col items-center gap-2 cursor-pointer transition-all ${
                    uploadedFile
                      ? "border-primary/50 bg-primary/5"
                      : "border-white/15 hover:border-white/30 hover:bg-white/3"
                  }`}
                >
                  {uploadedFile ? (
                    <>
                      <FileAudio size={28} className="text-primary" />
                      <p className="text-white text-sm font-medium text-center truncate max-w-full px-2">
                        {uploadedFile.name}
                      </p>
                      <p className="text-gray-500 text-xs">
                        {(uploadedFile.size / 1024).toFixed(1)} KB
                      </p>
                    </>
                  ) : (
                    <>
                      <Upload size={24} className="text-gray-400" />
                      <p className="text-gray-300 text-sm font-medium">
                        Cliquez pour choisir un fichier
                      </p>
                      <p className="text-gray-500 text-xs">
                        mp3, wav, webm, ogg, m4a — max 25 MB
                      </p>
                    </>
                  )}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={handleFileChange}
                />
                {uploadedFile && (
                  <button
                    onClick={() => { setUploadedFile(null); setResult(null); }}
                    className="text-xs text-gray-500 hover:text-gray-300 underline self-center transition"
                  >
                    Changer de fichier
                  </button>
                )}
              </div>
            )}

            {/* Erreur */}
            {error && (
              <div className="rounded-xl px-3 py-2.5 bg-red-500/10 border border-red-500/30 flex items-start gap-2">
                <X size={13} className="text-red-400 mt-0.5 shrink-0" />
                <p className="text-red-300 text-xs leading-relaxed">{error}</p>
              </div>
            )}

            {/* Bouton Envoyer */}
            <button
              onClick={sendAudio}
              disabled={!canSend}
              className={`w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                canSend
                  ? "bg-primary hover:bg-red-700 text-white shadow-lg shadow-primary/20 hover:scale-[1.02]"
                  : "bg-white/5 text-gray-500 cursor-not-allowed"
              }`}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Analyse en cours...
                </>
              ) : (
                <>
                  <Volume2 size={16} />
                  Analyser l'audio
                </>
              )}
            </button>
          </div>

          {/* ── Résultat ── */}
          {result && (
            <div className="border-t border-white/10 px-5 py-4 space-y-3">
              {/* Transcription */}
              {result.transcription && (
                <div
                  className="rounded-xl px-3.5 py-3 border border-white/8"
                  style={{ background: "#15151a" }}
                >
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <Mic size={11} className="text-gray-400" />
                    <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">
                      Transcription
                    </span>
                  </div>
                  <p
                    className="text-gray-200 text-sm leading-relaxed"
                    dir="auto"
                  >
                    {result.transcription}
                  </p>
                </div>
              )}

              {/* Réponse IA */}
              <div
                className="rounded-xl px-3.5 py-3 border border-primary/20"
                style={{ background: "#1a1010" }}
              >
                <div className="flex items-center gap-1.5 mb-2">
                  <Bot size={12} className="text-primary" />
                  <span className="text-primary text-xs font-medium uppercase tracking-wider">
                    Réponse AutoAI
                  </span>
                </div>
                <div dir="auto">
                  <MarkdownText text={result.answer} />
                </div>
              </div>

              {/* Reset */}
              <button
                onClick={() => { setResult(null); resetRecording(); setUploadedFile(null); }}
                className="w-full text-xs text-gray-500 hover:text-gray-300 py-1 transition"
              >
                ↺ Nouvelle question
              </button>
            </div>
          )}

          {/* Footer */}
          <div
            className="px-4 py-2.5 border-t border-white/5 text-center"
            style={{ background: "#0a0a0c" }}
          >
            <p className="text-gray-600 text-xs">
              Powered by Whisper · Supporte arabe tunisien, français, anglais
            </p>
          </div>
        </div>
      </div>

      {/* ── Bouton flottant vocal ─────────────────────────
           Positionné à gauche du bouton ChatBot texte     */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={`fixed bottom-6 right-24 z-50 w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 ${
          isOpen
            ? "bg-white/10 border border-white/20 scale-95"
            : "bg-[#1a1a2e] border border-primary/40 hover:bg-primary/20 hover:scale-110 hover:border-primary/80"
        }`}
        aria-label="Ouvrir le chat vocal"
      >
        {isOpen ? (
          <X size={20} className="text-white" />
        ) : (
          <Mic size={20} className="text-primary" />
        )}
      </button>
    </>
  );
}