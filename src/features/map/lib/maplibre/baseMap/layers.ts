import type { AddLayerObject, Map } from "maplibre-gl";
import type { MapThemeId } from "../../../model/mapTheme";
import { getMapThemePalette } from "../mapThemeConfig";
import {
  CITIES_SOURCE_ID,
  COUNTRY_SOURCE_ID,
  NEIGHBOR_DIM_SOURCE_ID,
  REGIONS_SOURCE_ID,
} from "./layerIds";
import { addLayer } from "./layerUtils";
import {
  CITY_RADIUS,
  CITY_TEXT_SIZE,
  getCityColor,
  getRegionFillColor,
  IMPORTANT_CITY_FILTER,
  LINE_WIDTH_MEDIUM,
  LINE_WIDTH_STRONG,
  ORIENTATION_TOWN_FILTER,
  ORIENTATION_TOWN_TEXT_SIZE,
  REGIONAL_CITY_FILTER,
  SECONDARY_ORIENTATION_TOWN_FILTER,
} from "./styleExpressions";
import { CITY_AND_TOWN_LABEL_MIN_ZOOM } from "./theme";

export const addUkraineLayers = (map: Map, theme: MapThemeId) => {
  const colors = getMapThemePalette(theme);

  addLayer(map, {
    id: "neighbor-dim-fill",
    type: "fill",
    source: NEIGHBOR_DIM_SOURCE_ID,
    maxzoom: 10.5,
    paint: {
      "fill-color": colors.neighborFill,
      "fill-opacity": colors.neighborOpacity,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-region-fill",
    type: "fill",
    source: REGIONS_SOURCE_ID,
    maxzoom: 9.5,
    paint: {
      "fill-color": getRegionFillColor(theme),
      "fill-opacity": [
        "interpolate",
        ["linear"],
        ["zoom"],
        4,
        colors.regionFillOpacityLow,
        7,
        colors.regionFillOpacityHigh,
      ],
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-region-boundary-glow",
    type: "line",
    source: REGIONS_SOURCE_ID,
    maxzoom: 11,
    paint: {
      "line-color": colors.regionBoundaryGlow,
      "line-width": LINE_WIDTH_STRONG,
      "line-blur": 1.5,
      "line-opacity": colors.regionBoundaryGlowOpacity,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-region-boundary",
    type: "line",
    source: REGIONS_SOURCE_ID,
    maxzoom: 11,
    paint: {
      "line-color": colors.regionBoundary,
      "line-width": LINE_WIDTH_MEDIUM,
      "line-opacity": colors.regionBoundaryOpacity,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-country-outline",
    type: "line",
    source: COUNTRY_SOURCE_ID,
    maxzoom: 12.5,
    paint: {
      "line-color": colors.countryOutline,
      "line-width": LINE_WIDTH_STRONG,
      "line-opacity": colors.countryOutlineOpacity,
      "line-blur": 0.25,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-city-dots",
    type: "circle",
    source: CITIES_SOURCE_ID,
    minzoom: 4.4,
    filter: ["!=", ["get", "class"], "town"],
    paint: {
      "circle-radius": CITY_RADIUS,
      "circle-color": getCityColor(theme),
      "circle-opacity": 0.86,
      "circle-stroke-color": colors.cityDotStroke,
      "circle-stroke-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        4,
        1.1,
        8,
        1.8,
      ],
      "circle-stroke-opacity": 0.86,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-important-city-labels",
    type: "symbol",
    source: CITIES_SOURCE_ID,
    minzoom: 4.55,
    filter: IMPORTANT_CITY_FILTER,
    layout: {
      "text-field": ["get", "nameUk"],
      "text-font": ["Noto Sans Regular"],
      "text-size": CITY_TEXT_SIZE,
      "text-anchor": "top",
      "text-offset": [0, 1],
      "text-letter-spacing": 0,
      "text-transform": "none",
      "text-padding": 8,
      "symbol-sort-key": ["get", "rank"],
      "text-allow-overlap": true,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": colors.importantCityLabel,
      "text-halo-color": colors.labelHalo,
      "text-halo-width": 3.25,
      "text-halo-blur": 0,
      "text-opacity": 1,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-regional-city-labels",
    type: "symbol",
    source: CITIES_SOURCE_ID,
    minzoom: 5.15,
    filter: REGIONAL_CITY_FILTER,
    layout: {
      "text-field": ["get", "nameUk"],
      "text-font": ["Noto Sans Regular"],
      "text-size": CITY_TEXT_SIZE,
      "text-anchor": "top",
      "text-offset": [0, 1],
      "text-letter-spacing": 0,
      "text-transform": "none",
      "text-padding": 8,
      "symbol-sort-key": ["get", "rank"],
      "text-allow-overlap": true,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": colors.regionalCityLabel,
      "text-halo-color": colors.labelHalo,
      "text-halo-width": 3.15,
      "text-halo-blur": 0,
      "text-opacity": 1,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-orientation-town-labels",
    type: "symbol",
    source: CITIES_SOURCE_ID,
    minzoom: CITY_AND_TOWN_LABEL_MIN_ZOOM,
    filter: ORIENTATION_TOWN_FILTER,
    layout: {
      "text-field": ["get", "nameUk"],
      "text-font": ["Noto Sans Regular"],
      "text-size": ORIENTATION_TOWN_TEXT_SIZE,
      "text-letter-spacing": 0.005,
      "text-transform": "none",
      "text-padding": 5,
      "symbol-sort-key": ["get", "rank"],
      "text-allow-overlap": true,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": colors.townLabel,
      "text-halo-color": colors.labelHalo,
      "text-halo-width": 2.9,
      "text-halo-blur": 0,
      "text-opacity": 1,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-secondary-town-labels",
    type: "symbol",
    source: CITIES_SOURCE_ID,
    minzoom: CITY_AND_TOWN_LABEL_MIN_ZOOM,
    filter: SECONDARY_ORIENTATION_TOWN_FILTER,
    layout: {
      "text-field": ["get", "nameUk"],
      "text-font": ["Noto Sans Regular"],
      "text-size": ORIENTATION_TOWN_TEXT_SIZE,
      "text-variable-anchor": ["top", "bottom", "left", "right"],
      "text-radial-offset": 0.55,
      "text-letter-spacing": 0.005,
      "text-transform": "none",
      "text-padding": 4,
      "symbol-sort-key": ["get", "rank"],
      "text-allow-overlap": false,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": colors.townLabel,
      "text-halo-color": colors.labelHalo,
      "text-halo-width": 2.75,
      "text-halo-blur": 0,
      "text-opacity": 1,
    },
  } as AddLayerObject);
};
