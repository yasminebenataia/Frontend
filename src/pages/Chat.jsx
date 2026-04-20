import { useEffect, useState, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Send, Car } from "lucide-react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function Chat() {
  const { other_id, car_id } = useParams();
  const { user } = useAuth();
  const [messages, setMessages]   = useState([]);
  const [content, setContent]     = useState("");
  const [carInfo, setCarInfo]     = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [loading, setLoading]     = useState(true);
  const bottomRef = useRef(null);
  const token = localStorage.getItem("token");

  // Charger les messages
  const fetchMessages = () => {
    axios.get(`http://localhost:8000/messages/${other_id}/${car_id}`, {
      headers: { Authorization: `Bearer ${token}` }
    }).then(res => {
      setMessages(res.data);
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    });
  };

  useEffect(() => {
    // Infos voiture
    axios.get(`http://localhost:8000/cars/${car_id}`)
      .then(res => {
        setCarInfo(res.data);
        setOtherUser({ nom: res.data.vendeur_nom });
      });

    fetchMessages();
    setLoading(false);

    // Polling toutes les 3 secondes
    const interval = setInterval(fetchMessages, 3000);
    return () => clearInterval(interval);
  }, [other_id, car_id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!content.trim()) return;
    try {
      await axios.post("http://localhost:8000/messages", {
        receiver_id: parseInt(other_id),
        car_id:      parseInt(car_id),
        content:     content.trim(),
      }, { headers: { Authorization: `Bearer ${token}` } });
      setContent("");
      fetchMessages();
    } catch (e) {
      console.error(e);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatTime = (str) => {
    if (!str) return "";
    const d = new Date(str);
    return d.toLocaleTimeString("fr-TN", { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 h-screen flex flex-col">

      {/* ── Header ── */}
      <div className="flex items-center gap-4 mb-4 pb-4 border-b border-border">
        <Link to="/messages" className="text-muted hover:text-white transition">
          <ArrowLeft size={20} />
        </Link>

        {/* Avatar */}
        <div className="w-10 h-10 bg-primary/20 rounded-full flex items-center justify-center">
          <span className="text-primary font-black">
            {otherUser?.nom?.charAt(0) || "V"}
          </span>
        </div>

        <div className="flex-1">
          <p className="text-white font-bold">{otherUser?.nom || "Vendeur"}</p>
          {carInfo && (
            <p className="text-muted text-xs flex items-center gap-1">
              <Car size={11} /> {carInfo.make} {carInfo.model}
            </p>
          )}
        </div>

        {/* Image voiture */}
        {carInfo && (
          <Link to={`/car/${car_id}`}>
            <img
              src={carInfo.image}
              className="w-14 h-10 rounded-lg object-cover border border-border"
            />
          </Link>
        )}
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {messages.length === 0 && (
          <div className="text-center py-20">
            <p className="text-muted text-sm">Commencez la conversation !</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.is_mine ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                msg.is_mine
                  ? "bg-primary text-white rounded-br-sm"
                  : "bg-card border border-border text-white rounded-bl-sm"
              }`}
            >
              <p>{msg.content}</p>
              <p className={`text-xs mt-1 ${msg.is_mine ? "text-white/60" : "text-muted"}`}>
                {formatTime(msg.created_at)}
                {msg.is_mine && (
                  <span className="ml-1">{msg.is_read ? "✓✓" : "✓"}</span>
                )}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* ── Input ── */}
      <div className="mt-4 flex gap-3 items-end">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onKeyDown={handleKey}
          placeholder="Écrire un message..."
          rows={1}
          className="flex-1 bg-card border border-border rounded-2xl px-4 py-3 text-white text-sm resize-none focus:outline-none focus:border-primary transition placeholder:text-muted"
        />
        <button
          onClick={sendMessage}
          disabled={!content.trim()}
          className="w-11 h-11 bg-primary hover:bg-red-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-2xl flex items-center justify-center transition"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}