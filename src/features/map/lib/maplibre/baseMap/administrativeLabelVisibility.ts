import type { FilterSpecification } from "@maplibre/maplibre-gl-style-spec";
import type { Map, StyleSpecification } from "maplibre-gl";

const UKRAINE_NAMES = ["Україна", "Ukraine"];

const UKRAINE_NAME_EXCLUSION = [
  "!",
  [
    "in",
    [
      "coalesce",
      ["get", "name:uk"],
      ["get", "name:nonlatin"],
      ["get", "name:latin"],
      ["get", "name_en"],
      ["get", "name"],
    ],
    ["literal", UKRAINE_NAMES],
  ],
] as unknown as FilterSpecification;

const UKRAINE_NAME_EXCLUSION_KEY = JSON.stringify(UKRAINE_NAME_EXCLUSION);

const isCountryLabelLayer = (layerId: string) => {
  const normalizedId = layerId.toLowerCase();
  return (
    normalizedId.includes("country") &&
    (normalizedId.includes("label") || normalizedId.includes("place"))
  );
};

const isStateLabelLayer = (layerId: string) => {
  const normalizedId = layerId.toLowerCase();
  return (
    normalizedId.includes("state") &&
    (normalizedId.includes("label") || normalizedId.includes("place"))
  );
};

const alreadyExcludesUkraine = (filter: FilterSpecification) =>
  JSON.stringify(filter).includes(UKRAINE_NAME_EXCLUSION_KEY);

export const hideAdministrativeLabels = (map: Map) => {
  const layers = (map.getStyle() as StyleSpecification).layers ?? [];

  layers.forEach((layer) => {
    if (layer.type !== "symbol") return;

    if (isStateLabelLayer(layer.id)) {
      map.setLayoutProperty(layer.id, "visibility", "none");
      return;
    }

    if (!isCountryLabelLayer(layer.id)) return;

    const currentFilter = map.getFilter(layer.id);
    if (currentFilter && alreadyExcludesUkraine(currentFilter)) return;

    const nextFilter = currentFilter
      ? ([
          "all",
          currentFilter,
          UKRAINE_NAME_EXCLUSION,
        ] as unknown as FilterSpecification)
      : UKRAINE_NAME_EXCLUSION;

    map.setFilter(layer.id, nextFilter);
  });
};
