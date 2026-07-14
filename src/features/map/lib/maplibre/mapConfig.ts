import type { MapOptions } from "maplibre-gl";

const CENTER: [number, number] = [31.1656, 48.3794];
const MAPTILER_KEY = import.meta.env.VITE_MAPTILER_KEY;
const OPENFREEMAP_STYLE_URL = "https://tiles.openfreemap.org/styles/dark";
const DEVICE_PIXEL_RATIO =
  typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio, 1.5);

const MAP_STYLE_URL = MAPTILER_KEY
  ? `https://api.maptiler.com/maps/dataviz-dark/style.json?key=${MAPTILER_KEY}`
  : OPENFREEMAP_STYLE_URL;

const UKRAINE_WITH_NEIGHBORS_BOUNDS: [[number, number], [number, number]] = [
  [18.0, 43.0], // southwest: lng, lat
  [42.5, 53.5], // northeast: lng, lat
];

export const mapOptions: Omit<MapOptions, "container"> = {
  style: MAP_STYLE_URL,
  center: CENTER,
  zoom: 5.45,
  minZoom: 4.2,
  maxZoom: 14,
  pitch: 0,
  bearing: 0,
  maxBounds: UKRAINE_WITH_NEIGHBORS_BOUNDS,
  attributionControl: { compact: true },
  cancelPendingTileRequestsWhileZooming: false,
  collectResourceTiming: false,
  fadeDuration: 180,
  maxTileCacheSize: 320,
  maxTileCacheZoomLevels: 5,
  pixelRatio: DEVICE_PIXEL_RATIO,
  refreshExpiredTiles: true,
  renderWorldCopies: false,
};
