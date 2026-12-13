import { useEffect, useMemo, useState } from "react";
import { fetchCars, deleteCar, imgUrl } from "../services/api";
import { HAJTAS, VALTO, ft, datum, year } from "../services/utils";
import { VehicleDetails } from "../components/VehicleDetails";
import { getCarVisual } from "../services/carVisuals";
import "../index.css";
import "../css/Home.css";
import FavoriteButton from "../components/FavoriteButton";
import { Link } from "react-router-dom";
import { useLanguage } from "../contexts/LanguageContext.jsx";
import { useAuth } from "../contexts/AuthContext";
import { useVehicleContext } from "../contexts/VehicleContext";

/* Autó kártya (SerHome adatai) */
function CarCard({ car, onOpen, onDelete }) {
  const { t } = useLanguage();
  const visual = getCarVisual(car);
  const first = Array.isArray(car.images) ? car.images[0] : car.images;
  const fallbackSrc = imgUrl(typeof first === "string" ? first : first?.image);
  const src = visual?.src || fallbackSrc;

  return (
    <article className="card">
      <button type="button" className="primary card-img-btn" onClick={() => onOpen(car.id)}>
        {src ? (
          <img
            className="card-img"
            src={src}
            alt={`${car.gyarto} ${car.model}`}
            loading="lazy"
            onError={(e) => {
              if (fallbackSrc && e.currentTarget.src !== fallbackSrc) {
                e.currentTarget.src = fallbackSrc;
              }
            }}
          />
        ) : (
          <span className="card-img placeholder">{t.noImage}</span>
        )}
      </button>

      <div className="card-top">
        <h3 className="card-title">
          {car.gyarto} {car.model}
        </h3>
        <div className="card-actions">
          <FavoriteButton vehicle={car} />
          <span className="price">{ft(car.price_eur)} €</span>
        </div>
      </div>
      <p className="card-sub">
        {car.type} · {car.eng_volume}
      </p>

      <dl className="specs">
        <div>
          <dt>{t.year}</dt>
          <dd>{year(car.registration_date) ?? "–"}</dd>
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
          <dd>
            {t.driveMap?.[car.drive_method] ?? HAJTAS[car.drive_method] ?? car.drive_method}
          </dd>
        </div>
        <div>
          <dt>{t.colour}</dt>
          <dd>{car.colour}</dd>
        </div>
        <div>
          <dt>{t.registrationDate}</dt>
          <dd>{datum(car.registration_date)}</dd>
        </div>
        <div className="card-details">
          <Link to={`/cars/${car.id}`}>{t.details}</Link>
        </div>
      </dl>

      {car.can_delete && (
        <button
          type="button"
          className="delete-car card-delete"
          onClick={() => onDelete(car)}
        >
          {t.delete ?? "Törlés"}
        </button>
      )}
    </article>
  );
}

const EMPTY = {
  q: "",
  gyarto: "",
  model: "",
  maxPrice: "",
  minYear: "",
  gearbox: "",
  drive: "",
};

export default function Home() {
  const { t } = useLanguage();
  const { isLoggedIn } = useAuth();
  const { removeFromFavorites } = useVehicleContext();
  const [cars, setCars] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ok | error
  const [error, setError] = useState("");
  const [f, setF] = useState(EMPTY);
  const [sort, setSort] = useState("price_asc");
  const [openId, setOpenId] = useState(null);

  const set = (patch) => setF((p) => ({ ...p, ...patch }));

  const handleDelete = async (car) => {
    if (!window.confirm(t.confirmDeleteCar ?? "Biztosan törlöd ezt az autót?")) return;
    try {
      await deleteCar(car.id);
      removeFromFavorites(car.id);
      setCars((prev) => prev.filter((c) => c.id !== car.id));
    } catch (e) {
      alert(e.message);
    }
  };

  // Be- és kijelentkezéskor újratöltjük a listát, mert a can_delete a felhasználótól függ
  useEffect(() => {
    const ctrl = new AbortController();
    fetchCars(ctrl.signal)
      .then((list) => {
        setCars(list);
        setStatus("ok");
      })
      .catch((e) => {
        if (e.name === "AbortError") return;
        setError(e.message);
        setStatus("error");
      });
    return () => ctrl.abort();
  }, [isLoggedIn]);

  // A gyártó és modell opciói az autókból jönnek
  const gyartok = useMemo(() => [...new Set(cars.map((c) => c.gyarto))].sort(), [cars]);
  const modellek = useMemo(
    () =>
      [...new Set(cars.filter((c) => !f.gyarto || c.gyarto === f.gyarto).map((c) => c.model))].sort(),
    [cars, f.gyarto]
  );
  // A váltó és hajtás opciói a térképekből jönnek, így minden típus mindig látszik
  const valtok = useMemo(() => Object.keys(t.gearboxMap ?? VALTO), [t]);
  const hajtasok = useMemo(() => Object.keys(t.driveMap ?? HAJTAS), [t]);

  const shown = useMemo(() => {
    const q = f.q.trim().toLowerCase();
    const list = cars.filter((c) => {
      if (f.gyarto && c.gyarto !== f.gyarto) return false;
      if (f.model && c.model !== f.model) return false;
      if (f.maxPrice && c.price_eur > Number(f.maxPrice)) return false;
      if (f.minYear && (year(c.registration_date) ?? 0) < Number(f.minYear)) return false;
      if (f.gearbox !== "" && String(c.gearbox) !== f.gearbox) return false;
      if (f.drive !== "" && String(c.drive_method) !== f.drive) return false;
      if (q && ![c.gyarto, c.model, c.type, c.colour].join(" ").toLowerCase().includes(q)) return false;
      return true;
    });
    const sorters = {
      price_asc: (a, b) => a.price_eur - b.price_eur,
      price_desc: (a, b) => b.price_eur - a.price_eur,
      date_desc: (a, b) => new Date(b.registration_date) - new Date(a.registration_date),
      le_desc: (a, b) => b.le - a.le,
    };
    return [...list].sort(sorters[sort]);
  }, [cars, f, sort]);

  return (
    <div className="home">
      <header className="top">
        <h2>{t.usedCars}</h2>
        <p>
          {status === "ok"
            ? t.resultsCount(shown.length, cars.length)
            : t.loadingCars}
        </p>
      </header>

      <div className="layout">
        <aside className="filters" aria-label={t.filters}>
          <label>
            {t.search}
            <input
              type="search"
              placeholder={t.homeSearchPlaceholder}
              value={f.q}
              onChange={(e) => set({ q: e.target.value })}
            />
          </label>

          <label>
            {t.manufacturer}
            <select
              value={f.gyarto}
              onChange={(e) => set({ gyarto: e.target.value, model: "" })}
            >
              <option value="">{t.allManufacturers}</option>
              {gyartok.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
          </label>

          <label>
            {t.model}
            <select value={f.model} onChange={(e) => set({ model: e.target.value })}>
              <option value="">{t.allModels}</option>
              {modellek.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </label>

          <div className="row">
            <label>
              {t.maxPrice}
              <input
                type="number"
                min="0"
                step="500"
                value={f.maxPrice}
                onChange={(e) => set({ maxPrice: e.target.value })}
              />
            </label>
            <label>
              {t.minYear}
              <input
                type="number"
                min="1950"
                max={new Date().getFullYear()}
                value={f.minYear}
                onChange={(e) => set({ minYear: e.target.value })}
              />
            </label>
          </div>

          <label>
            {t.gearbox}
            <select value={f.gearbox} onChange={(e) => set({ gearbox: e.target.value })}>
              <option value="">{t.any}</option>
              {valtok.map((v) => (
                <option key={v} value={v}>
                  {t.gearboxMap?.[v] ?? VALTO[v] ?? v}
                </option>
              ))}
            </select>
          </label>

          <label>
            {t.drive}
            <select value={f.drive} onChange={(e) => set({ drive: e.target.value })}>
              <option value="">{t.any}</option>
              {hajtasok.map((v) => (
                <option key={v} value={v}>
                  {t.driveMap?.[v] ?? HAJTAS[v] ?? v}
                </option>
              ))}
            </select>
          </label>

          <button type="button" className="ghost" onClick={() => setF(EMPTY)}>
            {t.clearFilters}
          </button>
        </aside>

        <main>
          <div className="toolbar">
            <label>
              {t.sortBy}
              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="price_asc">{t.sortPriceAsc}</option>
                <option value="price_desc">{t.sortPriceDesc}</option>
                <option value="date_desc">{t.sortDateDesc}</option>
                <option value="le_desc">{t.sortPowerDesc}</option>
              </select>
            </label>
          </div>

          {status === "loading" && <p className="state">{t.loading}</p>}

          {status === "error" && (
            <div className="state err" role="alert">
              <strong>{t.dataUnavailable}</strong>
              <span>
                {t.serverCheckHint} ({error})
              </span>
            </div>
          )}

          {status === "ok" && shown.length === 0 && (
            <p className="state">{t.noMatchingCars}</p>
          )}

          <div className="grid">
            {shown.map((c) => (
              <CarCard
                key={c.id}
                car={c}
                onOpen={setOpenId}
                onDelete={handleDelete}
              />
            ))}
          </div>
        </main>
      </div>

      {openId !== null && (
        <VehicleDetails
          id={openId}
          onClose={() => setOpenId(null)}
          onDeleted={(carId) =>
            setCars((prev) => prev.filter((c) => c.id !== carId))
          }
        />
      )}
    </div>
  );
}