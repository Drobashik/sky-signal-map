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
  REGIONAL_CITY_FILTER,
  REGION_NAME_UK,
} from "./styleExpressions";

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
    id: "ukraine-region-labels",
    type: "symbol",
    source: REGIONS_SOURCE_ID,
    minzoom: 5.25,
    maxzoom: 9.2,
    layout: {
      "text-field": REGION_NAME_UK,
      "text-font": ["Noto Sans Regular"],
      "text-size": ["interpolate", ["linear"], ["zoom"], 5, 10.5, 8, 13.5],
      "text-letter-spacing": 0,
      "text-transform": "none",
      "text-padding": 10,
      "symbol-placement": "point",
      "text-allow-overlap": false,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": colors.regionLabel,
      "text-halo-color": colors.labelHalo,
      "text-halo-width": 2.1,
      "text-opacity": colors.regionLabelOpacity,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-city-dots",
    type: "circle",
    source: CITIES_SOURCE_ID,
    minzoom: 4.4,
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
      "text-halo-width": 2.55,
      "text-halo-blur": 0.06,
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
      "text-halo-width": 2.45,
      "text-halo-blur": 0.06,
    },
  } as AddLayerObject);
};
