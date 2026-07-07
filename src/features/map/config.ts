import type { MapOptions } from "maplibre-gl";

const CENTER: [number, number] = [31.1656, 48.3794];

const UKRAINE_WITH_NEIGHBORS_BOUNDS: [[number, number], [number, number]] = [
  [18.0, 43.0], // southwest: lng, lat
  [42.5, 53.5], // northeast: lng, lat
];

export const mapOptions: Omit<MapOptions, "container"> = {
  style: "https://demotiles.maplibre.org/style.json",
  center: CENTER,
  zoom: 5.5,
  minZoom: 4,
  maxZoom: 14,
  pitch: 0,
  bearing: 0,
  maxBounds: UKRAINE_WITH_NEIGHBORS_BOUNDS
};

export const MAP_STYLE_URL = `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${
  import.meta.env.VITE_MAPTILER_KEY
}`;
