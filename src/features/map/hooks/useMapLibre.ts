import { Map } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type {
  AirTarget,
  TargetCoordinates,
  TargetPositionUpdate,
  TargetTypeId,
} from "../model/airTarget";
import type { MapThemeId } from "../model/mapTheme";
import { setupUkraineMapLayers } from "../lib/maplibre/baseMap/setupBaseMap";
import { createMapOptions } from "../lib/maplibre/mapConfig";
import { bindTargetInteractions } from "../lib/maplibre/targetInteractions";
import { initializeMapLifecycle } from "../lib/maplibre/mapLifecycle";
import { getMapStyleUrl } from "../lib/maplibre/mapThemeConfig";
import { getTargetCursor } from "../lib/maplibre/targets/targetIcons";
import {
  setupTargetLayers,
  updateTargetSource,
} from "../lib/maplibre/targets/targetLayers";

type UseMapLibreOptions = {
  activeTargetType: TargetTypeId;
  currentDirection: number;
  isGroupSelectionMode: boolean;
  isPlacingTarget: boolean;
  onTargetAdd: (coordinates: TargetCoordinates) => void;
  onTargetSelectionChange: (
    targetIds: readonly string[],
    primaryTargetId: string | null,
    shouldRevealTarget: boolean,
  ) => void;
  onTargetsMove: (updates: readonly TargetPositionUpdate[]) => void;
  selectedTargetId: string | null;
  selectedTargetIds: readonly string[];
  theme: MapThemeId;
  targets: readonly AirTarget[];
};

type MapStateSnapshot = Pick<
  UseMapLibreOptions,
  | "activeTargetType"
  | "currentDirection"
  | "isGroupSelectionMode"
  | "isPlacingTarget"
  | "selectedTargetId"
  | "selectedTargetIds"
  | "theme"
  | "targets"
>;

export const useMapLibre = ({
  activeTargetType,
  currentDirection,
  isGroupSelectionMode,
  isPlacingTarget,
  onTargetAdd,
  onTargetSelectionChange,
  onTargetsMove,
  selectedTargetId,
  selectedTargetIds,
  theme,
  targets,
}: UseMapLibreOptions) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const stateRef = useRef<MapStateSnapshot>({
    activeTargetType,
    currentDirection,
    isGroupSelectionMode,
    isPlacingTarget,
    selectedTargetId,
    selectedTargetIds,
    theme,
    targets,
  });
  const callbacksRef = useRef({
    onTargetAdd,
    onTargetSelectionChange,
    onTargetsMove,
  });
  const appliedThemeRef = useRef(theme);
  const [isMapLoading, setIsMapLoading] = useState(true);

  useEffect(() => {
    stateRef.current = {
      activeTargetType,
      currentDirection,
      isGroupSelectionMode,
      isPlacingTarget,
      selectedTargetId,
      selectedTargetIds,
      theme,
      targets,
    };
  }, [
    activeTargetType,
    currentDirection,
    isGroupSelectionMode,
    isPlacingTarget,
    selectedTargetId,
    selectedTargetIds,
    theme,
    targets,
  ]);

  useEffect(() => {
    callbacksRef.current = {
      onTargetAdd,
      onTargetSelectionChange,
      onTargetsMove,
    };
  }, [onTargetAdd, onTargetSelectionChange, onTargetsMove]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new Map({
      container: mapContainerRef.current,
      ...createMapOptions(appliedThemeRef.current),
    });
    const abortController = new AbortController();
    const lifecycle = initializeMapLifecycle(map, setIsMapLoading);
    let disposeTargetInteractions: () => void = () => {};

    map.once("load", () => {
      setupUkraineMapLayers(
        map,
        appliedThemeRef.current,
        abortController.signal,
      )
        .then(() => {
          if (abortController.signal.aborted) return;

          setupTargetLayers(map, appliedThemeRef.current);
          disposeTargetInteractions = bindTargetInteractions(map, {
            getState: () => stateRef.current,
            onTargetAdd: (coordinates) =>
              callbacksRef.current.onTargetAdd(coordinates),
            onTargetSelectionChange: (
              targetIds,
              primaryTargetId,
              shouldRevealTarget,
            ) =>
              callbacksRef.current.onTargetSelectionChange(
                targetIds,
                primaryTargetId,
                shouldRevealTarget,
              ),
            onTargetsMove: (updates) =>
              callbacksRef.current.onTargetsMove(updates),
          });
          updateTargetSource(
            map,
            stateRef.current.targets,
            stateRef.current.selectedTargetIds,
            stateRef.current.selectedTargetId,
          );
        })
        .catch((error: unknown) => {
          if (!abortController.signal.aborted) {
            console.error("Unable to set up map layers", error);
          }
        })
        .finally(() => {
          if (!abortController.signal.aborted) lifecycle.hideLoadingSoon();
        });
    });

    mapRef.current = map;

    return () => {
      abortController.abort();
      disposeTargetInteractions();
      lifecycle.dispose();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || appliedThemeRef.current === theme) return;

    const abortController = new AbortController();
    appliedThemeRef.current = theme;
    setIsMapLoading(true);

    const handleStyleLoad = () => {
      setupUkraineMapLayers(map, theme, abortController.signal)
        .then(() => {
          if (abortController.signal.aborted) return;

          setupTargetLayers(map, theme);
          updateTargetSource(
            map,
            stateRef.current.targets,
            stateRef.current.selectedTargetIds,
            stateRef.current.selectedTargetId,
          );
        })
        .catch((error: unknown) => {
          if (!abortController.signal.aborted) {
            console.error("Unable to apply the map theme", error);
          }
        })
        .finally(() => {
          if (!abortController.signal.aborted) setIsMapLoading(false);
        });
    };

    map.once("style.load", handleStyleLoad);
    map.setStyle(getMapStyleUrl(theme));

    return () => {
      abortController.abort();
      map.off("style.load", handleStyleLoad);
    };
  }, [theme]);

  useEffect(() => {
    if (mapRef.current) {
      updateTargetSource(
        mapRef.current,
        targets,
        selectedTargetIds,
        selectedTargetId,
      );
    }
  }, [selectedTargetId, selectedTargetIds, targets]);

  useEffect(() => {
    if (!mapRef.current) return;

    mapRef.current.getCanvas().style.cursor = isPlacingTarget
      ? getTargetCursor(activeTargetType, currentDirection, theme)
      : isGroupSelectionMode
        ? "crosshair"
        : "";
  }, [
    activeTargetType,
    currentDirection,
    isGroupSelectionMode,
    isPlacingTarget,
    theme,
  ]);

  return { isMapLoading, mapContainerRef };
};
