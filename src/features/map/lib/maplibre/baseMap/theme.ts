import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { Map } from "maplibre-gl";
import type { MapThemeId } from "../../../model/mapTheme";
import { getMapThemePalette } from "../mapThemeConfig";
import { hideDuplicateBaseCityLabels } from "./cityLabelVisibility";
import { setLayout, setPaint } from "./layerUtils";

const BASE_PLACE_LABEL_LAYERS = [
  "place_town",
  "place_city",
  "place_city_large",
  "place_state",
  "label_town",
  "label_city",
  "label_city_capital",
  "label_state",
];

const SMALL_PLACE_LABEL_LAYERS = [
  "place_other",
  "place_suburb",
  "label_other",
];

const VILLAGE_LABEL_LAYERS = [
  "place_village",
  "label_village",
];

const LOCAL_PLACE_TEXT_FIELD: ExpressionSpecification = [
  "coalesce",
  ["get", "name:uk"],
  ["get", "name:nonlatin"],
  ["get", "name"],
];

const SMALL_PLACE_TEXT_SIZE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  8,
  11.25,
  10,
  12,
  12,
  13,
  14,
  14,
];

const VILLAGE_TEXT_SIZE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  8.5,
  12,
  10,
  12.8,
  12,
  14,
  14,
  15,
];

const TOWN_TEXT_SIZE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  6,
  12.5,
  8,
  14,
  11,
  15.5,
  14,
  17,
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

export const applyBaseMapTheme = (map: Map, theme: MapThemeId) => {
  const colors = getMapThemePalette(theme);

  LOW_PRIORITY_DETAIL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });
  hideDuplicateBaseCityLabels(map);

  setPaint(map, "background", "background-color", colors.canvas);
  setPaint(map, "water", "fill-color", colors.water);
  setPaint(map, "water", "fill-opacity", colors.waterOpacity);
  setPaint(map, "waterway", "line-color", colors.waterway);
  setPaint(map, "waterway", "line-opacity", colors.waterwayOpacity);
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
  setPaint(map, "water_name", "text-color", colors.waterLabel);
  setPaint(map, "water_name", "text-halo-color", colors.labelHalo);
  setPaint(map, "water_name", "text-halo-width", 1.4);
  setPaint(map, "landuse_residential", "fill-color", colors.landResidential);
  setPaint(map, "landuse_park", "fill-color", colors.landPark);
  setPaint(map, "landcover_wood", "fill-color", colors.landWood);
  setPaint(map, "building", "fill-color", colors.building);
  setPaint(map, "building", "fill-opacity", colors.buildingOpacity);
  setPaint(map, "boundary_state", "line-color", colors.stateBoundary);
  setPaint(map, "boundary_state", "line-opacity", colors.stateBoundaryOpacity);
  setPaint(map, "boundary_country_z0-4", "line-color", colors.countryBoundary);
  setPaint(map, "boundary_country_z0-4", "line-opacity", colors.countryBoundaryOpacity);
  setPaint(map, "boundary_country_z5-", "line-color", colors.countryBoundary);
  setPaint(map, "boundary_country_z5-", "line-opacity", colors.countryBoundaryOpacity);
  setPaint(map, "highway_motorway_casing", "line-color", colors.roadCasing);
  setPaint(map, "highway_motorway_inner", "line-color", colors.motorway);
  setPaint(map, "highway_motorway_inner", "line-opacity", colors.motorwayOpacity);
  setPaint(map, "highway_major_casing", "line-color", colors.roadCasing);
  setPaint(map, "highway_major_inner", "line-color", colors.majorRoad);
  setPaint(map, "highway_major_inner", "line-opacity", colors.majorRoadOpacity);
  setPaint(map, "highway_major_subtle", "line-color", colors.majorRoadSubtle);
  setPaint(map, "highway_major_subtle", "line-opacity", colors.majorRoadSubtleOpacity);
  setPaint(map, "highway_minor", "line-color", colors.minorRoad);
  setPaint(map, "highway_minor", "line-opacity", colors.minorRoadOpacity);
  setPaint(map, "highway_name_other", "text-color", colors.roadLabel);
  setPaint(map, "highway_name_other", "text-halo-color", colors.labelHalo);
  setPaint(map, "highway_name_other", "text-halo-width", 1.2);
  setPaint(map, "highway_name_motorway", "text-color", colors.motorwayLabel);
  setPaint(map, "highway_name_motorway", "text-halo-color", colors.labelHalo);
  setPaint(map, "highway_name_motorway", "text-halo-width", 1.2);

  BASE_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "text-field", LOCAL_PLACE_TEXT_FIELD);
    setLayout(map, layerId, "text-font", ["Noto Sans Regular"]);
    setLayout(map, layerId, "text-letter-spacing", 0);
    setLayout(map, layerId, "text-transform", "none");
    setPaint(map, layerId, "text-color", colors.placeLabel);
    setPaint(map, layerId, "text-opacity", 1);
    setPaint(map, layerId, "text-halo-color", colors.labelHalo);
    setPaint(map, layerId, "text-halo-width", 2.25);
    setPaint(map, layerId, "text-halo-blur", 0.04);
  });

  SMALL_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "visible");
    setLayout(map, layerId, "text-field", LOCAL_PLACE_TEXT_FIELD);
    setLayout(map, layerId, "text-font", ["Noto Sans Regular"]);
    setLayout(map, layerId, "text-size", SMALL_PLACE_TEXT_SIZE);
    setLayout(map, layerId, "text-letter-spacing", 0.015);
    setLayout(map, layerId, "text-transform", "none");
    setPaint(map, layerId, "text-color", colors.smallPlaceLabel);
    setPaint(map, layerId, "text-opacity", 1);
    setPaint(map, layerId, "text-halo-color", colors.labelHalo);
    setPaint(map, layerId, "text-halo-width", 2.25);
    setPaint(map, layerId, "text-halo-blur", 0.06);
  });

  VILLAGE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "visible");
    setLayout(map, layerId, "text-field", LOCAL_PLACE_TEXT_FIELD);
    setLayout(map, layerId, "text-font", ["Noto Sans Regular"]);
    setLayout(map, layerId, "text-size", VILLAGE_TEXT_SIZE);
    setLayout(map, layerId, "text-letter-spacing", 0.01);
    setLayout(map, layerId, "text-transform", "none");
    setPaint(map, layerId, "text-color", colors.villageLabel);
    setPaint(map, layerId, "text-opacity", 1);
    setPaint(map, layerId, "text-halo-color", colors.labelHalo);
    setPaint(map, layerId, "text-halo-width", 2.5);
    setPaint(map, layerId, "text-halo-blur", 0.05);
  });

  setLayout(map, "place_town", "text-size", TOWN_TEXT_SIZE);
  setPaint(map, "place_town", "text-color", colors.townLabel);
  setPaint(map, "place_town", "text-opacity", 1);
  setPaint(map, "place_town", "text-halo-width", 2.45);
  setLayout(map, "label_town", "text-size", TOWN_TEXT_SIZE);
  setPaint(map, "label_town", "text-color", colors.townLabel);
  setPaint(map, "label_town", "text-opacity", 1);
  setPaint(map, "label_town", "text-halo-width", 2.45);
  setPaint(map, "place_city", "text-color", colors.cityLabel);
  setPaint(map, "place_city", "text-halo-width", 2.5);
  setPaint(map, "label_city", "text-color", colors.cityLabel);
  setPaint(map, "label_city", "text-halo-width", 2.5);
  setPaint(map, "place_city_large", "text-color", colors.largeCityLabel);
  setPaint(map, "place_city_large", "text-halo-width", 2.65);
  setPaint(map, "label_city_capital", "text-color", colors.largeCityLabel);
  setPaint(map, "label_city_capital", "text-halo-width", 2.65);
  setPaint(map, "place_state", "text-color", colors.stateLabel);
  setPaint(map, "place_state", "text-opacity", colors.stateLabelOpacity);
  setPaint(map, "label_state", "text-color", colors.stateLabel);
  setPaint(map, "label_state", "text-opacity", colors.stateLabelOpacity);
};
