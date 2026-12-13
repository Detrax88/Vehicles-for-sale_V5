import React, { useState, useEffect } from "react";
import { getCarExtras } from "../../services/api";

function ExtrasList() {
    const [extras, setExtras] = useState([]);              // a választható lista
    const [mentettExtras, setMentettExtras] = useState([]); // kiválasztott ID-k

    useEffect(() => {
        async function fetchCarExtras() {
            try {
                setExtras(await getCarExtras());
            } catch (err) {
                console.error("Extrák betöltése sikertelen:", err);
            }
        }
        fetchCarExtras();
    }, []);

    const kivalasztottExtrak = extras.filter((x) =>
        mentettExtras.includes(String(x.id))
    );

    return (
        <div className="upload_car_container">
            <h1>Autó feltöltése</h1>
            <div className="car_details">
                <p>Extrák</p>
                <select
                    name="Extras"
                    multiple
                    value={mentettExtras}
                    onChange={(e) =>
                        setMentettExtras(
                            Array.from(e.target.selectedOptions, (o) => o.value)
                        )
                    }
                >
                    {extras.map((extra) => (
                        <option key={extra.id} value={extra.id}>
                            {extra.extra}
                        </option>
                    ))}
                </select>

                {kivalasztottExtrak.length > 0 && (
                    <div>
                        <p>Kiválasztott extrák:</p>
                        <ul>
                            {kivalasztottExtrak.map((extra) => (
                                <li key={extra.id}>{extra.extra}</li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ExtrasList;