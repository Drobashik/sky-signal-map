import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { Map } from "maplibre-gl";
import type { MapThemeId } from "../../../model/mapTheme";
import { getMapThemePalette } from "../mapThemeConfig";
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

export const applyBaseMapTheme = (map: Map, theme: MapThemeId) => {
  const colors = getMapThemePalette(theme);

  LOW_PRIORITY_DETAIL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });
  SMALL_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });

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
    setPaint(map, layerId, "text-color", colors.placeLabel);
    setPaint(map, layerId, "text-opacity", 0.98);
    setPaint(map, layerId, "text-halo-color", colors.labelHalo);
    setPaint(map, layerId, "text-halo-width", 2.15);
    setPaint(map, layerId, "text-halo-blur", 0.18);
  });

  setPaint(map, "place_town", "text-color", colors.townLabel);
  setPaint(map, "place_town", "text-halo-width", 2.55);
  setPaint(map, "place_city", "text-color", colors.cityLabel);
  setPaint(map, "place_city", "text-halo-width", 2.75);
  setPaint(map, "place_city_large", "text-color", colors.largeCityLabel);
  setPaint(map, "place_city_large", "text-halo-width", 3);
  setPaint(map, "place_state", "text-color", colors.stateLabel);
  setPaint(map, "place_state", "text-opacity", colors.stateLabelOpacity);
};
