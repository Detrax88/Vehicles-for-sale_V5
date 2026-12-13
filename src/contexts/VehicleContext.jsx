import { createContext, useState, useContext, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";

const VehicleContext = createContext();

export const useVehicleContext = () => useContext(VehicleContext);

const storageKey = (username) => `favorites-${username}`;

function readFavorites(username) {
  try {
    const stored = localStorage.getItem(storageKey(username));
    if (stored) {
      const parsed = JSON.parse(stored);
      return Array.isArray(parsed) ? parsed : [];
    }
  } catch {
    // hibás vagy elérhetetlen tárolás
  }
  return [];
}

export const VehicleProvider = ({ children }) => {
  const { isLoggedIn, username } = useAuth();
  const [favorites, setFavorites] = useState([]);
  const [loadedFor, setLoadedFor] = useState(null);

  // Be- és kijelentkezéskor a megfelelő felhasználó kedvencei töltődnek be
  useEffect(() => {
    if (isLoggedIn && username) {
      setFavorites(readFavorites(username));
      setLoadedFor(username);
    } else {
      setFavorites([]);
      setLoadedFor(null);
    }
  }, [isLoggedIn, username]);

  // Mentés csak akkor, ha már a jelenlegi felhasználó adatai vannak betöltve
  useEffect(() => {
    if (!isLoggedIn || !username || loadedFor !== username) return;
    try {
      localStorage.setItem(storageKey(username), JSON.stringify(favorites));
    } catch {
      // a tárolás nem elérhető
    }
  }, [favorites, isLoggedIn, username, loadedFor]);

  const addtoFavorites = (vehicle) => {
    if (!isLoggedIn) return;
    setFavorites((prev) =>
      prev.some((favorite) => favorite.id === vehicle.id)
        ? prev
        : [...prev, vehicle]
    );
  };

  const removeFromFavorites = (vehicleId) => {
    setFavorites((prev) => prev.filter((vehicle) => vehicle.id !== vehicleId));
  };

  const clearFavorites = () => {
  setFavorites([]);
};

  const isFavorite = (vehicleId) => {
    return isLoggedIn && favorites.some((vehicle) => vehicle.id === vehicleId);
  };

  const value = {
    favorites,
    addtoFavorites,
    removeFromFavorites,
    clearFavorites,
    isFavorite,
  };

  return (
    <VehicleContext.Provider value={value}>{children}</VehicleContext.Provider>
  );
};