import type {
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";

const WORLD_RING: Position[] = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
  [-180, -85],
];

const isPolygon = (geometry: Geometry): geometry is Polygon =>
  geometry.type === "Polygon";

const isMultiPolygon = (geometry: Geometry): geometry is MultiPolygon =>
  geometry.type === "MultiPolygon";

const getCountryExteriorRings = (
  featureCollection: FeatureCollection<Geometry, GeoJsonProperties>,
) =>
  featureCollection.features.flatMap((feature) => {
    if (isPolygon(feature.geometry)) {
      return [feature.geometry.coordinates[0]];
    }

    if (isMultiPolygon(feature.geometry)) {
      return feature.geometry.coordinates.map((polygon) => polygon[0]);
    }

    return [];
  });

export const createNeighborDimMask = (
  countryBoundary: FeatureCollection<Geometry, GeoJsonProperties>,
): FeatureCollection<Polygon, GeoJsonProperties> => ({
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {},
      geometry: {
        type: "Polygon",
        coordinates: [WORLD_RING, ...getCountryExteriorRings(countryBoundary)],
      },
    },
  ],
});
