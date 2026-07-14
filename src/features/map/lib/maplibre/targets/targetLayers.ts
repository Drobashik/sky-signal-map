import type { AddLayerObject } from "maplibre-gl";
import { GeoJSONSource, Map } from "maplibre-gl";
import type { MapThemeId } from "../../../model/mapTheme";
import { getMapThemePalette } from "../mapThemeConfig";
import { registerTargetIcons } from "./targetIcons";
import {
  getTargetAccentExpression,
  TARGET_HIT_RADIUS,
  TARGET_ICON_SIZE,
  TARGET_SELECTION_HALO_RADIUS,
  TARGET_SELECTION_RADIUS,
  TARGET_SHADOW_RADIUS,
} from "./targetStyleExpressions";
import { createTargetFeatureCollection } from "./targetGeoJson";
import type { AirTarget } from "../../../model/airTarget";

const TARGETS_SOURCE_ID = "air-targets";
export const TARGET_HIT_LAYER_ID = "air-target-hit-area";

const addLayer = (map: Map, layer: AddLayerObject) => {
  if (!map.getLayer(layer.id)) {
    map.addLayer(layer);
  }
};

export const setupTargetLayers = (map: Map, theme: MapThemeId) => {
  const colors = getMapThemePalette(theme);
  const targetAccent = getTargetAccentExpression(theme);

  registerTargetIcons(map, theme);

  if (!map.getSource(TARGETS_SOURCE_ID)) {
    map.addSource(TARGETS_SOURCE_ID, {
      type: "geojson",
      data: createTargetFeatureCollection([], null),
      buffer: 96,
      maxzoom: 12,
      tolerance: 0,
    });
  }

  addLayer(map, {
    id: "air-target-selection-halo",
    type: "circle",
    source: TARGETS_SOURCE_ID,
    filter: ["==", ["get", "selected"], true],
    paint: {
      "circle-radius": TARGET_SELECTION_HALO_RADIUS,
      "circle-color": targetAccent,
      "circle-opacity": 0.09,
      "circle-blur": 0.72,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "air-target-rings",
    type: "circle",
    source: TARGETS_SOURCE_ID,
    filter: ["==", ["get", "selected"], true],
    paint: {
      "circle-radius": TARGET_SELECTION_RADIUS,
      "circle-color": targetAccent,
      "circle-opacity": 0.035,
      "circle-stroke-color": targetAccent,
      "circle-stroke-width": 2,
      "circle-stroke-opacity": 0.9,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "air-target-contrast-shadows",
    type: "circle",
    source: TARGETS_SOURCE_ID,
    paint: {
      "circle-radius": TARGET_SHADOW_RADIUS,
      "circle-color": colors.targetShadow,
      "circle-opacity": [
        "case",
        ["get", "selected"],
        colors.selectedTargetShadowOpacity,
        colors.targetShadowOpacity,
      ],
      "circle-blur": 0.48,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "air-target-icons",
    type: "symbol",
    source: TARGETS_SOURCE_ID,
    layout: {
      "icon-image": ["get", "icon"],
      "icon-size": TARGET_ICON_SIZE,
      "icon-rotate": ["get", "direction"],
      "icon-rotation-alignment": "map",
      "icon-allow-overlap": true,
      "icon-ignore-placement": true,
      "symbol-sort-key": ["case", ["get", "selected"], 999, 1],
    },
    paint: {
      "icon-opacity": 1,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "air-target-labels",
    type: "symbol",
    source: TARGETS_SOURCE_ID,
    filter: ["==", ["get", "selected"], true],
    minzoom: 5.2,
    layout: {
      "text-field": [
        "concat",
        ["get", "label"],
        " ",
        ["to-string", ["get", "direction"]],
        "°",
      ],
      "text-font": ["Noto Sans Regular"],
      "text-size": [
        "interpolate",
        ["linear"],
        ["zoom"],
        5,
        11,
        9,
        13,
        11,
        13.5,
        14,
        14,
      ],
      "text-anchor": "top",
      "text-offset": [
        "interpolate",
        ["linear"],
        ["zoom"],
        5.2,
        ["literal", [0, 2.05]],
        7,
        ["literal", [0, 2.2]],
        9,
        ["literal", [0, 2.55]],
        11,
        ["literal", [0, 2.9]],
        14,
        ["literal", [0, 3.35]],
      ],
      "text-allow-overlap": true,
      "text-ignore-placement": true,
    },
    paint: {
      "text-color": colors.targetLabel,
      "text-halo-color": colors.targetLabelHalo,
      "text-halo-width": 2.2,
      "text-halo-blur": 0.45,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: TARGET_HIT_LAYER_ID,
    type: "circle",
    source: TARGETS_SOURCE_ID,
    paint: {
      "circle-radius": TARGET_HIT_RADIUS,
      "circle-color": "#ffffff",
      "circle-opacity": 0,
    },
  } as AddLayerObject);
};

export const updateTargetSource = (
  map: Map,
  targets: readonly AirTarget[],
  selectedTargetId: string | null,
) => {
  const source = map.getSource(TARGETS_SOURCE_ID);

  if (source instanceof GeoJSONSource) {
    source.setData(createTargetFeatureCollection(targets, selectedTargetId));
  }
};
