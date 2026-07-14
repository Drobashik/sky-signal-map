import type { FilterSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { Map } from "maplibre-gl";
import { UKRAINE_CITIES } from "./ukraineCities";

const BASE_CITY_LABEL_LAYER_IDS = [
  "place_town",
  "place_city",
  "place_city_large",
  "label_town",
  "label_city",
  "label_city_capital",
] as const;

const CUSTOM_CITY_NAMES = UKRAINE_CITIES.features.map(
  (feature) => feature.properties.nameUk,
);

const EXCLUDE_CUSTOM_CITY_LABELS = [
  "!",
  [
    "in",
    [
      "coalesce",
      ["get", "name:uk"],
      ["get", "name:nonlatin"],
      ["get", "name"],
    ],
    ["literal", CUSTOM_CITY_NAMES],
  ],
] as unknown as FilterSpecification;

const EXCLUDE_CUSTOM_CITY_LABELS_KEY = JSON.stringify(
  EXCLUDE_CUSTOM_CITY_LABELS,
);

const alreadyExcludesCustomCities = (filter: FilterSpecification) =>
  JSON.stringify(filter).includes(EXCLUDE_CUSTOM_CITY_LABELS_KEY);

export const hideDuplicateBaseCityLabels = (map: Map) => {
  BASE_CITY_LABEL_LAYER_IDS.forEach((layerId) => {
    if (!map.getLayer(layerId)) return;

    const currentFilter = map.getFilter(layerId);
    if (currentFilter && alreadyExcludesCustomCities(currentFilter)) return;

    const nextFilter = currentFilter
      ? ([
          "all",
          currentFilter,
          EXCLUDE_CUSTOM_CITY_LABELS,
        ] as unknown as FilterSpecification)
      : EXCLUDE_CUSTOM_CITY_LABELS;

    map.setFilter(layerId, nextFilter);
  });
};
