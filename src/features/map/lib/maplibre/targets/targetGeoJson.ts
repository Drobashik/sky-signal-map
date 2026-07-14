import type { FeatureCollection, Point } from "geojson";
import { TARGET_TYPES } from "../../../model/targetCatalog";
import type {
  AirTarget,
  TargetTypeId,
} from "../../../model/airTarget";

type AirTargetProperties = {
  id: string;
  type: TargetTypeId;
  direction: number;
  icon: string;
  label: string;
  selected: boolean;
};

export const createTargetFeatureCollection = (
  targets: readonly AirTarget[],
  selectedTargetId: string | null,
): FeatureCollection<Point, AirTargetProperties> => ({
  type: "FeatureCollection",
  features: targets.map((target) => ({
    type: "Feature",
    properties: {
      id: target.id,
      type: target.type,
      direction: target.direction,
      icon: TARGET_TYPES[target.type].mapIcon,
      label: TARGET_TYPES[target.type].label,
      selected: target.id === selectedTargetId,
    },
    geometry: {
      type: "Point",
      coordinates: target.coordinates,
    },
  })),
});
