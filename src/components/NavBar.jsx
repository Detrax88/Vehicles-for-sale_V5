import { NavLink, useNavigate } from "react-router-dom";
import "../css/NavBar.css";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";
import LoginButton from "./LoginButton";
import RegisterButton from "./RegisterButton";

function NavBar({ theme, toggleTheme }) {
  const { t, toggleLanguage } = useLanguage();
  const { isLoggedIn, username, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="navBar">
      {/* Bal oldal: felhasználó és Be/Kijelentkezés */}
      <div className="navbar-left">
        {t.siteTitle && <span className="navbar-brand">{t.siteTitle}</span>}
        {isLoggedIn ? (
          <>
            <span className="navbar-user">
              {t.loggedInAs} <strong>{username ?? t.defaultUser}</strong>
            </span>
            <button type="button" className="nav-btn" onClick={handleLogout}>
              {t.logout}
            </button>
          </>
        ) : (
          <>
            <LoginButton />
            <RegisterButton />
          </>
        )}
      </div>

      {/* Közép: Főoldal, Kedvencek, Rólunk */}
      <div className="navbar-links">
        <NavLink to="/" className="nav-link">
          {t.navHome}
        </NavLink>
        <NavLink to="/favorites" className="nav-link">
          {t.navFavorites}
        </NavLink>
        <NavLink to="/about" className="nav-link">
          {t.navAbout}
          </NavLink>
        <NavLink to="/UploadCar" className="nav-link">
          {t.navUploadCar || "Upload Car"} //benne hagyva, akkor is pontosan ugyanúgy működik, és hibamentes marad, ha egyszer valamiért mégis hiányozna a kulcs.
        </NavLink>
      </div>

      {/* Jobb oldal: Nappali/Éjszakai mód + Nyelvválasztó */}
      <div className="navbar-right">
        <button type="button" className="nav-btn" onClick={toggleTheme}>
          {theme === "dark" ? t.dayMode : t.nightMode}
        </button>
        <button type="button" className="nav-btn" onClick={toggleLanguage}>
          {t.langBtn}
        </button>
      </div>
    </nav>
  );
}

export default NavBar;