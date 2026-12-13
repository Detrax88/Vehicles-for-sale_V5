import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { createCar, getCarExtras, getGyarto, getModel, getType } from "../services/api";
import "../css/UploadCar.css";

const EMPTY_FORM = {
    gyarto_id: "",
    model_Id: "",
    type_id: "",
    vin_code: "",
    template_plate: "",
    colour: "",
    prd_yr: "",
    registration_date: "",
    mileages_km: "",
    price_eur: "",
    notes: "",
    eng_volume: "",
    drive_type: "",
    transmission: "",
    owner_id: "",
};

function UploadCar() {
    const navigate = useNavigate();

    // Választható listák (a backendből)
    const [gyartok, setGyartok] = useState([]);
    const [modellek, setModellek] = useState([]);
    const [tipusok, setTipusok] = useState([]);
    const [extras, setExtras] = useState([]);

    // Kiválasztott értékek
    const [gyartoId, setGyartoId] = useState("");
    const [modelId, setModelId] = useState("");
    const [typeId, setTypeId] = useState("");
    const [mentettExtras, setMentettExtras] = useState([]); // extra ID-k
    const [kep, setKep] = useState(null);
    const [form, setForm] = useState(EMPTY_FORM);

    // Állapot
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState("");

    // Induláskor: gyártók és extrák
    useEffect(() => {
        async function load() {
            try {
                const [gy, ex] = await Promise.all([getGyarto(), getCarExtras()]);
                setGyartok(gy);
                setExtras(ex);
            } catch (err) {
                console.error("Betöltési hiba:", err);
                setErrors({ general: "Az adatok betöltése nem sikerült." });
            }
        }
        load();
    }, []);

    // Gyártó változik -> modellek betöltése
    async function handleGyartoChange(e) {
        const id = e.target.value;
        setGyartoId(id);
        setModelId(""); setTypeId("");
        setModellek([]); setTipusok([]);
        if (id) {
            try { setModellek(await getModel(id)); }
            catch (err) { console.error(err); }
        }
    }

    // Modell változik -> típusok betöltése
    async function handleModelChange(e) {
        const id = e.target.value;
        setModelId(id);
        setTypeId("");
        setTipusok([]);
        if (id) {
            try { setTipusok(await getType(id)); }
            catch (err) { console.error(err); }
        }
    }

    function handleChange(e) {
        const { name, value } = e.target;
        setForm((f) => ({ ...f, [name]: value }));
    }

    function toggleExtra(id) {
        const s = String(id);
        setMentettExtras((prev) =>
            prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
        );
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setErrors({});
        setSuccess("");
        setSaving(true);

        const fd = new FormData();
        fd.append("gyarto_id", gyartoId);
        fd.append("model_Id", modelId);
        fd.append("type_id", typeId);
        fd.append("eng_volume", form.eng_volume);
        fd.append("drive_type", form.drive_type);
        fd.append("transmission", form.transmission);
        fd.append("owner_id", form.owner_id);

        fd.append("vin_code", form.vin_code.toUpperCase());
        fd.append("template_plate", form.template_plate.toUpperCase());
        if (form.colour) fd.append("colour", form.colour); // üresen a backend alapértéke marad
        fd.append("prd_yr", form.prd_yr);
        fd.append("registration_date", form.registration_date);
        fd.append("mileages_km", form.mileages_km);
        fd.append("price_eur", form.price_eur);
        fd.append("notes", form.notes);

        mentettExtras.forEach((id) => fd.append("extras", id)); // minden extra külön sor
        if (kep) fd.append("images", kep);

        try {
            await createCar(fd);
            setSuccess("Az autó sikeresen feltöltve.");
            setGyartoId(""); setModelId(""); setTypeId("");
            setModellek([]); setTipusok([]);
            setMentettExtras([]); setKep(null); setForm(EMPTY_FORM);
            e.target.reset();   // a fájl input törléséhez
            navigate("/");   // mentés után ide navigál (később az autó oldalára lehetne)
        } catch (err) {
            if (err.status === 400 && err.data) setErrors(err.data);
            else if (err.status === 401) setErrors({ general: "Be kell jelentkezned az autó feltöltéséhez." });
            else setErrors({ general: "A mentés nem sikerült." });
        } finally {
            setSaving(false);
        }
    }

    // Hibaüzenet egy mező alatt
    const hiba = (nev) =>
        errors[nev] ? (
            <small className="field_error">
                {[].concat(errors[nev]).join(" ")}
            </small>
        ) : null;

    return (
        <div className="upload-car-page">
            <div className="upload_car_container">
                <h1>Autó feltöltése</h1>

                <form className="car_details" onSubmit={handleSubmit}>
                    <div className="form-field">
                        <label className="field-label">Márka</label>
                        <select value={gyartoId} onChange={handleGyartoChange} required>
                            <option value="">Válassz márkát</option>
                            {gyartok.map((g) => (
                                <option key={g.id} value={g.id}>{g.gyarto}</option>
                            ))}
                        </select>
                        {hiba("gyarto_id")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Modell</label>
                        <select value={modelId} onChange={handleModelChange}
                                disabled={!gyartoId} required>
                            <option value="">Válassz modellt</option>
                            {modellek.map((m) => (
                                <option key={m.id} value={m.id}>{m.model}</option>
                            ))}
                        </select>
                        {hiba("model_Id")}
                    </div>

                    <div className="form-field full-width">
                        <label className="field-label">Típus</label>
                        <select value={typeId} onChange={(e) => setTypeId(e.target.value)}
                                disabled={!modelId} required>
                            <option value="">Válassz típust</option>
                            {tipusok.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.type} ({t.eng_volume}, {t.le} LE)
                                </option>
                            ))}
                        </select>
                        {hiba("type_id")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Motor hengerűrtartalom (cm³)</label>
                        <input type="number" name="eng_volume" min="0"
                            value={form.eng_volume} onChange={handleChange} required />
                        {hiba("eng_volume")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Hajtás típusa</label>
                        <select name="drive_type" value={form.drive_type} onChange={handleChange} required>
                            <option value="">Válassz hajtást</option>
                            <option value="FWD">Elsőkerék-meghajtás (FWD)</option>
                            <option value="RWD">Hátsókerék-meghajtás (RWD)</option>
                            <option value="AWD">Összkerék-meghajtás (AWD)</option>
                        </select>
                        {hiba("drive_type")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Váltó típusa</label>
                        <select name="transmission" value={form.transmission} onChange={handleChange} required>
                            <option value="">Válassz váltót</option>
                            <option value="MANUAL">Manuális</option>
                            <option value="AUTOMATIC">Automata</option>
                            <option value="SEMI_AUTOMATIC">Félautomata</option>
                        </select>
                        {hiba("transmission")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Szín</label>
                        <input type="text" name="colour" placeholder="Vörös"
                               value={form.colour} onChange={handleChange} />
                        {hiba("colour")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Alvázszám (17 karakter)</label>
                        <input type="text" name="vin_code" maxLength={17}
                               value={form.vin_code} onChange={handleChange} required />
                        {hiba("vin_code")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Rendszám (pl. ABCD-123)</label>
                        <input type="text" name="template_plate" maxLength={8}
                               value={form.template_plate} onChange={handleChange} required />
                        {hiba("template_plate")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Gyártási év</label>
                        <input type="number" name="prd_yr" min="1900" max="2100"
                               value={form.prd_yr} onChange={handleChange} required />
                        {hiba("prd_yr")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Forgalomba helyezés dátuma</label>
                        <input type="date" name="registration_date"
                               value={form.registration_date} onChange={handleChange} required />
                        {hiba("registration_date")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Óraállás (km)</label>
                        <input type="number" name="mileages_km" min="0"
                               value={form.mileages_km} onChange={handleChange} required />
                        {hiba("mileages_km")}
                    </div>

                    <div className="form-field">
                        <label className="field-label">Ár</label>
                        <div className="price-input-wrap">
                            <input type="number" name="price_eur" min="0"
                                   value={form.price_eur} onChange={handleChange} required />
                            <span className="price-currency">EUR</span>
                        </div>
                        {hiba("price_eur")}
                    </div>

                    <div className="form-field full-width">
                        <label className="field-label">Extrák</label>
                        <div className="extras_list">
                            {extras.map((x) => (
                                <label key={x.id} className="extra-item">
                                    <input
                                        type="checkbox"
                                        checked={mentettExtras.includes(String(x.id))}
                                        onChange={() => toggleExtra(x.id)}
                                    />
                                    <span>{x.extra}</span>
                                </label>
                            ))}
                        </div>
                        {hiba("extras")}
                    </div>

                    <div className="form-field full-width">
                        <label className="field-label">Kép</label>
                        <input type="file" accept="image/*"
                               onChange={(e) => setKep(e.target.files[0] || null)} />
                        {hiba("images")}
                    </div>

                    <div className="form-field full-width">
                        <label className="field-label">Leírás</label>
                        <input type="text" name="notes" maxLength={255}
                               value={form.notes} onChange={handleChange} required />
                        {hiba("notes")}
                    </div>

                    {errors.general && <p className="form-error full-width">{errors.general}</p>}
                    {errors.detail && <p className="form-error full-width">{errors.detail}</p>}
                    {errors.non_field_errors && (
                        <p className="form-error full-width">
                            {[].concat(errors.non_field_errors).join(" ")}
                        </p>
                    )}
                    {success && <p className="form-success full-width">{success}</p>}

                    <button type="submit" className="submit-btn" disabled={saving}>
                        {saving ? "Mentés..." : "Autó feltöltése"}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default UploadCar;