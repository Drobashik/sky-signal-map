import type { AddLayerObject, Map } from "maplibre-gl";

export const addLayer = (map: Map, layer: AddLayerObject) => {
  if (!map.getLayer(layer.id)) map.addLayer(layer);
};

export const setPaint = (
  map: Map,
  layerId: string,
  property: string,
  value: unknown,
) => {
  if (map.getLayer(layerId)) {
    map.setPaintProperty(layerId, property, value);
  }
};

export const setLayout = (
  map: Map,
  layerId: string,
  property: string,
  value: unknown,
) => {
  if (map.getLayer(layerId)) {
    map.setLayoutProperty(layerId, property, value);
  }
};

export const setLayerZoomRange = (
  map: Map,
  layerId: string,
  minZoom: number,
  maxZoom = 24,
) => {
  if (map.getLayer(layerId)) {
    map.setLayerZoomRange(layerId, minZoom, maxZoom);
  }
};
