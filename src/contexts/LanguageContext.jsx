import { createContext, useContext, useState } from "react";

// 1. Ide kerül az egész weboldal központi szótára (bármikor szabadon bővítheted)
const translations = {
  hu: {
    // Fejléc / App.jsx
    loggedInAs: "Bejelentkezve:",
    defaultUser: "felhasználó",
    logout: "Kijelentkezés",
    dayMode: "☀️ Nappali mód",
    nightMode: "🌙 Éjszakai mód",
    langBtn: "🇬🇧 English",

    // Gombok / Menü (NavBar)
    login: "Bejelentkezés",
    register: "Regisztráció",
    navHome: "Főoldal",
    navAbout: "Rólunk",
    navFavorites: "Kedvencek",
    navUploadCar: "Autó feltöltése",

    // Példa oldal-szövegek
    homeTitle: "Üdvözlünk az oldalon!",
    favoritesTitle: "Kedvencek",

    carDetails: "Autó részletei",
    close: "Bezárás",
    licensePlate: "Rendszám",
    loadError: "Nem sikerült betölteni",
    loading: "Betöltés…",
    vin: "Alvázszám",
    colour: "Szín",
    power: "Teljesítmény",
    hpUnit: "LE",
    gearbox: "Váltó",
    drive: "Hajtás",
    registrationDate: "Forgalomba helyezés",
    extras: "Felszereltség",
    noExtras: "Ehhez az autóhoz nincs felszereltség rögzítve.",

    aboutTitle: "Rólunk",
    aboutP1: "Üdvözlünk járműértékesítő weboldalunkon! Elkötelezettek vagyunk amellett, hogy a legjobb eladó járművek kínálatát nyújtsuk neked. Csapatunk szenvedélyesen segít megtalálni az igényeidnek és a költségvetésednek leginkább megfelelő járművet.",
    aboutP2: "Akár új vagy használt autót, kisteherautót vagy SUV-t keresel, széles választékkal állunk rendelkezésedre. Kínálatunkat folyamatosan frissítjük, hogy mindig elérhesd a legújabb modelleket és ajánlatokat.",
    aboutP3: "Köszönjük, hogy a mi weboldalunkat választottad járművásárláshoz. Örömmel állunk rendelkezésedre!",
    contactUsAt: "Lépj kapcsolatba velünk:",

    searchPlaceholder: "Járművek keresése...",

    carNotFound: "Az autó nem található.",
    carLoadError: "Nem sikerült betölteni az autót.",
    confirmDeleteCar: "Biztosan törlöd ezt az autót?",
    confirmDelete: "Biztosan törlöd ezt az autót?",
    loginToViewPrefix: "Az autó részleteinek megtekintéséhez ",
    loginToViewLink: "jelentkezz be",
    loginToViewSuffix: ".",
    manufacturer: "Gyártó",
    engine: "Motor",
    none: "nincs",
    notSpecified: "nincs megadva",
    mileage: "Futásteljesítmény",
    price: "Ár",
    uploader: "Feltöltő",
    unknown: "ismeretlen",
    delete: "Törlés",
    deleting: "Törlés...",

    noImage: "Nincs kép",
    year: "Évjárat",
    details: "Részletek",
    usedCars: "Használt autók",
    resultsCount: (shown, total) => `${shown} találat ${total} autóból`,
    loadingCars: "Autók betöltése…",
    filters: "Szűrők",
    search: "Keresés",
    homeSearchPlaceholder: "Gyártó, modell, szín…",
    allManufacturers: "Összes gyártó",
    model: "Modell",
    allModels: "Összes modell",
    maxPrice: "Legfeljebb (€)",
    minYear: "Évjárattól",
    any: "Mindegy",
    clearFilters: "Szűrők törlése",
    sortBy: "Rendezés",
    sortPriceAsc: "Ár: növekvő",
    sortPriceDesc: "Ár: csökkenő",
    sortDateDesc: "Legújabb forgalomba helyezés",
    sortPowerDesc: "Legerősebb",
    dataUnavailable: "Az adatok nem érhetők el.",
    serverCheckHint: "Ellenőrizd, hogy fut-e a Django szerver, és be van-e állítva a CORS.",
    noMatchingCars: "Nincs a szűrőknek megfelelő autó. Próbálj kevesebb feltételt megadni.",

    username: "Felhasználónév",
    password: "Jelszó",
    showPassword: "Jelszó megjelenítése",
    loggingIn: "Belépés...",
    usernameRequired: "Add meg a felhasználóneved.",
    passwordRequired: "Add meg a jelszavadat.",
    invalidCredentials: "Hibás felhasználónév vagy jelszó.",
    loginFailed: (status) => `A bejelentkezés sikertelen (${status}).`,
    serverConnectionError: "Nem sikerült kapcsolódni a szerverhez.",
    noAccountYet: "Még nincs fiókod?",
    registerHere: "Regisztrálj itt!",

    email: "E-mail cím",
    passwordAgain: "Jelszó újra",
    submitting: "Küldés...",
    usernameMinLength: "A felhasználónév legalább 3 karakter legyen.",
    invalidEmail: "Adj meg egy érvényes e-mail címet.",
    passwordMinLength: "A jelszó legalább 8 karakter legyen.",
    passwordsDontMatch: "A két jelszó nem egyezik.",
    registerFailed: "A regisztráció sikertelen. Próbáld újra.",
    registerSuccess: "Sikeres regisztráció! Átirányítás a bejelentkezéshez...",

    confirmClearFavorites: "Biztosan eltávolítod az összes kedvencet?",
    noFavorites: "Nincsenek kedvencek",
    favoriteVehicles: "Kedvenc járművek",
    clearAllFavorites: "Összes eltávolítása",

    loginToFavorite: "Kedvencekhez jelentkezz be",
    removeFromFavorites: "Eltávolítás a kedvencek közül",
    addToFavorites: "Hozzáadás a kedvencekhez",

    gearboxMap: { 1: "Manuális", 2: "Automata", 3: "Fél-automata" },
    driveMap: { 1: "Elsőkerék-hajtás", 2: "Hátsókerék-hajtás", 3: "Összkerék-hajtás" },

    deleteForbidden: "Nincs jogosultságod a törléshez.",
    sessionExpired: "A munkamenet lejárt, jelentkezz be újra.",
    deleteFailed: (status) => `Törlés sikertelen (${status}).`,
  },
  en: {
    // Header / App.jsx                                                                                                                                                                                     
    loggedInAs: "Logged in as:",
    defaultUser: "user",
    logout: "Log out",
    dayMode: "☀️ Light mode",
    nightMode: "🌙 Dark mode",
    langBtn: "🇭🇺 Magyar",

    // Buttons / Menu (NavBar)
    login: "Login",
    register: "Register",
    navHome: "Home",
    navAbout: "About",
    navFavorites: "Favorites",
    navUploadCar: "Upload Car",

    // Example page texts
    homeTitle: "Welcome to our website!",
    favoritesTitle: "Favorites",

    carDetails: "Car details",
    close: "Close",
    licensePlate: "License plate",
    loadError: "Failed to load",
    loading: "Loading…",
    vin: "VIN",
    colour: "Color",
    power: "Power",
    hpUnit: "HP",
    gearbox: "Gearbox",
    drive: "Drivetrain",
    registrationDate: "First registration",
    extras: "Equipment",
    noExtras: "No equipment listed for this vehicle.",

    aboutTitle: "About Us",
    aboutP1: "Welcome to our vehicle sales website! We are dedicated to providing you with the best selection of vehicles for sale. Our team is passionate about helping you find the perfect vehicle that meets your needs and budget.",
    aboutP2: "Whether you're looking for a new or used car, truck, or SUV, we have a wide range of options to choose from. Our inventory is constantly updated to ensure that you have access to the latest models and deals.",
    aboutP3: "Thank you for choosing our website for your vehicle shopping needs. We look forward to serving you!",
    contactUsAt: "Contact us at",

    searchPlaceholder: "Search for vehicles...",

    carNotFound: "Car not found.",
    carLoadError: "Failed to load the car.",
    confirmDeleteCar: "Are you sure you want to delete this car?",
    confirmDelete: "Are you sure you want to delete this car?",
    loginToViewPrefix: "Please ",
    loginToViewLink: "log in",
    loginToViewSuffix: " to view car details.",
    manufacturer: "Manufacturer",
    engine: "Engine",
    none: "none",
    notSpecified: "not specified",
    mileage: "Mileage",
    price: "Price",
    uploader: "Uploaded by",
    unknown: "unknown",
    delete: "Delete",
    deleting: "Deleting...",

    noImage: "No image",
    year: "Year",
    details: "Details",
    usedCars: "Used Cars",
    resultsCount: (shown, total) => `${shown} results out of ${total} cars`,
    loadingCars: "Loading cars…",
    filters: "Filters",
    search: "Search",
    homeSearchPlaceholder: "Make, model, color…",
    allManufacturers: "All manufacturers",
    model: "Model",
    allModels: "All models",
    maxPrice: "Max price (€)",
    minYear: "Min year",
    any: "Any",
    clearFilters: "Clear filters",
    sortBy: "Sort by",
    sortPriceAsc: "Price: low to high",
    sortPriceDesc: "Price: high to low",
    sortDateDesc: "Newest registration",
    sortPowerDesc: "Most powerful",
    dataUnavailable: "Data is unavailable.",
    serverCheckHint: "Check that the Django server is running and CORS is configured.",
    noMatchingCars: "No cars match your filters. Try using fewer criteria.",

    username: "Username",
    password: "Password",
    showPassword: "Show password",
    loggingIn: "Logging in...",
    usernameRequired: "Please enter your username.",
    passwordRequired: "Please enter your password.",
    invalidCredentials: "Invalid username or password.",
    loginFailed: (status) => `Login failed (${status}).`,
    serverConnectionError: "Could not connect to the server.",
    noAccountYet: "Don't have an account yet?",
    registerHere: "Register here!",

    email: "Email address",
    passwordAgain: "Confirm password",
    submitting: "Submitting...",
    usernameMinLength: "Username must be at least 3 characters.",
    invalidEmail: "Please enter a valid email address.",
    passwordMinLength: "Password must be at least 8 characters.",
    passwordsDontMatch: "Passwords do not match.",
    registerFailed: "Registration failed. Please try again.",
    registerSuccess: "Registration successful! Redirecting to login...",

    confirmClearFavorites: "Are you sure you want to remove all favorites?",
    noFavorites: "No favorites yet",
    favoriteVehicles: "Favorite Vehicles",
    clearAllFavorites: "Remove all",

    loginToFavorite: "Log in to save favorites",
    removeFromFavorites: "Remove from favorites",
    addToFavorites: "Add to favorites",

    gearboxMap: { 1: "Manual", 2: "Automatic", 3: "Semi-automatic" },
    driveMap: { 1: "Front-wheel drive", 2: "Rear-wheel drive", 3: "All-wheel drive" },

    deleteForbidden: "You do not have permission to delete this car.",
    sessionExpired: "Your session has expired, please log in again.",
    deleteFailed: (status) => `Delete failed (${status}).`,
  },
};

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  // Betöltéskor megnézi, volt-e már elmentett nyelv; alapértelmezett: 'hu'
  const [lang, setLang] = useState(() => {
    return localStorage.getItem("appLang") || "hu";
  });

  // Nyelvváltás + mentés a böngészőbe (F5 után is megmarad)
  const toggleLanguage = () => {
    setLang((prev) => {
      const next = prev === "hu" ? "en" : "hu";
      localStorage.setItem("appLang", next);
      return next;
    });
  };

  // Az aktuális nyelv szótára
  const t = translations[lang];

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Saját hook, pontosan úgy használható, mint a useAuth()
export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("A useLanguage csak a LanguageProvider-en belül használható!");
  }
  return context;
}