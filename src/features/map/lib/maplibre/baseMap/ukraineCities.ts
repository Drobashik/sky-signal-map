import type { FeatureCollection, Point } from "geojson";

export type CityClass = "capital" | "major" | "regional";

export type CityProperties = {
  nameUk: string;
  class: CityClass;
  rank: number;
};

const city = (
  nameUk: string,
  coordinates: [number, number],
  cityClass: CityClass,
  rank: number,
) => ({
  type: "Feature" as const,
  properties: {
    nameUk,
    class: cityClass,
    rank,
  },
  geometry: {
    type: "Point" as const,
    coordinates,
  },
});

export const UKRAINE_CITIES: FeatureCollection<Point, CityProperties> = {
  type: "FeatureCollection",
  features: [
    city("Київ", [30.5234, 50.4501], "capital", 1),
    city("Харків", [36.2304, 49.9935], "major", 2),
    city("Одеса", [30.7233, 46.4825], "major", 3),
    city("Дніпро", [35.0462, 48.4647], "major", 4),
    city("Донецьк", [37.8053, 48.0159], "major", 5),
    city("Запоріжжя", [35.1396, 47.8388], "major", 6),
    city("Львів", [24.0297, 49.8397], "major", 7),
    city("Кривий Ріг", [33.3918, 47.9105], "major", 8),
    city("Миколаїв", [31.9946, 46.975], "major", 9),
    city("Маріуполь", [37.5494, 47.0971], "major", 10),
    city("Луганськ", [39.3078, 48.574], "major", 11),
    city("Сімферополь", [34.1024, 44.9521], "major", 12),
    city("Севастополь", [33.5224, 44.6167], "major", 13),
    city("Вінниця", [28.4682, 49.2331], "regional", 14),
    city("Херсон", [32.6169, 46.6354], "regional", 15),
    city("Полтава", [34.5514, 49.5883], "regional", 16),
    city("Чернігів", [31.2893, 51.4982], "regional", 17),
    city("Черкаси", [32.0598, 49.4444], "regional", 18),
    city("Суми", [34.7981, 50.9077], "regional", 19),
    city("Житомир", [28.6587, 50.2547], "regional", 20),
    city("Рівне", [26.2516, 50.6199], "regional", 21),
    city("Кропивницький", [32.2623, 48.5079], "regional", 22),
    city("Тернопіль", [25.5948, 49.5535], "regional", 23),
    city("Івано-Франківськ", [24.7111, 48.9226], "regional", 24),
    city("Луцьк", [25.3254, 50.7472], "regional", 25),
    city("Ужгород", [22.2879, 48.6208], "regional", 26),
    city("Чернівці", [25.9358, 48.2915], "regional", 27),
    city("Хмельницький", [26.9871, 49.4229], "regional", 28),
    city("Краматорськ", [37.6165, 48.7381], "regional", 29),
  ],
};
