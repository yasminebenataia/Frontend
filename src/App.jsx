import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Home from "./pages/Home";
import Listings from "./pages/Listings";
import CarDetail from "./pages/CarDetail";
import Prediction from "./pages/Prediction";
import SellCar from "./pages/SellCar";
import Contact from "./pages/Contact";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import MyCars from "./pages/MyCars";
import Chat from "./pages/Chat";
import Messages from "./pages/Messages";
import Profile from "./pages/Profile";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Page login — sans navbar */}
        <Route path="/login" element={<Login />} />

        {/* Pages protégées — avec navbar */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Home />} />
          <Route path="listings" element={<Listings />} />
          <Route path="car/:id" element={<CarDetail />} />
          <Route path="prediction" element={<Prediction />} />
          <Route path="sell" element={<SellCar />} />
          <Route path="contact" element={<Contact />} />
          <Route path="my-cars" element={<MyCars />} />
          <Route path="messages" element={<Messages />} />
          <Route path="chat/:other_id/:car_id" element={<Chat />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />{" "}
          {/* ✅ déplacé avant NotFound */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
