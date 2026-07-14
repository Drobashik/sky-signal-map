import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { Map } from "maplibre-gl";
import { setLayout, setPaint } from "./layerUtils";

const BASE_PLACE_LABEL_LAYERS = [
  "place_town",
  "place_city",
  "place_city_large",
  "place_state",
];

const SMALL_PLACE_LABEL_LAYERS = [
  "place_other",
  "place_suburb",
  "place_village",
];

const LOCAL_PLACE_TEXT_FIELD: ExpressionSpecification = [
  "coalesce",
  ["get", "name:uk"],
  ["get", "name:nonlatin"],
  ["get", "name"],
];

const LOW_PRIORITY_DETAIL_LAYERS = [
  "building",
  "aeroway-taxiway",
  "aeroway-runway-casing",
  "aeroway-area",
  "aeroway-runway",
  "road_area_pier",
  "road_pier",
  "highway_path",
  "railway_transit",
  "railway_transit_dashline",
  "railway_minor",
  "railway_minor_dashline",
  "railway",
  "railway_dashline",
];

export const applyBaseMapTheme = (map: Map) => {
  LOW_PRIORITY_DETAIL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });
  SMALL_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });

  setPaint(map, "background", "background-color", "#06100b");
  setPaint(map, "water", "fill-color", "#09241f");
  setPaint(map, "water", "fill-opacity", 0.62);
  setPaint(map, "waterway", "line-color", "#2f8e73");
  setPaint(map, "waterway", "line-opacity", 0.42);
  setPaint(map, "waterway", "line-width", [
    "interpolate",
    ["linear"],
    ["zoom"],
    4,
    0.8,
    8,
    1.8,
    12,
    3.4,
  ]);
  setPaint(map, "water_name", "text-color", "#73a995");
  setPaint(map, "water_name", "text-halo-color", "#04100c");
  setPaint(map, "water_name", "text-halo-width", 1.4);
  setPaint(map, "landuse_residential", "fill-color", "#0c1711");
  setPaint(map, "landuse_park", "fill-color", "#122417");
  setPaint(map, "landcover_wood", "fill-color", "#102319");
  setPaint(map, "building", "fill-color", "#17261d");
  setPaint(map, "building", "fill-opacity", 0.22);
  setPaint(map, "boundary_state", "line-color", "#6d8b72");
  setPaint(map, "boundary_state", "line-opacity", 0.12);
  setPaint(map, "boundary_country_z0-4", "line-color", "#8fa98e");
  setPaint(map, "boundary_country_z0-4", "line-opacity", 0.2);
  setPaint(map, "boundary_country_z5-", "line-color", "#8fa98e");
  setPaint(map, "boundary_country_z5-", "line-opacity", 0.18);
  setPaint(map, "highway_motorway_casing", "line-color", "#030805");
  setPaint(map, "highway_motorway_inner", "line-color", "#9cad86");
  setPaint(map, "highway_motorway_inner", "line-opacity", 0.58);
  setPaint(map, "highway_major_casing", "line-color", "#030805");
  setPaint(map, "highway_major_inner", "line-color", "#718261");
  setPaint(map, "highway_major_inner", "line-opacity", 0.48);
  setPaint(map, "highway_major_subtle", "line-color", "#4d614b");
  setPaint(map, "highway_major_subtle", "line-opacity", 0.18);
  setPaint(map, "highway_minor", "line-color", "#354a3a");
  setPaint(map, "highway_minor", "line-opacity", 0.18);
  setPaint(map, "highway_name_other", "text-color", "#9dae96");
  setPaint(map, "highway_name_other", "text-halo-color", "#040b06");
  setPaint(map, "highway_name_other", "text-halo-width", 1.2);
  setPaint(map, "highway_name_motorway", "text-color", "#c3d2af");
  setPaint(map, "highway_name_motorway", "text-halo-color", "#040b06");
  setPaint(map, "highway_name_motorway", "text-halo-width", 1.2);

  BASE_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "text-field", LOCAL_PLACE_TEXT_FIELD);
    setPaint(map, layerId, "text-color", "#dcebd2");
    setPaint(map, layerId, "text-opacity", 0.98);
    setPaint(map, layerId, "text-halo-color", "#020704");
    setPaint(map, layerId, "text-halo-width", 2.15);
    setPaint(map, layerId, "text-halo-blur", 0.18);
  });

  setPaint(map, "place_town", "text-color", "#dcebd2");
  setPaint(map, "place_town", "text-halo-width", 2.55);
  setPaint(map, "place_city", "text-color", "#e8f4dc");
  setPaint(map, "place_city", "text-halo-width", 2.75);
  setPaint(map, "place_city_large", "text-color", "#f4ffd6");
  setPaint(map, "place_city_large", "text-halo-width", 3);
  setPaint(map, "place_state", "text-color", "#bdcdb8");
  setPaint(map, "place_state", "text-opacity", 0.9);
};
