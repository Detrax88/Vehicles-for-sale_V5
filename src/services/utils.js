// drive_method és gearbox IntegerField → tartalék (magyar) jelentés
export const HAJTAS = {
  1: "Elsőkerék-hajtás",
  2: "Hátsókerék-hajtás",
  3: "Összkerék-hajtás",
};

export const VALTO = {
  1: "Manuális",
  2: "Automata",
  3: "Fél-automata",
};

const getLocale = (lang) => (lang === "en" ? "en-US" : "hu-HU");

export const ft = (n, lang = "hu") => new Intl.NumberFormat(getLocale(lang)).format(n);
export const year = (d) => (d ? new Date(d).getFullYear() : null);
export const datum = (d, lang = "hu") =>
  d ? new Date(d).toLocaleDateString(getLocale(lang)) : "–";