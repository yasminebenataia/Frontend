import { Mail, Phone, MapPin } from "lucide-react";

export default function Contact() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <h1 className="text-4xl font-black mb-2">
        Nous <span className="text-primary">contacter</span>
      </h1>
      <p className="text-muted mb-12">
        Notre équipe est disponible 7j/7 pour vous aider.
      </p>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="space-y-6">
          {[
            { icon: Mail, label: "Email", value: "contact@automarket.dz" },
            { icon: Phone, label: "Téléphone", value: "+213 555 123 456" },
            { icon: MapPin, label: "Adresse", value: "Alger, Algérie" },
          ].map(({ icon: Icon, label, value }) => (
            <div
              key={label}
              className="flex items-center gap-4 bg-card border border-border rounded-xl p-5"
            >
              <div className="p-3 bg-primary/10 rounded-xl">
                <Icon size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted">{label}</p>
                <p className="font-semibold">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-card border border-border rounded-2xl p-8 space-y-4">
          {["Nom complet", "Email", "Sujet"].map((f) => (
            <div key={f}>
              <label className="text-xs text-muted uppercase tracking-wider block mb-1">
                {f}
              </label>
              <input
                type="text"
                className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition"
              />
            </div>
          ))}
          <div>
            <label className="text-xs text-muted uppercase tracking-wider block mb-1">
              Message
            </label>
            <textarea
              rows={4}
              className="w-full bg-darker border border-border text-white text-sm px-4 py-3 rounded-xl outline-none focus:border-primary transition resize-none"
            />
          </div>
          <button className="w-full py-3 bg-primary hover:bg-red-700 text-white font-semibold rounded-xl transition">
            Envoyer le message
          </button>
        </div>
      </div>
    </div>
  );
}
