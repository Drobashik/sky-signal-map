import type { MapOptions } from "maplibre-gl";
import type { MapThemeId } from "../../model/mapTheme";
import { getMapStyleUrl } from "./mapThemeConfig";

const CENTER: [number, number] = [31.1656, 48.3794];
const MIN_ZOOM = 3.8;
const DEVICE_PIXEL_RATIO =
  typeof window === "undefined" ? 1 : Math.min(window.devicePixelRatio, 1.5);

const UKRAINE_WITH_NEIGHBORS_BOUNDS: [[number, number], [number, number]] = [
  [18.0, 43.0], // southwest: lng, lat
  [42.5, 53.5], // northeast: lng, lat
];

export const createMapOptions = (
  theme: MapThemeId,
): Omit<MapOptions, "container"> => ({
  style: getMapStyleUrl(theme),
  center: CENTER,
  zoom: 5.45,
  minZoom: MIN_ZOOM,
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
});
