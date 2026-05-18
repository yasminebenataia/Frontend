import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { FavoritesProvider } from "./context/FavoritesContext"; // ✅ ajout
import { Toaster } from "react-hot-toast"; // ✅ ajout

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <FavoritesProvider>
        <App />
        {/* ✅ Toaster global pour toutes les notifications toast */}
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "#1A1A1A",
              color: "#fff",
              border: "1px solid #2A2A2A",
              borderRadius: "12px",
            },
          }}
        />
      </FavoritesProvider>
    </AuthProvider>
  </StrictMode>,
);