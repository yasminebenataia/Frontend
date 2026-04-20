import { Link } from "react-router-dom";
import { MapPin, Fuel, Settings, Calendar, Heart } from "lucide-react";
import { useState } from "react";

export default function CarCard({ car }) {
  const [liked, setLiked] = useState(false);

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden group hover:border-primary/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary/10">
      {/* Image */}
      <div className="relative overflow-hidden h-52">
        <img
          src={car.image}
          alt={`${car.make} ${car.model}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {car.badge && (
          <span className="absolute top-3 left-3 px-3 py-1 bg-primary text-white text-xs font-semibold rounded-full">
            {car.badge}
          </span>
        )}

        <button
          onClick={() => setLiked(!liked)}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur bg-black/40 transition ${liked ? "text-primary" : "text-white"}`}
        >
          <Heart size={16} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex justify-between items-start mb-1">
          <h3 className="font-bold text-lg">
            {car.make} {car.model}
          </h3>
          <span className="text-primary font-bold text-lg">
            {(car.price / 1000).toFixed(0)}K DA
          </span>
        </div>

        <div className="flex items-center gap-1 text-muted text-xs mb-4">
          <MapPin size={12} /> {car.location}
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs text-muted mb-4">
          <div className="flex items-center gap-1">
            <Calendar size={12} /> {car.year}
          </div>
          <div className="flex items-center gap-1">
            <Fuel size={12} /> {car.fuel}
          </div>
          <div className="flex items-center gap-1">
            <Settings size={12} /> {car.transmission}
          </div>
        </div>

        <div className="text-xs text-muted mb-4">
          {car.mileage.toLocaleString()} km
        </div>

        <Link
          to={`/car/${car.id}`}
          className="block text-center w-full py-2.5 bg-card border border-border text-sm rounded-xl hover:bg-primary hover:border-primary hover:text-white transition font-medium"
        >
          Voir l'annonce
        </Link>
      </div>
    </div>
  );
}
