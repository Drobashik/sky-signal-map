import type { FeatureCollection, Point } from "geojson";
import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { AddLayerObject } from "maplibre-gl";
import { GeoJSONSource, Map } from "maplibre-gl";
import { registerTargetIcons } from "./targetIcons";
import { TARGET_TYPES, type TargetTypeId } from "./targetTypes";

export type AirTarget = {
  id: string;
  type: TargetTypeId;
  coordinates: [number, number];
  direction: number;
  createdAt: number;
};

type AirTargetProperties = {
  id: string;
  type: TargetTypeId;
  direction: number;
  icon: string;
  label: string;
  selected: boolean;
};

const TARGETS_SOURCE_ID = "air-targets";
export const TARGET_HIT_LAYER_ID = "air-target-hit-area";

const TARGET_COLOR: ExpressionSpecification = [
  "match",
  ["get", "type"],
  "shahed",
  TARGET_TYPES.shahed.color,
  "jetShahed",
  TARGET_TYPES.jetShahed.color,
  "recon",
  TARGET_TYPES.recon.color,
  "missile",
  TARGET_TYPES.missile.color,
  "#ffffff",
];

const TARGET_ICON_SIZE: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  0.1,
  5.45,
  0.32,
  7,
  0.58,
  9,
  0.96,
  11,
  1.28,
  14,
  1.48,
];

const TARGET_RING_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  5,
  5.45,
  12,
  7,
  22,
  9,
  36,
  11,
  46,
  14,
  56,
];
const TARGET_HIT_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  14,
  5.45,
  20,
  7,
  30,
  9,
  42,
  11,
  54,
  14,
  64,
];

export const createTargetFeatureCollection = (
  targets: AirTarget[],
  selectedTargetId: string | null,
): FeatureCollection<Point, AirTargetProperties> => ({
  type: "FeatureCollection",
  features: targets.map((target) => ({
    type: "Feature",
    properties: {
      id: target.id,
      type: target.type,
      direction: target.direction,
      icon: TARGET_TYPES[target.type].mapIcon,
      label: TARGET_TYPES[target.type].label,
      selected: target.id === selectedTargetId,
    },
    geometry: {
      type: "Point",
      coordinates: target.coordinates,
    },
  })),
});

const addLayer = (map: Map, layer: AddLayerObject) => {
  if (!map.getLayer(layer.id)) {
    map.addLayer(layer);
  }
};

export const setupTargetLayers = (map: Map) => {
  registerTargetIcons(map);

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
    id: "air-target-rings",
    type: "circle",
    source: TARGETS_SOURCE_ID,
    filter: ["==", ["get", "selected"], true],
    paint: {
      "circle-radius": TARGET_RING_RADIUS,
      "circle-color": TARGET_COLOR,
      "circle-opacity": ["case", ["get", "selected"], 0.22, 0.1],
      "circle-stroke-color": TARGET_COLOR,
      "circle-stroke-width": ["case", ["get", "selected"], 2.4, 1.2],
      "circle-stroke-opacity": ["case", ["get", "selected"], 0.78, 0.44],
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
      "text-size": ["interpolate", ["linear"], ["zoom"], 5, 11, 9, 13],
      "text-anchor": "top",
      "text-offset": [0, 1.2],
      "text-allow-overlap": true,
      "text-ignore-placement": true,
    },
    paint: {
      "text-color": "#fffdf1",
      "text-halo-color": "#030503",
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
  targets: AirTarget[],
  selectedTargetId: string | null,
) => {
  const source = map.getSource(TARGETS_SOURCE_ID);

  if (source instanceof GeoJSONSource) {
    source.setData(createTargetFeatureCollection(targets, selectedTargetId));
  }
};
