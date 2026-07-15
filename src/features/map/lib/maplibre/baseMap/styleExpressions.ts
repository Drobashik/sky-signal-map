import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { MapThemeId } from "../../../model/mapTheme";
import { UKRAINE_REGION_NAMES_UK } from "../../../model/ukraineRegion";

export const REGION_NAME_UK: ExpressionSpecification = [
  "match",
  ["get", "shapeName"],
  ...Object.entries(UKRAINE_REGION_NAMES_UK).flatMap(
    ([shapeName, nameUk]) => [shapeName, nameUk.replace(" область", "")],
  ),
  ["get", "shapeName"],
] as unknown as ExpressionSpecification;

const DARK_REGION_FILL_COLOR: ExpressionSpecification = [
  "match",
  ["get", "shapeName"],
  "Autonomous Republic of Crimea",
  "#1c332b",
  "Cherkasy Oblast",
  "#203828",
  "Chernihiv Oblast",
  "#18322b",
  "Chernivtsi Oblast",
  "#263824",
  "Dnipropetrovsk Oblast",
  "#243a27",
  "Donetsk Oblast",
  "#233429",
  "Ivano-Frankivsk Oblast",
  "#1b3828",
  "Kharkiv Oblast",
  "#19322e",
  "Kherson Oblast",
  "#293a24",
  "Khmelnytskyi Oblast",
  "#203728",
  "Kirovohrad Oblast",
  "#263827",
  "Kyiv",
  "#405241",
  "Kyiv Oblast",
  "#1c352f",
  "Luhansk Oblast",
  "#20332a",
  "Lviv Oblast",
  "#17372c",
  "Mykolaiv Oblast",
  "#2a3924",
  "Odessa Oblast",
  "#173330",
  "Poltava Oblast",
  "#233928",
  "Rivne Oblast",
  "#1a372d",
  "Sevastopol",
  "#31402a",
  "Sumy Oblast",
  "#1a332e",
  "Ternopil Oblast",
  "#253929",
  "Vinnytsia Oblast",
  "#273928",
  "Volyn Oblast",
  "#19372f",
  "Zakarpattia Oblast",
  "#173728",
  "Zaporizhia Oblast",
  "#2b3924",
  "Zhytomyr Oblast",
  "#1f372a",
  "#1e3329",
];

const LIGHT_REGION_FILL_COLOR: ExpressionSpecification = [
  "match",
  ["get", "shapeName"],
  "Autonomous Republic of Crimea",
  "#dce8db",
  "Cherkasy Oblast",
  "#e1ecd8",
  "Chernihiv Oblast",
  "#d8e8df",
  "Chernivtsi Oblast",
  "#e7ead6",
  "Dnipropetrovsk Oblast",
  "#e4ecd7",
  "Donetsk Oblast",
  "#dfe7dc",
  "Ivano-Frankivsk Oblast",
  "#d9eadb",
  "Kharkiv Oblast",
  "#d9e8e3",
  "Kherson Oblast",
  "#e8ecd5",
  "Khmelnytskyi Oblast",
  "#e0ead9",
  "Kirovohrad Oblast",
  "#e5ead8",
  "Kyiv",
  "#c9ddca",
  "Kyiv Oblast",
  "#d8e8e1",
  "Luhansk Oblast",
  "#dde7dc",
  "Lviv Oblast",
  "#d4e7dc",
  "Mykolaiv Oblast",
  "#e8ead5",
  "Odessa Oblast",
  "#d7e6e1",
  "Poltava Oblast",
  "#e0ead9",
  "Rivne Oblast",
  "#d6e8de",
  "Sevastopol",
  "#dfe5cd",
  "Sumy Oblast",
  "#d8e7df",
  "Ternopil Oblast",
  "#e2ead9",
  "Vinnytsia Oblast",
  "#e4ead9",
  "Volyn Oblast",
  "#d5e7df",
  "Zakarpattia Oblast",
  "#d3e5d9",
  "Zaporizhia Oblast",
  "#e8ead4",
  "Zhytomyr Oblast",
  "#dce9dc",
  "#dce8dc",
];

const DARK_CITY_COLOR: ExpressionSpecification = [
  "match",
  ["get", "class"],
  "capital",
  "#f3ffd8",
  "major",
  "#aee8bf",
  "regional",
  "#d5e7c9",
  "#d5e7c9",
];

const LIGHT_CITY_COLOR: ExpressionSpecification = [
  "match",
  ["get", "class"],
  "capital",
  "#2f6d48",
  "major",
  "#548d67",
  "regional",
  "#76967e",
  "#76967e",
];

export const getRegionFillColor = (theme: MapThemeId) =>
  theme === "light" ? LIGHT_REGION_FILL_COLOR : DARK_REGION_FILL_COLOR;

export const getCityColor = (theme: MapThemeId) =>
  theme === "light" ? LIGHT_CITY_COLOR : DARK_CITY_COLOR;

export const CITY_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  ["match", ["get", "class"], "capital", 4, "major", 3, 3],
  8,
  ["match", ["get", "class"], "capital", 4, "major", 3, 3],
];

export const CITY_TEXT_SIZE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  ["match", ["get", "class"], "capital", 14, "major", 12, 12],
  8,
  ["match", ["get", "class"], "capital", 14, "major", 12, 12],
];

export const ORIENTATION_TOWN_TEXT_SIZE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4.8,
  7.75,
  6.5,
  10,
  9,
  14,
];

export const LINE_WIDTH_MEDIUM: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  0.9,
  7,
  1.8,
  10,
  3,
];

export const LINE_WIDTH_STRONG: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  1.4,
  7,
  2.6,
  10,
  4.5,
];

export const IMPORTANT_CITY_FILTER: ExpressionSpecification = [
  "in",
  ["get", "class"],
  ["literal", ["capital", "major"]],
];

export const REGIONAL_CITY_FILTER: ExpressionSpecification = [
  "==",
  ["get", "class"],
  "regional",
];

export const ORIENTATION_TOWN_FILTER: ExpressionSpecification = [
  "all",
  ["==", ["get", "class"], "town"],
  ["<=", ["get", "rank"], 58],
];

export const SECONDARY_ORIENTATION_TOWN_FILTER: ExpressionSpecification = [
  "all",
  ["==", ["get", "class"], "town"],
  [">", ["get", "rank"], 58],
];
