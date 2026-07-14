import type { Map, MapMouseEvent } from "maplibre-gl";
import type {
  AirTarget,
  TargetCoordinates,
  TargetTypeId,
} from "../../model/airTarget";
import type { MapThemeId } from "../../model/mapTheme";
import { getTargetCursor } from "./targets/targetIcons";
import { TARGET_HIT_LAYER_ID } from "./targets/targetLayers";

type TargetInteractionState = {
  activeTargetType: TargetTypeId;
  currentDirection: number;
  isPlacingTarget: boolean;
  theme: MapThemeId;
  targets: readonly AirTarget[];
};

type TargetInteractionOptions = {
  getState: () => TargetInteractionState;
  onTargetAdd: (coordinates: TargetCoordinates) => void;
  onTargetSelect: (targetId: string | null) => void;
};

const getClosestTargetId = (
  map: Map,
  clickPoint: { x: number; y: number },
  candidateIds: Set<string>,
  targets: readonly AirTarget[],
) => {
  let closestTargetId: string | null = null;
  let closestDistanceSquared = Number.POSITIVE_INFINITY;

  for (const target of targets) {
    if (!candidateIds.has(target.id)) continue;

    const targetPoint = map.project(target.coordinates);
    const horizontalDistance = targetPoint.x - clickPoint.x;
    const verticalDistance = targetPoint.y - clickPoint.y;
    const distanceSquared =
      horizontalDistance * horizontalDistance +
      verticalDistance * verticalDistance;

    if (distanceSquared < closestDistanceSquared) {
      closestDistanceSquared = distanceSquared;
      closestTargetId = target.id;
    }
  }

  return closestTargetId;
};

const getPlacementCursor = (state: TargetInteractionState) =>
  getTargetCursor(
    state.activeTargetType,
    state.currentDirection,
    state.theme,
  );

export const bindTargetInteractions = (
  map: Map,
  { getState, onTargetAdd, onTargetSelect }: TargetInteractionOptions,
) => {
  const handleTargetEnter = () => {
    const state = getState();
    map.getCanvas().style.cursor = state.isPlacingTarget
      ? getPlacementCursor(state)
      : "pointer";
  };

  const handleTargetLeave = () => {
    const state = getState();
    map.getCanvas().style.cursor = state.isPlacingTarget
      ? getPlacementCursor(state)
      : "";
  };

  const handleMapClick = (event: MapMouseEvent) => {
    const state = getState();
    const targetFeatures = map.queryRenderedFeatures(event.point, {
      layers: [TARGET_HIT_LAYER_ID],
    });

    if (targetFeatures.length > 0) {
      const candidateIds = new Set(
        targetFeatures
          .map((feature) => feature.properties?.id)
          .filter((targetId): targetId is string => typeof targetId === "string"),
      );
      const closestTargetId = getClosestTargetId(
        map,
        event.point,
        candidateIds,
        state.targets,
      );

      if (closestTargetId) onTargetSelect(closestTargetId);
      return;
    }

    if (state.isPlacingTarget) {
      onTargetAdd([event.lngLat.lng, event.lngLat.lat]);
      return;
    }

    onTargetSelect(null);
  };

  map.on("mouseenter", TARGET_HIT_LAYER_ID, handleTargetEnter);
  map.on("mouseleave", TARGET_HIT_LAYER_ID, handleTargetLeave);
  map.on("click", handleMapClick);

  return () => {
    map.off("mouseenter", TARGET_HIT_LAYER_ID, handleTargetEnter);
    map.off("mouseleave", TARGET_HIT_LAYER_ID, handleTargetLeave);
    map.off("click", handleMapClick);
  };
};
