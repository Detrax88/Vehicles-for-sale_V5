// Mind a 40 adatbázisbeli autó leképezése + egyedi fényszóró-koordináták (dark mode)
// nearX / nearY: jobb oldali (közelebbi) fényszóró (%)
// farX  / farY : bal oldali (távolabbi) fényszóró (%)
const CAR_VISUALS_BY_ID = {
  1:  { file: "car_01_toyota-corolla.webp",        body: "hatchback", hl: { nearX: "41.0%", nearY: "53.0%", farX: "9.0%", farY: "51.0%" } },
  2:  { file: "car_02_toyota-yaris.webp",          body: "hatchback", hl: { nearX: "42.5%", nearY: "51.5%", farX: "13.0%", farY: "49.5%" } },
  3:  { file: "car_03_volkswagen-passat.webp",     body: "sedan",     hl: { nearX: "39.5%", nearY: "55.5%", farX: "8.5%", farY: "53.0%" } },
  4:  { file: "car_04_volkswagen-tiguan.webp",     body: "suv",       hl: { nearX: "41.0%", nearY: "51.5%", farX: "10.0%", farY: "51.0%" } },
  5:  { file: "car_05_ford-kuga.webp",             body: "suv",       hl: { nearX: "42.0%", nearY: "49.0%", farX: "12.0%", farY: "48.5%" } },
  6:  { file: "car_06_ford-fiesta.webp",           body: "hatchback", hl: { nearX: "44.5%", nearY: "50.5%", farX: "9.5%", farY: "50.0%" } },
  7:  { file: "car_07_bmw-1-es-sorozat.webp",      body: "hatchback", hl: { nearX: "40.0%", nearY: "52.5%", farX: "8.5%", farY: "50.5%" } },
  8:  { file: "car_08_bmw-3-as-sorozat.webp",      body: "sedan",     hl: { nearX: "39.0%", nearY: "53.0%", farX: "6.5%", farY: "52.0%" } },
  9:  { file: "car_09_mercedes-benz-c-osztaly.webp", body: "sedan",     hl: { nearX: "43.0%", nearY: "55.0%", farX: "11.5%", farY: "54.5%" } },
  10: { file: "car_10_mercedes-benz-glc.webp",     body: "suv",       hl: { nearX: "42.5%", nearY: "51.5%", farX: "8.5%", farY: "49.5%" } },
  11: { file: "car_11_audi-q5.webp",               body: "suv",       hl: { nearX: "41.5%", nearY: "49.5%", farX: "12.0%", farY: "49.0%" } },
  12: { file: "car_12_audi-a3.webp",               body: "hatchback", hl: { nearX: "39.5%", nearY: "52.0%", farX: "7.5%", farY: "50.0%" } },
  13: { file: "car_13_honda-civic.webp",           body: "hatchback", hl: { nearX: "41.5%", nearY: "53.0%", farX: "9.0%", farY: "52.5%" } },
  14: { file: "car_14_honda-cr-v.webp",            body: "suv",       hl: { nearX: "37.0%", nearY: "50.0%", farX: "11.0%", farY: "49.0%" } },
  15: { file: "car_15_hyundai-tucson.webp",        body: "suv",       hl: { nearX: "40.0%", nearY: "62.5%", farX: "9.5%", farY: "61.5%" } },
  16: { file: "car_16_hyundai-kona.webp",          body: "suv",       hl: { nearX: "39.0%", nearY: "48.5%", farX: "13.5%", farY: "48.0%" } },
  17: { file: "car_17_kia-niro.webp",              body: "suv",       hl: { nearX: "40.5%", nearY: "54.0%", farX: "11.0%", farY: "52.0%" } },
  18: { file: "car_18_kia-ceed.webp",              body: "hatchback", hl: { nearX: "37.5%", nearY: "51.5%", farX: "11.5%", farY: "50.0%" } },
  19: { file: "car_19_skoda-fabia.webp",           body: "hatchback", hl: { nearX: "37.5%", nearY: "53.0%", farX: "8.5%", farY: "52.0%" } },
  20: { file: "car_20_skoda-octavia.webp",         body: "sedan",     hl: { nearX: "41.5%", nearY: "51.5%", farX: "11.5%", farY: "51.0%" } },
  21: { file: "car_21_opel-astra.webp",            body: "hatchback", hl: { nearX: "43.5%", nearY: "52.0%", farX: "12.0%", farY: "51.5%" } },
  22: { file: "car_22_opel-mokka.webp",            body: "suv",       hl: { nearX: "41.0%", nearY: "49.5%", farX: "11.5%", farY: "48.5%" } },
  23: { file: "car_23_renault-captur.webp",        body: "suv",       hl: { nearX: "39.0%", nearY: "50.0%", farX: "10.5%", farY: "48.0%" } },
  24: { file: "car_24_renault-clio.webp",          body: "hatchback", hl: { nearX: "40.0%", nearY: "53.0%", farX: "12.0%", farY: "50.0%" } },
  25: { file: "car_25_peugeot-208.webp",           body: "hatchback", hl: { nearX: "39.5%", nearY: "53.0%", farX: "11.0%", farY: "52.5%" } },
  26: { file: "car_26_peugeot-308.webp",           body: "hatchback", hl: { nearX: "42.0%", nearY: "54.0%", farX: "10.0%", farY: "50.5%" } },
  27: { file: "car_27_suzuki-vitara.webp",         body: "suv",       hl: { nearX: "37.5%", nearY: "50.5%", farX: "14.0%", farY: "50.5%" } },
  28: { file: "car_28_suzuki-s-cross.webp",        body: "suv",       hl: { nearX: "36.0%", nearY: "49.5%", farX: "9.5%", farY: "48.5%" } },
  29: { file: "car_29_mazda-cx-5.webp",            body: "suv",       hl: { nearX: "38.5%", nearY: "51.0%", farX: "12.5%", farY: "49.5%" } },
  30: { file: "car_30_mazda-mazda2.webp",          body: "hatchback", hl: { nearX: "42.0%", nearY: "53.0%", farX: "13.5%", farY: "50.0%" } },
  31: { file: "car_31_nissan-micra.webp",          body: "hatchback", hl: { nearX: "39.0%", nearY: "52.0%", farX: "13.0%", farY: "50.0%" } },
  32: { file: "car_32_nissan-qashqai.webp",        body: "suv",       hl: { nearX: "39.0%", nearY: "50.0%", farX: "8.0%", farY: "48.0%" } },
  33: { file: "car_33_volvo-xc60.webp",            body: "suv",       hl: { nearX: "43.0%", nearY: "52.5%", farX: "13.5%", farY: "52.5%" } },
  34: { file: "car_34_volvo-v60.webp",             body: "sedan",     hl: { nearX: "42.0%", nearY: "53.0%", farX: "9.0%", farY: "52.0%" } },
  35: { file: "car_35_fiat-tipo.webp",             body: "hatchback", hl: { nearX: "42.0%", nearY: "52.0%", farX: "12.5%", farY: "51.5%" } },
  36: { file: "car_36_fiat-500.webp",              body: "micro",     hl: { nearX: "39.0%", nearY: "51.0%", farX: "14.5%", farY: "49.0%" } },
  37: { file: "car_37_seat-ibiza.webp",            body: "hatchback", hl: { nearX: "41.0%", nearY: "51.0%", farX: "8.0%", farY: "50.0%" } },
  38: { file: "car_38_seat-leon.webp",             body: "hatchback", hl: { nearX: "43.0%", nearY: "51.0%", farX: "7.5%", farY: "50.5%" } },
  39: { file: "car_39_tesla-model-y.webp",         body: "suv",       hl: { nearX: "39.0%", nearY: "50.0%", farX: "12.0%", farY: "48.0%" } },
  40: { file: "car_40_tesla-model-s.webp",         body: "sedan",     hl: { nearX: "40.0%", nearY: "54.5%", farX: "9.0%", farY: "52.0%" } },
};

const DEFAULT_HL = { nearX: "43.5%", nearY: "51.5%", farX: "10.5%", farY: "49.5%" };

const normalizeText = (value = "") =>
  String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const buildHeadlightStyle = (hl) => {
  const merged = { ...DEFAULT_HL, ...(hl || {}) };
  return {
    "--hl-near-x": merged.nearX,
    "--hl-near-y": merged.nearY,
    "--hl-far-x": merged.farX,
    "--hl-far-y": merged.farY,
    "--hl-size": merged.size ?? 1,
    "--hl-intensity": merged.intensity ?? 1,
  };
};

export function getCarVisual(vehicle) {
  if (!vehicle) {
    return {
      src: "/images/cars/car_01_toyota-corolla.webp",
      bodyClass: "body-hatchback",
      hl: { ...DEFAULT_HL },
      headlightStyle: buildHeadlightStyle(DEFAULT_HL),
    };
  }

  const byId = CAR_VISUALS_BY_ID[Number(vehicle.id)];
  if (byId) {
    const hl = { ...DEFAULT_HL, ...(byId.hl || {}) };
    return {
      src: `/images/cars/${byId.file}`,
      bodyClass: `body-${byId.body}`,
      hl,
      headlightStyle: buildHeadlightStyle(hl),
    };
  }

  if (vehicle.images) {
    const rawName = String(vehicle.images).split("/").pop();
    if (rawName) {
      const webpName = rawName.replace(/\.(jpe?g|png|webp)$/i, ".webp");
      return {
        src: `/images/cars/${webpName}`,
        bodyClass: "body-hatchback",
        hl: { ...DEFAULT_HL },
        headlightStyle: buildHeadlightStyle(DEFAULT_HL),
      };
    }
  }

  const slug = `${normalizeText(vehicle.gyarto)}-${normalizeText(vehicle.model)}`;
  const matched = Object.values(CAR_VISUALS_BY_ID).find((item) =>
    item.file.includes(slug)
  );

  if (matched) {
    const hl = { ...DEFAULT_HL, ...(matched.hl || {}) };
    return {
      src: `/images/cars/${matched.file}`,
      bodyClass: `body-${matched.body}`,
      hl,
      headlightStyle: buildHeadlightStyle(hl),
    };
  }

  return {
    src: "/images/cars/car_01_toyota-corolla.webp",
    bodyClass: "body-hatchback",
    hl: { ...DEFAULT_HL },
    headlightStyle: buildHeadlightStyle(DEFAULT_HL),
  };
}