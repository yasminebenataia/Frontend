import { Car } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-darker border-t border-border mt-20">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 font-bold text-xl mb-3">
            <Car className="text-primary" /> AutoMarket
            <span className="text-primary">.</span>
          </div>
          <p className="text-muted text-sm">
            La meilleure plateforme pour acheter et vendre des voitures
            d'occasion en Algérie.
          </p>
        </div>
        {[
          {
            title: "Navigation",
            links: ["Accueil", "Voitures", "Vendre", "Contact"],
          },
          {
            title: "Services",
            links: [
              "Estimation prix",
              "Financement",
              "Assurance",
              "Inspection",
            ],
          },
          { title: "Légal", links: ["CGU", "Confidentialité", "Cookies"] },
        ].map((col) => (
          <div key={col.title}>
            <h4 className="font-semibold mb-3">{col.title}</h4>
            <ul className="space-y-2">
              {col.links.map((l) => (
                <li key={l}>
                  <Link
                    to="#"
                    className="text-muted text-sm hover:text-primary transition"
                  >
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border text-center py-4 text-muted text-xs">
        © 2025 AutoMarket. Tous droits réservés.
      </div>
    </footer>
  );
}
