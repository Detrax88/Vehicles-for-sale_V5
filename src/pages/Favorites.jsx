import { useState } from "react";
import { useVehicleContext } from "../contexts/VehicleContext";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import VehicleDetails from "../components/VehicleDetails";
import { getCarVisual } from "../services/carVisuals";
// [TUNER BE/KI] Aktiváláshoz vedd le a kommentjelet a lenti sorok elől; kikapcsoláshoz tedd vissza.
// import { buildHeadlightStyle } from "../services/carVisuals";
// import HeadlightTuner from "../components/HeadlightTuner";
import "../css/Favorites.css";

const API = "http://localhost:8000"; // a Django szerver címe

// A backendből jövő kép teljes URL-je
const imgUrl = (p) => {
  if (!p) return "/placeholder.png";
  if (p.startsWith("http")) return p;
  return `${API}${p.startsWith("/") ? "" : "/media/"}${p}`;
};

// Először a frontend képe (getCarVisual -> /images/cars/*.webp), ha nincs, akkor a backendé (images)
const getImgSrc = (vehicle, visual) => visual?.src || imgUrl(vehicle.images);

// Ha a frontend képe nem tölt be (hiányzó fájl), átvált a backend képére
const handleImgError = (e, vehicle) => {
  const backendUrl = imgUrl(vehicle.images);
  e.currentTarget.onerror = null; // végtelen ciklus ellen
  if (e.currentTarget.src !== backendUrl) {
    e.currentTarget.src = backendUrl;
  }
};

function Favorites() {
  const { favorites, clearFavorites } = useVehicleContext();
  const { t } = useLanguage();
  const [selectedId, setSelectedId] = useState(null);
  const [activeId, setActiveId] = useState(null);
  // [TUNER BE/KI] Aktiváláshoz vedd le a kommentjelet az alábbi sor elől; kikapcsoláshoz tedd vissza.
  // const [customHl, setCustomHl] = useState(null);

  const activeVehicle =
    favorites.find((v) => v.id === activeId) || favorites[0] || null;

  const activeVisual = activeVehicle ? getCarVisual(activeVehicle) : null;

  const handleClearAll = () => {
    if (!window.confirm(t.confirmClearFavorites)) return;
    clearFavorites();
    setSelectedId(null);
    setActiveId(null);
  };

  if (favorites.length === 0) {
    return (
      <div className="favorites-empty">
        <h2>{t.noFavorites}</h2>
      </div>
    );
  }

  // [TUNER BE/KI] Aktiváláshoz vedd le a kommentjelet a lenti blokk elől; kikapcsoláshoz tedd vissza.
  // const effectiveStyle = customHl
  //   ? buildHeadlightStyle(customHl)
  //   : activeVisual?.headlightStyle;

  return (
    <div className="favorites">
      <div className="favorites-header"></div>
      <h2>{t.favoriteVehicles}</h2>
      <button type="button" className="clear-favorites" onClick={handleClearAll}>
        {t.clearAllFavorites}
      </button>

      {/* Kedvenc autók kompakt felső választósávja */}
      <div className="vehicle-list">
        {favorites.map((vehicle) => {
          const visual = getCarVisual(vehicle);
          const isActive = activeVehicle?.id === vehicle.id;

          return (
            console.log(vehicle.images),
            <button
              key={vehicle.id}
              type="button"
              className={`fav-card ${isActive ? "is-active" : ""}`}
              onClick={() => setActiveId(vehicle.id)}
              onDoubleClick={() => setSelectedId(vehicle.id)}
            >
              <img
                src={getImgSrc(vehicle, visual)}
                onError={(e) => handleImgError(e, vehicle)}
                alt={`${vehicle.gyarto} ${vehicle.model}`}
                className="fav-thumb"
                loading="lazy"
              />
              <span className="fav-title">
                {vehicle.gyarto} {vehicle.model}
              </span>
              <span className="card-sub">{vehicle.type}</span>
              <span className="price">{vehicle.price_eur} €</span>
            </button>
          );
        })}
      </div>

      {/* Szalon pódium – az aktív kedvenc autóval */}
      {activeVehicle && activeVisual && (
        <section className="podium-stage" aria-live="polite">
          <div
            key={activeVehicle.id}
            className={`podium-car-wrap ${activeVisual.bodyClass}`}
            style={activeVisual.headlightStyle}
          >
            {/* [TUNER BE] Tuner aktív módban a style propban használd: style={effectiveStyle} */}
            <div className="podium-ground-shadow" aria-hidden="true" />
            <div className="podium-underglow" aria-hidden="true" />
            <div className="headlight-beam" aria-hidden="true" />

            <img
              src={getImgSrc(activeVehicle, activeVisual)}
              onError={(e) => handleImgError(e, activeVehicle)}
              alt={`${activeVehicle.gyarto} ${activeVehicle.model}`}
              className="podium-car-img"
            />

            {/* Éjszakai módban felkapcsolódó fényszóró-fénypontok */}
            <span className="headlight-glow headlight-near" aria-hidden="true" />
            <span className="headlight-glow headlight-far" aria-hidden="true" />
          </div>

          {/* [TUNER BE/KI] Aktiváláshoz vedd le a kommentjelet a lenti sorok körül; kikapcsoláshoz tedd vissza. */}
          {/* <HeadlightTuner */}
          {/*   vehicle={activeVehicle} */}
          {/*   initialHl={activeVisual.hl} */}
          {/*   onChange={setCustomHl} */}
          {/* /> */}

          <div className="podium-info-bar">
            <div className="podium-info-text">
              <h3>
                {activeVehicle.gyarto} {activeVehicle.model}
              </h3>
              <div className="podium-meta">
                {activeVehicle.type && <span>{activeVehicle.type}</span>}
                {activeVehicle.prd_yr && <span>{activeVehicle.prd_yr}</span>}
                {activeVehicle.colour && (
                  <span className="podium-colour">{activeVehicle.colour}</span>
                )}
                <span className="podium-price">{activeVehicle.price_eur} €</span>
              </div>
            </div>

            <button
              type="button"
              className="podium-details-btn"
              onClick={() => setSelectedId(activeVehicle.id)}
            >
              {t.details || t.viewDetails || "Részletek"}
            </button>
          </div>
        </section>
      )}

      {selectedId && (
        <VehicleDetails id={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}

export default Favorites;