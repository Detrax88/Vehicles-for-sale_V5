import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { fetchCar, deleteCar, imgUrl } from "../services/api";
import { getCarVisual } from "../services/carVisuals";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import "../css/Cardetail.css";

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn, canManageCar } = useAuth();
  const { t, lang } = useLanguage();

  const [car, setCar] = useState(null);
  const [errorKey, setErrorKey] = useState("");
  const [deleting, setDeleting] = useState(false);

  const locale = lang === "hu" ? "hu-HU" : "en-US";

  useEffect(() => {
    if (!isLoggedIn) return;

    const controller = new AbortController();
    setErrorKey("");

    fetchCar(id, controller.signal)
      .then(setCar)
      .catch((err) => {
        if (err.name === "AbortError") return;
        setErrorKey(err.status === 404 ? "carNotFound" : "carLoadError");
      });

    return () => controller.abort();
  }, [id, isLoggedIn]);

  const handleDelete = async () => {
    if (!window.confirm(t.confirmDeleteCar)) return;

    setDeleting(true);
    try {
      await deleteCar(car.id);
      navigate("/");
    } catch (err) {
      if (err.status === 403) {
        alert(t.deleteForbidden);
      } else if (err.status === 401) {
        alert(t.sessionExpired);
      } else {
        alert(t.deleteFailed(err.status ?? "?"));
      }
      setDeleting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="car-detail-page">
        <p className="car-detail-state">
          {t.loginToViewPrefix}
          <Link to="/login">{t.loginToViewLink}</Link>
          {t.loginToViewSuffix}
        </p>
      </div>
    );
  }

  if (errorKey) {
    return (
      <div className="car-detail-page">
        <p className="car-detail-state">{t[errorKey]}</p>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="car-detail-page">
        <p className="car-detail-state">{t.loading}</p>
      </div>
    );
  }

  const visual = getCarVisual({ ...car, id: car.id ?? id });
  const firstImg = Array.isArray(car.images) ? car.images[0] : car.images;
  const fallbackSrc = firstImg
    ? imgUrl(typeof firstImg === "string" ? firstImg : firstImg?.image)
    : "";
  const imgSrc = visual?.src || fallbackSrc;

  return (
    <div className="car-detail-page">
      <div className="car-detail-container">
        <div className="car-detail-top">
          <Link to="/" className="car-detail-back">
            ← {t.home || "Home"}
          </Link>
        </div>

        <article className="car-detail-card">
          <div className="car-detail-header">
            <h1 className="car-detail-title">
              {car.gyarto} {car.model} {car.type}
            </h1>
            <p className="car-detail-price">{car.price_eur} EUR</p>
          </div>

          {imgSrc && (
            <div className="car-detail-showcase">
              <img
                src={imgSrc}
                alt={`${car.gyarto} ${car.model}`}
                className="car-detail-img"
                onError={(e) => {
                  if (fallbackSrc && e.currentTarget.src !== fallbackSrc) {
                    e.currentTarget.src = fallbackSrc;
                  }
                }}
              />
            </div>
          )}

          <ul className="car-detail-specs">
            <li>
              <strong>{t.manufacturer}</strong>
              {car.gyarto}
            </li>
            <li>
              <strong>{t.licensePlate}</strong>
              {car.template_plate}
            </li>
            <li>
              <strong>{t.engine}</strong>
              {car.eng_volume}
            </li>
            <li>
              <strong>{t.power}</strong>
              {car.le} {t.hpUnit}
            </li>
            <li>
              <strong>{t.colour}</strong>
              {car.colour}
            </li>
            <li>
              <strong>{t.vin}</strong>
              {car.vin_code}
            </li>
            <li>
              <strong>{t.gearbox}</strong>
              {t.gearboxMap?.[car.gearbox] ?? car.gearbox}
            </li>
            <li>
              <strong>{t.drive}</strong>
              {t.driveMap?.[car.drive_method] ?? car.drive_method}
            </li>
            <li>
              <strong>{t.extras}</strong>
              {car.extras?.map((x) => x.extra).join(", ") || t.none}
            </li>
            <li>
              <strong>{t.registrationDate}</strong>
              {car.registration_date
                ? new Date(car.registration_date).toLocaleDateString(locale)
                : t.notSpecified}
            </li>
            <li>
              <strong>{t.mileage}</strong>
              {car.mileages_km != null
                ? `${Number(car.mileages_km).toLocaleString(locale)} km`
                : t.notSpecified}
            </li>
            <li>
              <strong>{t.uploader}</strong>
              {car.owner ?? t.unknown}
            </li>
          </ul>

          {canManageCar(car) && (
            <button
              type="button"
              className="car-detail-delete"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? t.deleting : t.delete}
            </button>
          )}
        </article>
      </div>
    </div>
  );
}