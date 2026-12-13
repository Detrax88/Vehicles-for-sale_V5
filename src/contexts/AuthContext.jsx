import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AuthContext = createContext(null);

function parseJwt(token) {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const json = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("token"));
  const [savedName, setSavedName] = useState(() =>
    localStorage.getItem("username")
  );

  // authFetch jelzi, ha a refresh token is lejárt
  useEffect(() => {
    const onForcedLogout = () => {
      localStorage.removeItem("username");
      setSavedName(null);
      setToken(null);
    };
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, []);

  const login = (access, refresh, name) => {
    localStorage.setItem("token", access);
    if (refresh) localStorage.setItem("refresh", refresh);
    if (name) {
      localStorage.setItem("username", name);
      setSavedName(name);
    }
    setToken(access);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("refresh");
    localStorage.removeItem("username");
    setSavedName(null);
    setToken(null);
  };

  const user = useMemo(() => (token ? parseJwt(token) : null), [token]);

  const isStaff = user?.is_staff === true;
  const isSuperuser = user?.is_superuser === true;
  // Elsődlegesen a tokenből, tartalékként a belépéskor mentett névből
  const username = user?.username ?? (token ? savedName : null);

  // Ugyanazt a szabályt követi, mint a backend view_des_id nézete:
  // staff vagy az autó tulajdonosa (az owner a SerDes-ben felhasználónév).
  const canManageCar = (car) => {
    if (!token || !car) return false;
    return isStaff || (!!username && car.owner === username);
  };

  // Törlés: staff vagy a feltöltő (ugyanaz a szabály, mint a módosításnál)
  const canDeleteCar = (car) => canManageCar(car);

  const value = {
    isLoggedIn: !!token,
    username,
    isStaff,
    isSuperuser,
    canManageCar,
    canDeleteCar,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}