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
import Preferences from "./pages/Preferences";
import Favorites from "./pages/Favorites";
import ChatBot from "./components/ChatBot";
import VoiceChat from "./components/VoiceChat";
import axios from 'axios' // 1. Import axios

// 2. Set the ngrok bypass header globally
axios.defaults.headers.common['ngrok-skip-browser-warning'] = '69420';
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
              <ChatBot />
              <VoiceChat />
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
          <Route path="/preferences" element={<Preferences />} />
          <Route path="/favorites" element={<ProtectedRoute><Favorites /></ProtectedRoute>} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />{" "}
          {/* ✅ déplacé avant NotFound */}
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
