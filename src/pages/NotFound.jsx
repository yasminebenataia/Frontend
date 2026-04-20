import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center text-center px-6">
      <div>
        <h1 className="text-8xl font-black text-primary mb-4">404</h1>
        <p className="text-2xl font-bold mb-2">Page introuvable</p>
        <p className="text-muted mb-8">
          La page que vous cherchez n'existe pas.
        </p>
        <Link
          to="/"
          className="px-6 py-3 bg-primary hover:bg-red-700 text-white rounded-xl font-medium transition"
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
