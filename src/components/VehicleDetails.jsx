import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { fetchCar, deleteCar } from "../services/api";
import { HAJTAS, VALTO, ft, datum } from "../services/utils";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import { useAuth } from "../contexts/AuthContext";
import { useVehicleContext } from "../contexts/VehicleContext";
import "../index.css";
import "../css/VehicleDetails.css";

function Plate({ value, label }) {
  return (
    <span className="plate" aria-label={`${label}: ${value}`}>
      <span className="plate-eu">H</span>
      <span className="plate-text">{value}</span>
    </span>
  );
}

// Egy autó részletes adatai felugró ablakban (/des/<id>/ – SerDes)
export function VehicleDetails({ id, onClose, onDeleted }) {
  const [car, setCar] = useState(null);
  const [err, setErr] = useState("");
  const [deleting, setDeleting] = useState(false);
  const { t } = useLanguage();
  const { isLoggedIn } = useAuth();
  const { removeFromFavorites } = useVehicleContext();

  useEffect(() => {
    setCar(null);
    setErr("");

    // Vendégként nem kérjük le az adatot (401 lenne rá)
    if (!isLoggedIn) return;

    const ctrl = new AbortController();
    fetchCar(id, ctrl.signal)
      .then(setCar)
      .catch((e) => {
        if (e.name === "AbortError") return;
        setErr(e.status === 401 ? "401" : e.message);
      });
    return () => ctrl.abort();
  }, [id, isLoggedIn]);

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleDelete = async () => {
    if (!window.confirm(t.confirmDeleteCar ?? "Biztosan törlöd ezt az autót?")) return;

    setDeleting(true);
    try {
      await deleteCar(car.id);
      removeFromFavorites(car.id);
      onDeleted?.(car.id);
      onClose();
    } catch (e) {
      alert(e.message);
      setDeleting(false);
    }
  };

  const needsLogin = !isLoggedIn || err === "401";

  return (
    <div className="overlay" onClick={onClose}>
      <div
        className="dialog"
        role="dialog"
        aria-modal="true"
        aria-label={t.carDetails}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="close"
          onClick={onClose}
          aria-label={t.close}
        >
          ×
        </button>

        {needsLogin && (
          <p className="state">
            {t.loginToViewPrefix}
            <Link to="/login" onClick={onClose}>
              {t.loginToViewLink}
            </Link>
            {t.loginToViewSuffix}
          </p>
        )}

        {!needsLogin && err && (
          <p className="state err" role="alert">
            {t.loadError}: {err}
          </p>
        )}
        {!needsLogin && !car && !err && <p className="state">{t.loading}</p>}

        {!needsLogin && car && (
          <>
            <Plate value={car.template_plate} label={t.licensePlate} />
            <h2>
              {car.gyarto} {car.model}
            </h2>
            <p className="card-sub">
              {car.type} · {car.eng_volume}
            </p>
            <p className="price big">{ft(car.price_eur)} €</p>

            <dl className="specs">
              <div>
                <dt>{t.vin}</dt>
                <dd className="vin">{car.vin_code}</dd>
              </div>
              <div>
                <dt>{t.colour}</dt>
                <dd>{car.colour}</dd>
              </div>
              <div>
                <dt>{t.power}</dt>
                <dd>
                  {car.le} {t.hpUnit}
                </dd>
              </div>
              <div>
                <dt>{t.gearbox}</dt>
                <dd>{t.gearboxMap?.[car.gearbox] ?? VALTO[car.gearbox] ?? car.gearbox}</dd>
              </div>
              <div>
                <dt>{t.drive}</dt>
                <dd>{t.driveMap?.[car.drive_method] ?? HAJTAS[car.drive_method] ?? car.drive_method}</dd>
              </div>
              <div>
                <dt>{t.registrationDate}</dt>
                <dd>{datum(car.registration_date)}</dd>
              </div>
              <div>
                <dt>{t.mileage}</dt>
                <dd>
                  {car.mileages_km != null ? `${ft(car.mileages_km)} km` : "–"}
                </dd>
              </div>
            </dl>

            <h3 className="sub">{t.extras}</h3>
            {car.extras?.length ? (
              <ul className="chips">
                {car.extras.map((x) => (
                  <li key={x.id}>{x.extra}</li>
                ))}
              </ul>
            ) : (
              <p className="card-sub">{t.noExtras}</p>
            )}

            {car.can_delete && (
              <button
                type="button"
                className="delete-car"
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? t.deleting : t.delete}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default VehicleDetails;