import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin border-2 border-primary border-t-transparent rounded-full w-10 h-10" />
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;

  return children;
}
