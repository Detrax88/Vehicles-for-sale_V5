export const API_BASE = "http://127.0.0.1:8000";

export const API_ENDPOINTS = {
  register: `${API_BASE}/auth/register/`,
  login: `${API_BASE}/auth/login/`,
  refresh: `${API_BASE}/auth/refresh/`,
};

export const URL_HOME = `${API_BASE}/home/`;
export const URL_DES = (id) => `${API_BASE}/des/${id}/`;
export const URL_DES_LIST = `${API_BASE}/des/`;

export const imgUrl = (path) =>
  !path ? null : path.startsWith("http") ? path : `${API_BASE}${path}`;

// ---------- Bejelentkezés ----------

export async function loginUser({ username, password }) {
  const response = await fetch(API_ENDPOINTS.login, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });

  let data = {};
  try {
    data = await response.json();
  } catch {
    // a válasz nem JSON
  }

  return { ok: response.ok, status: response.status, data };
}

// ---------- Tokenes kérések ----------

async function refreshAccessToken() {
  const refresh = localStorage.getItem("refresh");
  if (!refresh) return null;

  try {
    const res = await fetch(API_ENDPOINTS.refresh, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return null;

    const data = await res.json();
    localStorage.setItem("token", data.access);
    if (data.refresh) localStorage.setItem("refresh", data.refresh);
    return data.access;
  } catch {
    return null;
  }
}

export async function authFetch(url, options = {}) {
  const send = (token) =>
    fetch(url, {
      ...options,
      headers: {
        ...options.headers,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

  let res = await send(localStorage.getItem("token"));

  if (res.status === 401) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      res = await send(newToken);
    } else {
      // a refresh token is lejárt: kényszerített kijelentkezés
      localStorage.removeItem("token");
      localStorage.removeItem("refresh");
      window.dispatchEvent(new Event("auth:logout"));
    }
  }

  return res;
}

// ---------- Segédfüggvények ----------

function httpError(res, url, data = null) {
  const err = new Error(`${res.status} – ${url}`);
  err.status = res.status;
  err.data = data; // pl. 400 esetén a mezőnkénti hibák
  return err;
}

// Tokenes GET, ami hibás státusznál kivételt dob, és JSON-t ad vissza
async function getJson(url, signal) {
  const res = await authFetch(url, { signal });
  if (!res.ok) throw httpError(res, url);
  return res.json();
}

// ---------- Autók ----------

// Autólista (/home/). Nyilvános, de ha van token, elküldjük, hogy a
// backend ki tudja számolni a can_delete mezőt a bejelentkezett felhasználóra.
export async function fetchCars(signal) {
  const res = await authFetch(URL_HOME, { signal });
  if (!res.ok) throw httpError(res, URL_HOME);
  const data = await res.json();
  return Array.isArray(data) ? data : data.results ?? [];
}

// Egy autó részletei (bejelentkezés kell)
export async function fetchCar(id, signal) {
  const url = URL_DES(id);
  const res = await authFetch(url, { signal });
  if (!res.ok) throw httpError(res, url);
  return res.json();
}

// Autó törlése (staff vagy tulajdonos)
export async function deleteCar(id) {
  const res = await authFetch(URL_DES(id), { method: "DELETE" });
  if (res.status === 403) throw new Error("Nincs jogosultságod a törléshez.");
  if (res.status === 401) throw new Error("A munkamenet lejárt, jelentkezz be újra.");
  if (!res.ok) throw new Error(`Törlés sikertelen (${res.status})`);
}

// Autó létrehozása.
// formData: FormData objektum (a kép miatt nem JSON).
// A Content-Type fejlécet NEM állítjuk be, a böngésző generálja a boundary-val.
// Az Authorization fejlécet az authFetch teszi hozzá.
export async function createCar(formData) {
  const res = await authFetch(URL_DES_LIST, {
    method: "POST",
    body: formData,
  });

  const data = await res.json().catch(() => null);
  if (!res.ok) throw httpError(res, URL_DES_LIST, data);
  return data;
}

// ---------- Legördülő listák (feltöltő oldalhoz) ----------

export const getCarExtras = (signal) => getJson(`${API_BASE}/extras/`, signal);
export const getGyarto = (signal) => getJson(`${API_BASE}/gyarto/`, signal);
export const getModel = (gyartoId, signal) => getJson(`${API_BASE}/model/?gyarto=${gyartoId}`, signal);
export const getType = (modelId, signal) => getJson(`${API_BASE}/type/?model=${modelId}`, signal);