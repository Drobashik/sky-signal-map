import type {
  AddLayerObject,
} from "maplibre-gl";
import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import type {
  FeatureCollection,
  GeoJsonProperties,
  Geometry,
  MultiPolygon,
  Polygon,
  Position,
} from "geojson";
import { Map } from "maplibre-gl";
import { UKRAINE_CITIES } from "./data/ukraineCities";

const REGIONS_SOURCE_ID = "ukraine-regions";
const COUNTRY_SOURCE_ID = "ukraine-country";
const NEIGHBOR_DIM_SOURCE_ID = "neighbor-dim-mask";
const CITIES_SOURCE_ID = "ukraine-cities";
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

const WORLD_RING: Position[] = [
  [-180, -85],
  [180, -85],
  [180, 85],
  [-180, 85],
  [-180, -85],
];

const REGION_NAME_UK: ExpressionSpecification = [
  "match",
  ["get", "shapeName"],
  "Autonomous Republic of Crimea",
  "АР Крим",
  "Cherkasy Oblast",
  "Черкаська",
  "Chernihiv Oblast",
  "Чернігівська",
  "Chernivtsi Oblast",
  "Чернівецька",
  "Dnipropetrovsk Oblast",
  "Дніпропетровська",
  "Donetsk Oblast",
  "Донецька",
  "Ivano-Frankivsk Oblast",
  "Івано-Франківська",
  "Kharkiv Oblast",
  "Харківська",
  "Kherson Oblast",
  "Херсонська",
  "Khmelnytskyi Oblast",
  "Хмельницька",
  "Kirovohrad Oblast",
  "Кіровоградська",
  "Kyiv",
  "Київ",
  "Kyiv Oblast",
  "Київська",
  "Luhansk Oblast",
  "Луганська",
  "Lviv Oblast",
  "Львівська",
  "Mykolaiv Oblast",
  "Миколаївська",
  "Odessa Oblast",
  "Одеська",
  "Poltava Oblast",
  "Полтавська",
  "Rivne Oblast",
  "Рівненська",
  "Sevastopol",
  "Севастополь",
  "Sumy Oblast",
  "Сумська",
  "Ternopil Oblast",
  "Тернопільська",
  "Vinnytsia Oblast",
  "Вінницька",
  "Volyn Oblast",
  "Волинська",
  "Zakarpattia Oblast",
  "Закарпатська",
  "Zaporizhia Oblast",
  "Запорізька",
  "Zhytomyr Oblast",
  "Житомирська",
  ["get", "shapeName"],
];

const REGION_FILL_COLOR: ExpressionSpecification = [
  "match",
  ["get", "shapeName"],
  "Autonomous Republic of Crimea",
  "#304d55",
  "Cherkasy Oblast",
  "#3f4f38",
  "Chernihiv Oblast",
  "#3b4b48",
  "Chernivtsi Oblast",
  "#4d4636",
  "Dnipropetrovsk Oblast",
  "#4a4f3d",
  "Donetsk Oblast",
  "#4c403e",
  "Ivano-Frankivsk Oblast",
  "#394f41",
  "Kharkiv Oblast",
  "#3d4956",
  "Kherson Oblast",
  "#514a36",
  "Khmelnytskyi Oblast",
  "#414d3d",
  "Kirovohrad Oblast",
  "#4a4638",
  "Kyiv",
  "#6b6653",
  "Kyiv Oblast",
  "#3d4d51",
  "Luhansk Oblast",
  "#49403f",
  "Lviv Oblast",
  "#384f47",
  "Mykolaiv Oblast",
  "#504638",
  "Odessa Oblast",
  "#354d57",
  "Poltava Oblast",
  "#434e39",
  "Rivne Oblast",
  "#3a4f48",
  "Sevastopol",
  "#5a4e39",
  "Sumy Oblast",
  "#3d4a53",
  "Ternopil Oblast",
  "#464f3b",
  "Vinnytsia Oblast",
  "#4b4939",
  "Volyn Oblast",
  "#394f4a",
  "Zakarpattia Oblast",
  "#394f3f",
  "Zaporizhia Oblast",
  "#514638",
  "Zhytomyr Oblast",
  "#3c4e46",
  "#454a46",
];

const CITY_COLOR: ExpressionSpecification = [
  "match",
  ["get", "class"],
  "capital",
  "#fff7c7",
  "major",
  "#b8fff1",
  "regional",
  "#f3f7eb",
  "#f3f7eb",
];

const CITY_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  ["match", ["get", "class"], "capital", 5.6, "major", 3.9, 3.3],
  8,
  ["match", ["get", "class"], "capital", 9.4, "major", 6.5, 5.6],
];

const CITY_TEXT_SIZE: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  ["match", ["get", "class"], "capital", 15, "major", 12.5, 11.3],
  8,
  ["match", ["get", "class"], "capital", 21, "major", 17, 15],
];

const LINE_WIDTH_MEDIUM: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  0.9,
  7,
  1.8,
  10,
  3,
];

const LINE_WIDTH_STRONG: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["zoom"],
  4,
  1.4,
  7,
  2.6,
  10,
  4.5,
];

const IMPORTANT_CITY_FILTER: ExpressionSpecification = [
  "in",
  ["get", "class"],
  ["literal", ["capital", "major"]],
];

const REGIONAL_CITY_FILTER: ExpressionSpecification = [
  "==",
  ["get", "class"],
  "regional",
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

const createNeighborDimMask = (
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

const addLayer = (map: Map, layer: AddLayerObject) => {
  if (!map.getLayer(layer.id)) {
    map.addLayer(layer);
  }
};

const setPaint = (map: Map, layerId: string, property: string, value: unknown) => {
  if (map.getLayer(layerId)) {
    map.setPaintProperty(layerId, property, value);
  }
};

const setLayout = (
  map: Map,
  layerId: string,
  property: string,
  value: unknown,
) => {
  if (map.getLayer(layerId)) {
    map.setLayoutProperty(layerId, property, value);
  }
};

const tuneBaseMap = (map: Map) => {
  LOW_PRIORITY_DETAIL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });
  SMALL_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "visibility", "none");
  });

  setPaint(map, "background", "background-color", "#111310");
  setPaint(map, "water", "fill-color", "#16485f");
  setPaint(map, "water", "fill-opacity", 0.5);
  setPaint(map, "waterway", "line-color", "#2b7193");
  setPaint(map, "waterway", "line-opacity", 0.52);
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
  setPaint(map, "water_name", "text-color", "#7fb0c8");
  setPaint(map, "water_name", "text-halo-color", "#071018");
  setPaint(map, "water_name", "text-halo-width", 1.4);
  setPaint(map, "landuse_residential", "fill-color", "#1d211d");
  setPaint(map, "landuse_park", "fill-color", "#253426");
  setPaint(map, "landcover_wood", "fill-color", "#203022");
  setPaint(map, "building", "fill-color", "#2b2f2a");
  setPaint(map, "building", "fill-opacity", 0.34);
  setPaint(map, "boundary_state", "line-color", "#96a596");
  setPaint(map, "boundary_state", "line-opacity", 0.16);
  setPaint(map, "boundary_country_z0-4", "line-color", "#b8c5b7");
  setPaint(map, "boundary_country_z0-4", "line-opacity", 0.28);
  setPaint(map, "boundary_country_z5-", "line-color", "#b8c5b7");
  setPaint(map, "boundary_country_z5-", "line-opacity", 0.26);
  setPaint(map, "highway_motorway_casing", "line-color", "#070906");
  setPaint(map, "highway_motorway_inner", "line-color", "#b9c2b4");
  setPaint(map, "highway_motorway_inner", "line-opacity", 0.82);
  setPaint(map, "highway_major_casing", "line-color", "#070906");
  setPaint(map, "highway_major_inner", "line-color", "#8d988e");
  setPaint(map, "highway_major_inner", "line-opacity", 0.68);
  setPaint(map, "highway_major_subtle", "line-color", "#6f7b72");
  setPaint(map, "highway_major_subtle", "line-opacity", 0.2);
  setPaint(map, "highway_minor", "line-color", "#5d665f");
  setPaint(map, "highway_minor", "line-opacity", 0.24);
  setPaint(map, "highway_name_other", "text-color", "#b8c5b7");
  setPaint(map, "highway_name_other", "text-halo-color", "#080b08");
  setPaint(map, "highway_name_other", "text-halo-width", 1.2);
  setPaint(map, "highway_name_motorway", "text-color", "#d1d8c9");
  setPaint(map, "highway_name_motorway", "text-halo-color", "#080b08");
  setPaint(map, "highway_name_motorway", "text-halo-width", 1.2);

  BASE_PLACE_LABEL_LAYERS.forEach((layerId) => {
    setLayout(map, layerId, "text-field", LOCAL_PLACE_TEXT_FIELD);
    setPaint(map, layerId, "text-color", "#fbfff4");
    setPaint(map, layerId, "text-opacity", 0.98);
    setPaint(map, layerId, "text-halo-color", "#030503");
    setPaint(map, layerId, "text-halo-width", 2.15);
    setPaint(map, layerId, "text-halo-blur", 0.18);
  });

  setPaint(map, "place_town", "text-color", "#fffdf1");
  setPaint(map, "place_town", "text-halo-width", 2.55);
  setPaint(map, "place_city", "text-color", "#fffdf1");
  setPaint(map, "place_city", "text-halo-width", 2.75);
  setPaint(map, "place_city_large", "text-color", "#fff7c7");
  setPaint(map, "place_city_large", "text-halo-width", 3);
  setPaint(map, "place_state", "text-color", "#e4ecdd");
  setPaint(map, "place_state", "text-opacity", 0.9);
};

const addStaticSources = (map: Map) => {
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

const addNeighborMaskSource = (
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

const addUkraineLayers = (map: Map) => {
  addLayer(map, {
    id: "neighbor-dim-fill",
    type: "fill",
    source: NEIGHBOR_DIM_SOURCE_ID,
    maxzoom: 10.5,
    paint: {
      "fill-color": "#020509",
      "fill-opacity": 0.72,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-region-fill",
    type: "fill",
    source: REGIONS_SOURCE_ID,
    maxzoom: 9.5,
    paint: {
      "fill-color": REGION_FILL_COLOR,
      "fill-opacity": [
        "interpolate",
        ["linear"],
        ["zoom"],
        4,
        0.2,
        7,
        0.3,
      ],
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-region-boundary-glow",
    type: "line",
    source: REGIONS_SOURCE_ID,
    maxzoom: 11,
    paint: {
      "line-color": "#6f8f88",
      "line-width": LINE_WIDTH_STRONG,
      "line-blur": 1.5,
      "line-opacity": 0.12,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-region-boundary",
    type: "line",
    source: REGIONS_SOURCE_ID,
    maxzoom: 11,
    paint: {
      "line-color": "#879186",
      "line-width": LINE_WIDTH_MEDIUM,
      "line-opacity": 0.32,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-country-outline",
    type: "line",
    source: COUNTRY_SOURCE_ID,
    maxzoom: 12.5,
    paint: {
      "line-color": "#e8fff5",
      "line-width": LINE_WIDTH_STRONG,
      "line-opacity": 0.84,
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
      "text-color": "#e5ecdf",
      "text-halo-color": "#060806",
      "text-halo-width": 2.1,
      "text-opacity": 0.78,
    },
  } as AddLayerObject);

  addLayer(map, {
    id: "ukraine-city-dots",
    type: "circle",
    source: CITIES_SOURCE_ID,
    minzoom: 4.4,
    paint: {
      "circle-radius": CITY_RADIUS,
      "circle-color": CITY_COLOR,
      "circle-opacity": 0.94,
      "circle-stroke-color": "#050805",
      "circle-stroke-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        4,
        1.1,
        8,
        1.8,
      ],
      "circle-stroke-opacity": 0.9,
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
      "text-padding": 8,
      "symbol-sort-key": ["get", "rank"],
      "text-allow-overlap": true,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": "#fffdf1",
      "text-halo-color": "#030503",
      "text-halo-width": 3.2,
      "text-halo-blur": 0.65,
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
      "text-padding": 8,
      "symbol-sort-key": ["get", "rank"],
      "text-allow-overlap": true,
      "text-ignore-placement": false,
    },
    paint: {
      "text-color": "#fffdf1",
      "text-halo-color": "#030503",
      "text-halo-width": 3.25,
      "text-halo-blur": 0.7,
    },
  } as AddLayerObject);
};

export const setupUkraineMapLayers = async (map: Map) => {
  tuneBaseMap(map);
  addStaticSources(map);

  const response = await fetch("/data/ukraine-boundary.geojson");
  if (!response.ok) {
    throw new Error("Failed to load Ukraine boundary GeoJSON.");
  }

  const countryBoundary = (await response.json()) as FeatureCollection<
    Geometry,
    GeoJsonProperties
  >;

  addNeighborMaskSource(map, countryBoundary);
  addUkraineLayers(map);
};
