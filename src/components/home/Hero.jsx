import { Link } from "react-router-dom";
import { Search, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";

export default function Hero() {
  const [query, setQuery] = useState("");
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Array d'images de voitures de luxe
  const images = [
    "https://i.pinimg.com/1200x/66/26/a0/6626a01d9c44f6bc33de334fbf72098b.jpg", // Audi
    "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=1600&q=80", // BMW
    "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?w=1600&q=80", // Mercedes
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1600&q=80", // Porsche
    "https://images.unsplash.com/photo-1616422285623-13ff0162193c?w=1600&q=80", // Lamborghini
  ];

  // Animation automatique des images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => 
        prevIndex === images.length - 1 ? 0 : prevIndex + 1
      );
    }, 5000); // Change d'image toutes les 5 secondes

    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-dark via-darker to-black" />
      
      {/* Images animées */}
      <div className="absolute inset-0">
        {images.map((image, index) => (
          <div
            key={index}
            className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ${
              index === currentImageIndex ? "opacity-40" : "opacity-0"
            }`}
            style={{ backgroundImage: `url(${image})` }}
          />
        ))}
      </div>

      {/* Red accent */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/10 rounded-full blur-[120px]" />

      <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
        <span className="inline-block px-4 py-1 bg-primary/20 border border-primary/30 text-primary text-xs font-medium rounded-full mb-6 uppercase tracking-widest">
          N°1 Marketplace Automobile
        </span>

        <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6">
          Trouvez la voiture
          <br />
          de vos <span className="text-primary">rêves</span>
        </h1>

        <p className="text-muted text-lg mb-10 max-w-xl mx-auto">
          Plus de 10 000 véhicules d'occasion vérifiés. Achetez, vendez, estimez
          le prix juste.
        </p>

        {/* Search bar */}
        <div className="flex bg-card border border-border rounded-2xl overflow-hidden max-w-2xl mx-auto shadow-2xl">
          <select className="bg-transparent text-white px-4 py-4 text-sm border-r border-border outline-none">
            <option value="">Marque</option>
            {["BMW", "Mercedes", "Audi", "Toyota", "Volkswagen", "Peugeot"].map(
              (m) => (
                <option key={m}>{m}</option>
              ),
            )}
          </select>
          <input
            type="text"
            placeholder="Rechercher un modèle, une marque..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-white px-4 py-4 text-sm outline-none placeholder:text-muted"
          />
          <Link
            to={`/listings?q=${query}`}
            className="bg-primary hover:bg-red-700 transition px-6 flex items-center gap-2 text-white text-sm font-medium"
          >
            <Search size={18} /> Chercher
          </Link>
        </div>

        {/* Stats rapides */}
        <div className="flex justify-center gap-8 mt-12 text-center">
          {[
           
          ].map(([val, label]) => (
            <div key={label}>
              <div className="text-2xl font-bold text-primary">{val}</div>
              <div className="text-muted text-sm">{label}</div>
            </div>
          ))}
        </div>

        {/* Indicateurs du carousel */}
        <div className="flex justify-center gap-2 mt-8">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImageIndex(index)}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentImageIndex 
                  ? "bg-primary w-8" 
                  : "bg-white/30 hover:bg-white/50"
              }`}
              aria-label={`Image ${index + 1}`}
            />
          ))}
        </div>
      </div>

      <a
        href="#featured"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-muted animate-bounce"
      >
        <ChevronDown size={28} />
      </a>
    </section>
  );
}