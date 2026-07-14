import type {
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
} from "geojson";
import type { Map } from "maplibre-gl";
import { UKRAINE_CITIES } from "./ukraineCities";
import {
  CITIES_SOURCE_ID,
  COUNTRY_SOURCE_ID,
  NEIGHBOR_DIM_SOURCE_ID,
  REGIONS_SOURCE_ID,
} from "./layerIds";
import { createNeighborDimMask } from "./neighborMask";

export const addUkraineSources = (map: Map) => {
  if (!map.getSource(REGIONS_SOURCE_ID)) {
    map.addSource(REGIONS_SOURCE_ID, {
      type: "geojson",
      data: "/data/ukraine-regions.geojson",
      attribution: "GeoBoundaries / OpenStreetMap",
      buffer: 128,
      maxzoom: 8,
      tolerance: 0.55,
    });
  }

  if (!map.getSource(COUNTRY_SOURCE_ID)) {
    map.addSource(COUNTRY_SOURCE_ID, {
      type: "geojson",
      data: "/data/ukraine-boundary.geojson",
      attribution: "GeoBoundaries / OpenStreetMap",
      buffer: 128,
      maxzoom: 8,
      tolerance: 0.45,
    });
  }

  if (!map.getSource(CITIES_SOURCE_ID)) {
    map.addSource(CITIES_SOURCE_ID, {
      type: "geojson",
      data: UKRAINE_CITIES,
      buffer: 64,
      maxzoom: 10,
      tolerance: 0,
    });
  }
};

export const addNeighborMaskSource = (
  map: Map,
  countryBoundary: FeatureCollection<Geometry, GeoJsonProperties>,
) => {
  if (!map.getSource(NEIGHBOR_DIM_SOURCE_ID)) {
    map.addSource(NEIGHBOR_DIM_SOURCE_ID, {
      type: "geojson",
      data: createNeighborDimMask(countryBoundary),
      buffer: 512,
      maxzoom: 8,
      tolerance: 0.35,
    });
  }
};
