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
  iconScale: number;
  label: string;
  selected: boolean;
  primarySelected: boolean;
};

export const createTargetFeatureCollection = (
  targets: readonly AirTarget[],
  selectedTargetIds: readonly string[],
  selectedTargetId: string | null,
): FeatureCollection<Point, AirTargetProperties> => {
  const selectedIds = new Set(selectedTargetIds);

  return {
    type: "FeatureCollection",
    features: targets.map((target) => ({
      type: "Feature",
      properties: {
        id: target.id,
        type: target.type,
        direction: target.direction,
        icon: TARGET_TYPES[target.type].mapIcon,
        iconScale: TARGET_TYPES[target.type].mapScale,
        label: TARGET_TYPES[target.type].label,
        selected: selectedIds.has(target.id),
        primarySelected: target.id === selectedTargetId,
      },
      geometry: {
        type: "Point",
        coordinates: target.coordinates,
      },
    })),
  };
};
