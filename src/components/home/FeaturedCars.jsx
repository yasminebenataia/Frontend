import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import CarCard from "../ui/CarCard";
import axios from "axios";

export default function FeaturedCars() {
  const [cars, setCars]       = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("https://tricky-suspense-refurnish.ngrok-free.dev/cars?limit=6")
      .then(res => setCars(res.data))
      .catch(() => setCars([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section id="featured" className="py-20 max-w-7xl mx-auto px-6">
      <div className="flex justify-between items-end mb-12">
        <div>
          <p className="text-primary text-sm uppercase tracking-widest mb-2">Sélection</p>
          <h2 className="text-4xl font-black">
            Annonces <span className="text-primary">en vedette</span>
          </h2>
        </div>
        <Link to="/listings" className="text-muted hover:text-primary transition text-sm">
          Voir tout →
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1,2,3].map(i => (
            <div key={i} className="bg-card border border-border rounded-2xl h-80 animate-pulse" />
          ))}
        </div>
      ) : cars.length === 0 ? (
        <div className="text-center py-20 text-muted">
          <p className="text-lg mb-2">Aucune annonce publiée pour le moment.</p>
          <Link to="/sell" className="text-primary hover:underline">
            Publiez la première annonce →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map(car => <CarCard key={car.id} car={car} />)}
        </div>
      )}
    </section>
  );
}