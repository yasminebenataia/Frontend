import { useEffect, useState, useRef, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Send, Car, CheckCheck, Check, Phone, Video, Info, Smile, Paperclip, Mic } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { other_id, car_id } = useParams();
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [carInfo, setCarInfo] = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [imgError, setImgError] = useState(false);
  const [focused, setFocused] = useState(false);

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const token = localStorage.getItem("token");

  const fetchMessages = useCallback(() => {
    axios
      .get(`https://tricky-suspense-refurnish.ngrok-free.dev/messages/${other_id}/${car_id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => setMessages(res.data))
      .catch(() => {});
  }, [other_id, car_id, token]);

  useEffect(() => {
    axios
      .get(`https://tricky-suspense-refurnish.ngrok-free.dev/cars/${car_id}`)
      .then((res) => {
        setCarInfo(res.data);
        setOtherUser({ nom: res.data.vendeur_nom });
      })
      .finally(() => setLoading(false));
    fetchMessages();
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [other_id, car_id, fetchMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const handleInput = (e) => {
    setContent(e.target.value);
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = Math.min(ta.scrollHeight, 120) + "px";
    }
  };

  const sendMessage = async () => {
    if (!content.trim() || sending) return;
    const text = content.trim();
    setContent("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";
    setSending(true);

    const tempMsg = {
      id: `temp-${Date.now()}`,
      sender_id: user?.id,
      content: text,
      is_mine: true,
      is_read: false,
      created_at: new Date().toISOString(),
      _sending: true,
    };
    setMessages((prev) => [...prev, tempMsg]);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      await axios.post(
        "https://tricky-suspense-refurnish.ngrok-free.dev/messages",
        { receiver_id: parseInt(other_id), car_id: parseInt(car_id), content: text },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchMessages();
    } catch {
      setMessages((prev) => prev.filter((m) => m.id !== tempMsg.id));
      setContent(text);
    } finally {
      setSending(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const formatTime = (str) => {
    if (!str) return "";
    return new Date(str).toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit" });
  };

  const formatDateSep = (str) => {
    if (!str) return "";
    const d = new Date(str);
    const today = new Date();
    const yesterday = new Date(); yesterday.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return "Aujourd'hui";
    if (d.toDateString() === yesterday.toDateString()) return "Hier";
    return d.toLocaleDateString("fr-TN", { weekday: "long", day: "numeric", month: "long" });
  };

  const grouped = messages.reduce((acc, msg) => {
    const day = msg.created_at ? new Date(msg.created_at).toDateString() : "?";
    if (!acc[day]) acc[day] = [];
    acc[day].push(msg);
    return acc;
  }, {});

  const initials = (name) =>
    name ? name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) : "?";

  const carName = carInfo ? `${carInfo.make || carInfo.marque || ""} ${carInfo.model || carInfo.modele || ""}`.trim() : "";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .msng-root {
          display: flex;
          flex-direction: column;
          height: 100dvh;
          max-width: 780px;
          margin: 0 auto;
          font-family: 'Nunito', sans-serif;
          background: #0e0e14;
          position: relative;
          overflow: hidden;
        }

        /* Animated background */
        .msng-bg {
          position: absolute;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          overflow: hidden;
        }
        .msng-bg::before {
          content: '';
          position: absolute;
          top: -30%;
          right: -20%;
          width: 500px;
          height: 500px;
          background: radial-gradient(circle, rgba(230,57,70,0.07) 0%, transparent 70%);
          animation: floatBg 8s ease-in-out infinite alternate;
        }
        .msng-bg::after {
          content: '';
          position: absolute;
          bottom: -20%;
          left: -10%;
          width: 400px;
          height: 400px;
          background: radial-gradient(circle, rgba(99,102,241,0.06) 0%, transparent 70%);
          animation: floatBg 10s ease-in-out infinite alternate-reverse;
        }
        @keyframes floatBg {
          from { transform: translate(0,0) scale(1); }
          to   { transform: translate(30px, 20px) scale(1.1); }
        }

        /* ── HEADER ── */
        .msng-header {
          position: relative;
          z-index: 5;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 16px;
          background: rgba(14,14,20,0.85);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }

        .msng-back {
          width: 38px; height: 38px;
          border-radius: 12px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.6);
          text-decoration: none;
          transition: all 0.2s;
          flex-shrink: 0;
        }
        .msng-back:hover { background: rgba(255,255,255,0.1); color: white; }

        .msng-avatar {
          width: 44px; height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, #e63946 0%, #9b2335 100%);
          display: flex; align-items: center; justify-content: center;
          font-size: 16px; font-weight: 800; color: white;
          flex-shrink: 0;
          position: relative;
          box-shadow: 0 0 0 3px rgba(230,57,70,0.2);
        }

        .msng-online {
          position: absolute;
          bottom: 1px; right: 1px;
          width: 11px; height: 11px;
          background: #22c55e;
          border-radius: 50%;
          border: 2px solid #0e0e14;
        }

        .msng-header-info { flex: 1; min-width: 0; }
        .msng-header-name {
          font-size: 15px; font-weight: 700;
          color: rgba(255,255,255,0.95);
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .msng-header-sub {
          font-size: 11px; color: rgba(255,255,255,0.35);
          display: flex; align-items: center; gap: 4px; margin-top: 1px;
        }

        .msng-header-actions { display: flex; gap: 6px; }
        .msng-action-btn {
          width: 36px; height: 36px;
          border-radius: 50%;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.07);
          display: flex; align-items: center; justify-content: center;
          color: rgba(255,255,255,0.5);
          cursor: pointer;
          transition: all 0.2s;
        }
        .msng-action-btn:hover { background: rgba(230,57,70,0.15); color: #e63946; border-color: rgba(230,57,70,0.3); }

        /* Car banner */
        .msng-car-banner {
          position: relative; z-index: 4;
          display: flex; align-items: center; gap: 12px;
          padding: 10px 16px;
          background: rgba(230,57,70,0.06);
          border-bottom: 1px solid rgba(230,57,70,0.12);
          text-decoration: none;
          transition: background 0.2s;
          flex-shrink: 0;
        }
        .msng-car-banner:hover { background: rgba(230,57,70,0.1); }
        .msng-car-img {
          width: 56px; height: 40px;
          border-radius: 10px;
          object-fit: cover;
          border: 1px solid rgba(255,255,255,0.1);
          flex-shrink: 0;
        }
        .msng-car-img-placeholder {
          width: 56px; height: 40px;
          border-radius: 10px;
          background: rgba(255,255,255,0.04);
          border: 1px solid rgba(255,255,255,0.08);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .msng-car-label {
          font-size: 10px; font-weight: 600; text-transform: uppercase;
          letter-spacing: 0.08em; color: #e63946; margin-bottom: 2px;
        }
        .msng-car-name {
          font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.85);
        }
        .msng-car-arrow {
          margin-left: auto;
          color: rgba(255,255,255,0.2);
          font-size: 18px;
        }

        /* ── MESSAGES ── */
        .msng-messages {
          flex: 1;
          overflow-y: auto;
          padding: 16px 16px 8px;
          display: flex; flex-direction: column;
          position: relative; z-index: 2;
          scroll-behavior: smooth;
        }
        .msng-messages::-webkit-scrollbar { width: 3px; }
        .msng-messages::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }

        .msng-date-sep {
          display: flex; align-items: center; gap: 10px;
          margin: 18px 0 12px;
          color: rgba(255,255,255,0.25);
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.04em;
        }
        .msng-date-sep::before, .msng-date-sep::after {
          content: ''; flex: 1; height: 1px;
          background: rgba(255,255,255,0.06);
        }

        .msng-msg-row {
          display: flex;
          align-items: flex-end;
          gap: 8px;
          margin-bottom: 3px;
          animation: msgIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        @keyframes msgIn {
          from { opacity: 0; transform: translateY(10px) scale(0.96); }
          to   { opacity: 1; transform: none; }
        }

        .msng-msg-row.mine { flex-direction: row-reverse; }
        .msng-msg-row.spaced { margin-bottom: 10px; }

        .msng-bubble-avatar {
          width: 30px; height: 30px; border-radius: 50%;
          background: linear-gradient(135deg, #e63946, #9b2335);
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; font-weight: 800; color: white;
          flex-shrink: 0;
        }
        .msng-bubble-avatar.hidden { visibility: hidden; }

        .msng-bubble {
          max-width: 65%;
          padding: 10px 14px;
          font-size: 14px;
          line-height: 1.55;
          word-break: break-word;
          position: relative;
        }

        /* Other bubble */
        .msng-bubble.other {
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.09);
          color: rgba(255,255,255,0.9);
          border-radius: 20px 20px 20px 4px;
        }
        .msng-bubble.other.first { border-radius: 4px 20px 20px 4px; }
        .msng-bubble.other.middle { border-radius: 4px 20px 20px 4px; }
        .msng-bubble.other.last { border-radius: 4px 20px 20px 20px; }
        .msng-bubble.other.solo { border-radius: 20px 20px 20px 4px; }

        /* Mine bubble */
        .msng-bubble.mine {
          background: linear-gradient(135deg, #e63946 0%, #c1121f 100%);
          color: white;
          border-radius: 20px 20px 4px 20px;
          box-shadow: 0 4px 20px rgba(230,57,70,0.3);
        }
        .msng-bubble.mine.first { border-radius: 20px 4px 4px 20px; }
        .msng-bubble.mine.middle { border-radius: 20px 4px 4px 20px; }
        .msng-bubble.mine.last { border-radius: 20px 4px 20px 20px; }
        .msng-bubble.mine.solo { border-radius: 20px 20px 4px 20px; }
        .msng-bubble.mine.sending { opacity: 0.65; }

        .msng-bubble-content { margin: 0; }

        .msng-bubble-meta {
          display: flex; align-items: center; justify-content: flex-end;
          gap: 3px; margin-top: 5px;
          font-size: 10px; opacity: 0.6;
        }

        /* Reactions area */
        .msng-bubble-reactions {
          position: absolute; bottom: -12px;
          background: rgba(30,30,40,0.95);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 20px;
          padding: 2px 6px;
          font-size: 12px;
        }
        .msng-bubble.mine .msng-bubble-reactions { right: 8px; }
        .msng-bubble.other .msng-bubble-reactions { left: 8px; }

        /* ── INPUT ── */
        .msng-input-area {
          position: relative; z-index: 5;
          padding: 10px 12px 14px;
          background: rgba(10,10,16,0.97);
          border-top: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }

        .msng-input-row {
          display: flex;
          align-items: flex-end;
          gap: 8px;
        }

        .msng-input-extra-btns {
          display: flex; gap: 4px; flex-shrink: 0;
          padding-bottom: 6px;
        }
        .msng-extra-btn {
          width: 34px; height: 34px;
          border-radius: 50%;
          background: transparent;
          border: none;
          color: rgba(255,255,255,0.3);
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
        }
        .msng-extra-btn:hover { color: rgba(255,255,255,0.7); background: rgba(255,255,255,0.06); }

        .msng-input-box {
          flex: 1;
          display: flex; align-items: flex-end;
          background: rgba(255,255,255,0.06);
          border: 1.5px solid rgba(255,255,255,0.09);
          border-radius: 24px;
          padding: 8px 14px;
          transition: border-color 0.2s, background 0.2s;
          min-height: 46px;
        }
        .msng-input-box.active {
          border-color: rgba(230,57,70,0.45);
          background: rgba(255,255,255,0.08);
        }

        .msng-textarea {
          flex: 1;
          background: transparent;
          border: none; outline: none;
          color: rgba(255,255,255,0.92);
          font-family: 'Nunito', sans-serif;
          font-size: 14px; font-weight: 500;
          line-height: 1.5;
          resize: none;
          max-height: 120px; min-height: 22px;
          padding: 0;
        }
        .msng-textarea::placeholder { color: rgba(255,255,255,0.22); }

        .msng-emoji-btn {
          background: transparent; border: none;
          color: rgba(255,255,255,0.3); cursor: pointer;
          display: flex; align-items: center;
          padding: 0 0 0 8px; flex-shrink: 0;
          transition: color 0.2s;
          padding-bottom: 2px;
        }
        .msng-emoji-btn:hover { color: rgba(255,255,255,0.7); }

        .msng-send-wrap {
          flex-shrink: 0;
          padding-bottom: 4px;
        }

        .msng-send-btn {
          width: 44px; height: 44px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          position: relative;
          overflow: hidden;
        }
        .msng-send-btn.active {
          background: linear-gradient(135deg, #e63946, #c1121f);
          box-shadow: 0 4px 18px rgba(230,57,70,0.45);
          color: white;
        }
        .msng-send-btn.inactive {
          background: rgba(255,255,255,0.06);
          color: rgba(255,255,255,0.25);
          cursor: default;
        }
        .msng-send-btn.active:hover {
          transform: scale(1.1) rotate(-5deg);
          box-shadow: 0 6px 24px rgba(230,57,70,0.55);
        }
        .msng-send-btn.active:active { transform: scale(0.95); }

        /* Typing indicator */
        .msng-typing {
          display: flex; align-items: center; gap: 8px;
          padding: 6px 0 2px 44px;
          animation: msgIn 0.2s ease;
        }
        .msng-typing-dots {
          display: flex; gap: 4px; align-items: center;
          background: rgba(255,255,255,0.07);
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 14px;
          padding: 8px 12px;
        }
        .msng-typing-dots span {
          width: 6px; height: 6px;
          background: rgba(255,255,255,0.4);
          border-radius: 50%;
          animation: typingDot 1.4s infinite;
        }
        .msng-typing-dots span:nth-child(2) { animation-delay: 0.2s; }
        .msng-typing-dots span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes typingDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.4; }
          30%            { transform: translateY(-4px); opacity: 1; }
        }

        /* Skeleton */
        .ske {
          background: linear-gradient(90deg, rgba(255,255,255,0.04) 25%, rgba(255,255,255,0.08) 50%, rgba(255,255,255,0.04) 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 10px;
        }
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        /* Empty */
        .msng-empty {
          flex: 1; display: flex; flex-direction: column;
          align-items: center; justify-content: center;
          gap: 14px; padding: 40px;
        }
        .msng-empty-icon {
          width: 72px; height: 72px; border-radius: 24px;
          background: linear-gradient(135deg, rgba(230,57,70,0.12), rgba(230,57,70,0.04));
          border: 1px solid rgba(230,57,70,0.15);
          display: flex; align-items: center; justify-content: center;
          animation: pulse 3s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(230,57,70,0.15); }
          50%       { box-shadow: 0 0 0 12px rgba(230,57,70,0); }
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>

      <div className="msng-root">
        <div className="msng-bg" />

        {/* ── HEADER ── */}
        <div className="msng-header">
          <Link to="/messages" className="msng-back">
            <ArrowLeft size={16} />
          </Link>

          <div className="msng-avatar">
            {loading ? "?" : initials(otherUser?.nom || "V")}
            <div className="msng-online" />
          </div>

          <div className="msng-header-info">
            {loading ? (
              <>
                <div className="ske" style={{ width: 110, height: 13, marginBottom: 6 }} />
                <div className="ske" style={{ width: 70, height: 10 }} />
              </>
            ) : (
              <>
                <div className="msng-header-name">{otherUser?.nom || "Vendeur"}</div>
                <div className="msng-header-sub">
                  <span style={{ width: 6, height: 6, background: "#22c55e", borderRadius: "50%", display: "inline-block" }} />
                  En ligne
                </div>
              </>
            )}
          </div>

          <div className="msng-header-actions">
            <div className="msng-action-btn"><Phone size={15} /></div>
            <div className="msng-action-btn"><Video size={15} /></div>
            <div className="msng-action-btn"><Info size={15} /></div>
          </div>
        </div>

        {/* ── CAR BANNER ── */}
        {carInfo && (
          <Link to={`/car/${car_id}`} className="msng-car-banner">
            {!imgError ? (
              <img
                src={carInfo.image || carInfo.image_url}
                className="msng-car-img"
                alt=""
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="msng-car-img-placeholder">
                <Car size={18} style={{ color: "rgba(255,255,255,0.2)" }} />
              </div>
            )}
            <div>
              <div className="msng-car-label">Annonce</div>
              <div className="msng-car-name">{carName || "Voiture"}</div>
            </div>
            <div className="msng-car-arrow">›</div>
          </Link>
        )}

        {/* ── MESSAGES ── */}
        <div className="msng-messages">
          {loading ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { mine: false, w: "55%" },
                { mine: false, w: "40%" },
                { mine: true,  w: "60%" },
                { mine: true,  w: "35%" },
                { mine: false, w: "70%" },
                { mine: true,  w: "45%" },
              ].map((s, i) => (
                <div key={i} style={{ display: "flex", justifyContent: s.mine ? "flex-end" : "flex-start", gap: 8, alignItems: "flex-end" }}>
                  {!s.mine && <div className="ske" style={{ width: 30, height: 30, borderRadius: "50%", flexShrink: 0 }} />}
                  <div className="ske" style={{ width: s.w, height: 42, borderRadius: 18 }} />
                </div>
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="msng-empty">
              <div className="msng-empty-icon">
                <Send size={28} style={{ color: "#e63946" }} />
              </div>
              <p style={{ color: "rgba(255,255,255,0.7)", fontWeight: 700, fontSize: 16 }}>
                Commencez la conversation
              </p>
              <p style={{ color: "rgba(255,255,255,0.3)", fontSize: 13, textAlign: "center", lineHeight: 1.5 }}>
                Posez vos questions sur{carName ? ` la ${carName}` : " cette voiture"}.<br />
                Réponse rapide garantie.
              </p>
            </div>
          ) : (
            Object.entries(grouped).map(([day, dayMsgs]) => (
              <div key={day}>
                <div className="msng-date-sep">{formatDateSep(dayMsgs[0]?.created_at)}</div>

                {dayMsgs.map((msg, idx) => {
                  const isMine = msg.is_mine;
                  const prevSame = idx > 0 && dayMsgs[idx - 1]?.sender_id === msg.sender_id;
                  const nextSame = idx < dayMsgs.length - 1 && dayMsgs[idx + 1]?.sender_id === msg.sender_id;
                  const isFirst = !prevSame && nextSame;
                  const isMiddle = prevSame && nextSame;
                  const isLast = prevSame && !nextSame;
                  const isSolo = !prevSame && !nextSame;

                  const shapeClass = isFirst ? "first" : isMiddle ? "middle" : isLast ? "last" : "solo";
                  const showAvatar = !isMine && !nextSame;
                  const spaced = !nextSame;

                  return (
                    <div
                      key={msg.id}
                      className={`msng-msg-row ${isMine ? "mine" : ""} ${spaced ? "spaced" : ""}`}
                    >
                      {/* Avatar — other user */}
                      {!isMine && (
                        <div className={`msng-bubble-avatar ${!showAvatar ? "hidden" : ""}`}>
                          {initials(otherUser?.nom || "V")}
                        </div>
                      )}

                      <div
                        className={`msng-bubble ${isMine ? "mine" : "other"} ${shapeClass} ${msg._sending ? "sending" : ""}`}
                      >
                        <p className="msng-bubble-content">{msg.content}</p>
                        <div className="msng-bubble-meta">
                          <span>{formatTime(msg.created_at)}</span>
                          {isMine && (
                            msg._sending
                              ? <div style={{ width: 10, height: 10, borderRadius: "50%", border: "1.5px solid rgba(255,255,255,0.5)", borderTopColor: "transparent", animation: "spin 0.6s linear infinite" }} />
                              : msg.is_read
                                ? <CheckCheck size={12} />
                                : <Check size={12} />
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ))
          )}
          <div ref={bottomRef} />
        </div>

        {/* ── INPUT ── */}
        <div className="msng-input-area">
          <div className="msng-input-row">
            {/* Extra buttons */}
            <div className="msng-input-extra-btns">
              <button className="msng-extra-btn"><Paperclip size={18} /></button>
              <button className="msng-extra-btn"><Mic size={18} /></button>
            </div>

            {/* Text box */}
            <div className={`msng-input-box ${focused ? "active" : ""}`}>
              <textarea
                ref={textareaRef}
                value={content}
                onChange={handleInput}
                onKeyDown={handleKey}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="Message..."
                rows={1}
                className="msng-textarea"
              />
              <button className="msng-emoji-btn">
                <Smile size={18} />
              </button>
            </div>

            {/* Send */}
            <div className="msng-send-wrap">
              <button
                className={`msng-send-btn ${content.trim() ? "active" : "inactive"}`}
                onClick={sendMessage}
                disabled={!content.trim() || sending}
              >
                <Send size={16} style={{ transform: "translateX(1px)" }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}