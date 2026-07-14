import type {
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
} from "geojson";
import type { Map } from "maplibre-gl";
import type { MapThemeId } from "../../../model/mapTheme";
import { applyBaseMapTheme } from "./theme";
import { addUkraineLayers } from "./layers";
import {
  addNeighborMaskSource,
  addUkraineSources,
} from "./sources";

const loadCountryBoundary = async (signal?: AbortSignal) => {
  const response = await fetch("/data/ukraine-boundary.geojson", { signal });
  if (!response.ok) {
    throw new Error("Failed to load Ukraine boundary GeoJSON.");
  }

  return (await response.json()) as FeatureCollection<
    Geometry,
    GeoJsonProperties
  >;
};

export const setupUkraineMapLayers = async (
  map: Map,
  theme: MapThemeId,
  signal?: AbortSignal,
) => {
  applyBaseMapTheme(map, theme);
  addUkraineSources(map);

  const countryBoundary = await loadCountryBoundary(signal);
  addNeighborMaskSource(map, countryBoundary);
  addUkraineLayers(map, theme);
};
