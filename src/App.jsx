import "./App.css";
import "./index.css";
import { Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Favorites from "./pages/Favorites.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import CarDetail from "./pages/CarDetail.jsx";
import useTheme from "./contexts/useTheme.js";
import UploadCar from "./pages/UploadCar.jsx";

export default function App() {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <NavBar theme={theme} toggleTheme={toggleTheme} />

      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/favorites" element={<Favorites />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/cars/:id" element={<CarDetail />} />
          <Route path="/UploadCar" element={<UploadCar />} />
        </Routes>
      </main>
    </>
  );
}