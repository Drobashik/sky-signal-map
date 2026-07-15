import { Map } from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";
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
  isPublicationMode: boolean;
  onPublicationTargetsChange: (targets: readonly AirTarget[]) => void;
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
  | "isPublicationMode"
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
  isPublicationMode,
  onPublicationTargetsChange,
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
    isPublicationMode,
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
      isPublicationMode,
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
    isPublicationMode,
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
            stateRef.current.isPublicationMode
              ? []
              : stateRef.current.selectedTargetIds,
            stateRef.current.isPublicationMode
              ? null
              : stateRef.current.selectedTargetId,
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
            stateRef.current.isPublicationMode
              ? []
              : stateRef.current.selectedTargetIds,
            stateRef.current.isPublicationMode
              ? null
              : stateRef.current.selectedTargetId,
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
        isPublicationMode ? [] : selectedTargetIds,
        isPublicationMode ? null : selectedTargetId,
      );
    }
  }, [isPublicationMode, selectedTargetId, selectedTargetIds, targets]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !isPublicationMode) return;
    let updateTimeout: ReturnType<typeof window.setTimeout> | undefined;

    const updateVisiblePublicationTargets = () => {
      if (updateTimeout) window.clearTimeout(updateTimeout);
      const bounds = map.getBounds();
      onPublicationTargetsChange(
        targets.filter((target) => bounds.contains(target.coordinates)),
      );
    };

    const scheduleVisiblePublicationTargetsUpdate = () => {
      if (updateTimeout) window.clearTimeout(updateTimeout);
      updateTimeout = window.setTimeout(updateVisiblePublicationTargets, 140);
    };

    map.on("move", scheduleVisiblePublicationTargetsUpdate);
    map.on("moveend", updateVisiblePublicationTargets);
    return () => {
      if (updateTimeout) window.clearTimeout(updateTimeout);
      map.off("move", scheduleVisiblePublicationTargetsUpdate);
      map.off("moveend", updateVisiblePublicationTargets);
    };
  }, [isPublicationMode, onPublicationTargetsChange, targets]);

  useEffect(() => {
    if (!mapRef.current) return;

    mapRef.current.getCanvas().style.cursor = isPublicationMode
      ? ""
      : isPlacingTarget
      ? getTargetCursor(activeTargetType, currentDirection, theme)
      : isGroupSelectionMode
        ? "crosshair"
        : "";
  }, [
    activeTargetType,
    currentDirection,
    isGroupSelectionMode,
    isPlacingTarget,
    isPublicationMode,
    theme,
  ]);

  const getVisibleTargets = useCallback(() => {
    const map = mapRef.current;
    if (!map) return [...stateRef.current.targets];

    const bounds = map.getBounds();
    return stateRef.current.targets.filter((target) =>
      bounds.contains(target.coordinates),
    );
  }, []);

  const zoomIn = useCallback(() => {
    mapRef.current?.zoomIn({ duration: 240 });
  }, []);

  const zoomOut = useCallback(() => {
    mapRef.current?.zoomOut({ duration: 240 });
  }, []);

  return {
    getVisibleTargets,
    isMapLoading,
    mapContainerRef,
    zoomIn,
    zoomOut,
  };
};
