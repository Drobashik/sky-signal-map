import type { Map, MapMouseEvent } from "maplibre-gl";
import type {
  AirTarget,
  TargetCoordinates,
  TargetPositionUpdate,
  TargetTypeId,
} from "../../model/airTarget";
import type { MapThemeId } from "../../model/mapTheme";
import {
  createTargetSelection,
  mergeTargetSelections,
  toggleTargetInSelection,
  type TargetSelection,
} from "../../model/targetSelection";
import { getTargetCursor } from "./targets/targetIcons";
import { TARGET_HIT_LAYER_ID } from "./targets/targetLayerIds";

type ScreenPoint = { x: number; y: number };

type TargetInteractionState = {
  activeTargetType: TargetTypeId;
  currentDirection: number;
  isGroupSelectionMode: boolean;
  isPlacingTarget: boolean;
  isPublicationMode: boolean;
  selectedTargetId: string | null;
  selectedTargetIds: readonly string[];
  theme: MapThemeId;
  targets: readonly AirTarget[];
};

type TargetInteractionOptions = {
  getState: () => TargetInteractionState;
  onTargetAdd: (coordinates: TargetCoordinates) => void;
  onTargetSelectionChange: (
    targetIds: readonly string[],
    primaryTargetId: string | null,
    shouldRevealTarget: boolean,
  ) => void;
  onTargetsMove: (updates: readonly TargetPositionUpdate[]) => void;
};

type PointerGestureBase = {
  lastPoint: ScreenPoint;
  moved: boolean;
  pointerId: number;
  pointerType: string;
  startPoint: ScreenPoint;
  wasDragPanEnabled: boolean;
};

type TargetPointerGesture = PointerGestureBase & {
  additiveSelection: boolean;
  dragTargets: Array<{
    coordinates: TargetCoordinates;
    id: string;
    point: ScreenPoint;
  }>;
  kind: "target";
  selectionBefore: TargetSelection;
  targetId: string;
  targetWasSelected: boolean;
};

type BoxPointerGesture = PointerGestureBase & {
  additiveSelection: boolean;
  kind: "box";
  selectionBefore: TargetSelection;
};

type PointerGesture = TargetPointerGesture | BoxPointerGesture;

const getClosestTargetId = (
  map: Map,
  point: ScreenPoint,
  candidateIds: Set<string>,
  targets: readonly AirTarget[],
) => {
  let closestTargetId: string | null = null;
  let closestDistanceSquared = Number.POSITIVE_INFINITY;

  for (const target of targets) {
    if (!candidateIds.has(target.id)) continue;

    const targetPoint = map.project(target.coordinates);
    const horizontalDistance = targetPoint.x - point.x;
    const verticalDistance = targetPoint.y - point.y;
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

const getSelection = (state: TargetInteractionState): TargetSelection => ({
  targetIds: [...state.selectedTargetIds],
  primaryTargetId: state.selectedTargetId,
});

const hasAdditiveSelectionModifier = (
  event: Pick<PointerEvent | MouseEvent, "ctrlKey" | "metaKey" | "shiftKey">,
) => event.ctrlKey || event.metaKey || event.shiftKey;

const getPlacementCursor = (state: TargetInteractionState) =>
  getTargetCursor(
    state.activeTargetType,
    state.currentDirection,
    state.theme,
  );

const getIdleCursor = (state: TargetInteractionState) => {
  if (state.isPublicationMode) return "";
  if (state.isPlacingTarget) return getPlacementCursor(state);
  return state.isGroupSelectionMode ? "crosshair" : "";
};

const getPointerThreshold = (pointerType: string) =>
  pointerType === "touch" ? 8 : 4;

const getPointerDistance = (start: ScreenPoint, current: ScreenPoint) =>
  Math.hypot(current.x - start.x, current.y - start.y);

const getTargetCoordinates = (
  longitude: number,
  latitude: number,
): TargetCoordinates => [
  Math.max(-180, Math.min(180, longitude)),
  Math.max(-85, Math.min(85, latitude)),
];

export const bindTargetInteractions = (
  map: Map,
  {
    getState,
    onTargetAdd,
    onTargetSelectionChange,
    onTargetsMove,
  }: TargetInteractionOptions,
) => {
  const canvas = map.getCanvas();
  const canvasContainer = map.getCanvasContainer();
  let activeGesture: PointerGesture | null = null;
  let ignoreMapClickUntil = 0;
  let moveFrameId: number | null = null;
  let pendingMoveUpdates: TargetPositionUpdate[] | null = null;
  let selectionBoxElement: HTMLDivElement | null = null;

  const applySelection = (
    selection: TargetSelection,
    shouldRevealTarget = false,
  ) => {
    onTargetSelectionChange(
      selection.targetIds,
      selection.primaryTargetId,
      shouldRevealTarget,
    );
  };

  const queryTargetAtPoint = (
    point: ScreenPoint,
    state: TargetInteractionState,
  ) => {
    if (!map.getLayer(TARGET_HIT_LAYER_ID)) return null;

    const candidateIds = new Set(
      map
        .queryRenderedFeatures([point.x, point.y], {
          layers: [TARGET_HIT_LAYER_ID],
        })
        .map((feature) => feature.properties?.id)
        .filter(
          (targetId): targetId is string => typeof targetId === "string",
        ),
    );

    return getClosestTargetId(map, point, candidateIds, state.targets);
  };

  const getPointerPoint = (event: PointerEvent): ScreenPoint => {
    const bounds = canvas.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
  };

  const interceptPointerEvent = (event: PointerEvent) => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  const scheduleTargetMove = (updates: TargetPositionUpdate[]) => {
    pendingMoveUpdates = updates;
    if (moveFrameId !== null) return;

    moveFrameId = window.requestAnimationFrame(() => {
      moveFrameId = null;
      const nextUpdates = pendingMoveUpdates;
      pendingMoveUpdates = null;
      if (nextUpdates) onTargetsMove(nextUpdates);
    });
  };

  const flushTargetMove = () => {
    if (moveFrameId !== null) {
      window.cancelAnimationFrame(moveFrameId);
      moveFrameId = null;
    }

    const nextUpdates = pendingMoveUpdates;
    pendingMoveUpdates = null;
    if (nextUpdates) onTargetsMove(nextUpdates);
  };

  const removeSelectionBox = () => {
    selectionBoxElement?.remove();
    selectionBoxElement = null;
  };

  const updateSelectionBox = (
    startPoint: ScreenPoint,
    currentPoint: ScreenPoint,
  ) => {
    if (!selectionBoxElement) {
      selectionBoxElement = document.createElement("div");
      selectionBoxElement.className = "target-selection-box";
      selectionBoxElement.setAttribute("aria-hidden", "true");
      canvasContainer.append(selectionBoxElement);
    }

    selectionBoxElement.style.left = `${Math.min(startPoint.x, currentPoint.x)}px`;
    selectionBoxElement.style.top = `${Math.min(startPoint.y, currentPoint.y)}px`;
    selectionBoxElement.style.width = `${Math.abs(currentPoint.x - startPoint.x)}px`;
    selectionBoxElement.style.height = `${Math.abs(currentPoint.y - startPoint.y)}px`;
  };

  const restoreMapAfterGesture = (gesture: PointerGesture) => {
    if (gesture.wasDragPanEnabled) map.dragPan.enable();
    if (canvas.hasPointerCapture(gesture.pointerId)) {
      canvas.releasePointerCapture(gesture.pointerId);
    }

    canvas.style.cursor = getIdleCursor(getState());
    canvasContainer.classList.remove("is-dragging-targets");
    removeSelectionBox();
    activeGesture = null;
  };

  const handleTargetPointerDown = (
    event: PointerEvent,
    point: ScreenPoint,
    targetId: string,
    state: TargetInteractionState,
  ) => {
    const selectionBefore = getSelection(state);
    const targetWasSelected = selectionBefore.targetIds.includes(targetId);
    const additiveSelection =
      state.isGroupSelectionMode || hasAdditiveSelectionModifier(event);
    let dragSelection = selectionBefore;

    if (additiveSelection && !targetWasSelected) {
      dragSelection = createTargetSelection(
        [...selectionBefore.targetIds, targetId],
        targetId,
      );
      applySelection(dragSelection);
    } else if (!additiveSelection && !targetWasSelected) {
      dragSelection = createTargetSelection([targetId], targetId);
      applySelection(dragSelection);
    }

    const selectedIds = new Set(dragSelection.targetIds);
    const dragTargets = state.targets
      .filter((target) => selectedIds.has(target.id))
      .map((target) => ({
        coordinates: [...target.coordinates] as TargetCoordinates,
        id: target.id,
        point: map.project(target.coordinates),
      }));

    activeGesture = {
      additiveSelection,
      dragTargets,
      kind: "target",
      lastPoint: point,
      moved: false,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      selectionBefore,
      startPoint: point,
      targetId,
      targetWasSelected,
      wasDragPanEnabled: map.dragPan.isEnabled(),
    };
  };

  const handleBoxPointerDown = (
    event: PointerEvent,
    point: ScreenPoint,
    state: TargetInteractionState,
  ) => {
    activeGesture = {
      additiveSelection: hasAdditiveSelectionModifier(event),
      kind: "box",
      lastPoint: point,
      moved: false,
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      selectionBefore: getSelection(state),
      startPoint: point,
      wasDragPanEnabled: map.dragPan.isEnabled(),
    };
  };

  const handlePointerDown = (event: PointerEvent) => {
    if (activeGesture) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const state = getState();
    if (state.isPublicationMode) return;
    const point = getPointerPoint(event);
    const targetId = queryTargetAtPoint(point, state);
    const shouldStartBoxSelection =
      state.isGroupSelectionMode || hasAdditiveSelectionModifier(event);

    if (targetId) {
      handleTargetPointerDown(event, point, targetId, state);
    } else if (shouldStartBoxSelection && !state.isPlacingTarget) {
      handleBoxPointerDown(event, point, state);
    } else {
      return;
    }

    interceptPointerEvent(event);
    map.dragPan.disable();
    canvas.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent) => {
    const gesture = activeGesture;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    interceptPointerEvent(event);
    const point = getPointerPoint(event);
    gesture.lastPoint = point;

    if (
      !gesture.moved &&
      getPointerDistance(gesture.startPoint, point) >=
        getPointerThreshold(gesture.pointerType)
    ) {
      gesture.moved = true;
    }

    if (!gesture.moved) return;

    if (gesture.kind === "box") {
      canvas.style.cursor = "crosshair";
      updateSelectionBox(gesture.startPoint, point);
      return;
    }

    canvas.style.cursor = "grabbing";
    canvasContainer.classList.add("is-dragging-targets");
    const offsetX = point.x - gesture.startPoint.x;
    const offsetY = point.y - gesture.startPoint.y;
    const updates = gesture.dragTargets.map((target) => {
      const lngLat = map.unproject([
        target.point.x + offsetX,
        target.point.y + offsetY,
      ]);

      return {
        id: target.id,
        coordinates: getTargetCoordinates(lngLat.lng, lngLat.lat),
      };
    });

    scheduleTargetMove(updates);
  };

  const selectTargetsInsideBox = (gesture: BoxPointerGesture) => {
    const left = Math.min(gesture.startPoint.x, gesture.lastPoint.x);
    const right = Math.max(gesture.startPoint.x, gesture.lastPoint.x);
    const top = Math.min(gesture.startPoint.y, gesture.lastPoint.y);
    const bottom = Math.max(gesture.startPoint.y, gesture.lastPoint.y);
    const targetIds = getState().targets
      .filter((target) => {
        const point = map.project(target.coordinates);
        return (
          point.x >= left &&
          point.x <= right &&
          point.y >= top &&
          point.y <= bottom
        );
      })
      .map((target) => target.id);
    const selection = gesture.additiveSelection
      ? mergeTargetSelections(gesture.selectionBefore, targetIds)
      : createTargetSelection(targetIds);

    applySelection(selection);
  };

  const finishPointerGesture = (
    event: PointerEvent,
    wasCancelled: boolean,
  ) => {
    const gesture = activeGesture;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    interceptPointerEvent(event);
    ignoreMapClickUntil = Date.now() + 450;

    if (gesture.kind === "target") {
      if (wasCancelled && gesture.moved) {
        pendingMoveUpdates = gesture.dragTargets.map((target) => ({
          id: target.id,
          coordinates: target.coordinates,
        }));
        flushTargetMove();
      } else {
        flushTargetMove();
      }

      if (!wasCancelled && !gesture.moved) {
        if (gesture.additiveSelection && gesture.targetWasSelected) {
          applySelection(
            toggleTargetInSelection(
              gesture.selectionBefore,
              gesture.targetId,
            ),
          );
        } else if (!gesture.additiveSelection) {
          applySelection(
            createTargetSelection([gesture.targetId], gesture.targetId),
            true,
          );
        }
      }
    } else if (!wasCancelled) {
      if (gesture.moved) {
        selectTargetsInsideBox(gesture);
      } else if (getState().isGroupSelectionMode) {
        applySelection(createTargetSelection([]));
      }
    }

    restoreMapAfterGesture(gesture);
  };

  const handlePointerUp = (event: PointerEvent) =>
    finishPointerGesture(event, false);
  const handlePointerCancel = (event: PointerEvent) =>
    finishPointerGesture(event, true);

  const handleTargetEnter = () => {
    const state = getState();
    if (state.isPublicationMode) return;
    canvas.style.cursor = state.isPlacingTarget
      ? getPlacementCursor(state)
      : "grab";
  };

  const handleTargetLeave = () => {
    if (activeGesture?.kind === "target") return;
    if (getState().isPublicationMode) return;
    canvas.style.cursor = getIdleCursor(getState());
  };

  const handleMapClick = (event: MapMouseEvent) => {
    if (Date.now() <= ignoreMapClickUntil) return;

    const state = getState();
    if (state.isPublicationMode) return;
    const targetId = queryTargetAtPoint(event.point, state);

    if (targetId) {
      const originalEvent = event.originalEvent;
      const shouldToggle =
        state.isGroupSelectionMode ||
        (originalEvent instanceof MouseEvent &&
          hasAdditiveSelectionModifier(originalEvent));

      if (shouldToggle) {
        applySelection(
          toggleTargetInSelection(getSelection(state), targetId),
        );
      } else {
        applySelection(
          createTargetSelection([targetId], targetId),
          true,
        );
      }
      return;
    }

    if (state.isGroupSelectionMode) {
      applySelection(createTargetSelection([]));
      return;
    }

    if (state.isPlacingTarget) {
      onTargetAdd([event.lngLat.lng, event.lngLat.lat]);
      return;
    }

    applySelection(createTargetSelection([]));
  };

  map.on("mouseenter", TARGET_HIT_LAYER_ID, handleTargetEnter);
  map.on("mouseleave", TARGET_HIT_LAYER_ID, handleTargetLeave);
  map.on("click", handleMapClick);
  canvas.addEventListener("pointerdown", handlePointerDown, true);
  canvas.addEventListener("pointermove", handlePointerMove, true);
  canvas.addEventListener("pointerup", handlePointerUp, true);
  canvas.addEventListener("pointercancel", handlePointerCancel, true);

  return () => {
    if (moveFrameId !== null) window.cancelAnimationFrame(moveFrameId);
    if (activeGesture) restoreMapAfterGesture(activeGesture);
    removeSelectionBox();
    map.off("mouseenter", TARGET_HIT_LAYER_ID, handleTargetEnter);
    map.off("mouseleave", TARGET_HIT_LAYER_ID, handleTargetLeave);
    map.off("click", handleMapClick);
    canvas.removeEventListener("pointerdown", handlePointerDown, true);
    canvas.removeEventListener("pointermove", handlePointerMove, true);
    canvas.removeEventListener("pointerup", handlePointerUp, true);
    canvas.removeEventListener("pointercancel", handlePointerCancel, true);
  };
};
