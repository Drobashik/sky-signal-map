export const UKRAINE_REGION_NAMES_UK = {
  "Autonomous Republic of Crimea": "АР Крим",
  "Cherkasy Oblast": "Черкаська область",
  "Chernihiv Oblast": "Чернігівська область",
  "Chernivtsi Oblast": "Чернівецька область",
  "Dnipropetrovsk Oblast": "Дніпропетровська область",
  "Donetsk Oblast": "Донецька область",
  "Ivano-Frankivsk Oblast": "Івано-Франківська область",
  "Kharkiv Oblast": "Харківська область",
  "Kherson Oblast": "Херсонська область",
  "Khmelnytskyi Oblast": "Хмельницька область",
  "Kirovohrad Oblast": "Кіровоградська область",
  Kyiv: "Київ",
  "Kyiv Oblast": "Київська область",
  "Luhansk Oblast": "Луганська область",
  "Lviv Oblast": "Львівська область",
  "Mykolaiv Oblast": "Миколаївська область",
  "Odessa Oblast": "Одеська область",
  "Poltava Oblast": "Полтавська область",
  "Rivne Oblast": "Рівненська область",
  Sevastopol: "Севастополь",
  "Sumy Oblast": "Сумська область",
  "Ternopil Oblast": "Тернопільська область",
  "Vinnytsia Oblast": "Вінницька область",
  "Volyn Oblast": "Волинська область",
  "Zakarpattia Oblast": "Закарпатська область",
  "Zaporizhia Oblast": "Запорізька область",
  "Zhytomyr Oblast": "Житомирська область",
} as const;

export const getUkraineRegionNameUk = (shapeName: string) =>
  UKRAINE_REGION_NAMES_UK[
    shapeName as keyof typeof UKRAINE_REGION_NAMES_UK
  ] ?? shapeName;
