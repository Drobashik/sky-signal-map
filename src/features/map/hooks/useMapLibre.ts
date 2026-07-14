import { Map } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type {
  AirTarget,
  TargetCoordinates,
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
  isPlacingTarget: boolean;
  onTargetAdd: (coordinates: TargetCoordinates) => void;
  onTargetSelect: (targetId: string | null) => void;
  selectedTargetId: string | null;
  theme: MapThemeId;
  targets: readonly AirTarget[];
};

type MapStateSnapshot = Pick<
  UseMapLibreOptions,
  | "activeTargetType"
  | "currentDirection"
  | "isPlacingTarget"
  | "selectedTargetId"
  | "theme"
  | "targets"
>;

export const useMapLibre = ({
  activeTargetType,
  currentDirection,
  isPlacingTarget,
  onTargetAdd,
  onTargetSelect,
  selectedTargetId,
  theme,
  targets,
}: UseMapLibreOptions) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const stateRef = useRef<MapStateSnapshot>({
    activeTargetType,
    currentDirection,
    isPlacingTarget,
    selectedTargetId,
    theme,
    targets,
  });
  const callbacksRef = useRef({ onTargetAdd, onTargetSelect });
  const appliedThemeRef = useRef(theme);
  const [isMapLoading, setIsMapLoading] = useState(true);

  useEffect(() => {
    stateRef.current = {
      activeTargetType,
      currentDirection,
      isPlacingTarget,
      selectedTargetId,
      theme,
      targets,
    };
  }, [
    activeTargetType,
    currentDirection,
    isPlacingTarget,
    selectedTargetId,
    theme,
    targets,
  ]);

  useEffect(() => {
    callbacksRef.current = { onTargetAdd, onTargetSelect };
  }, [onTargetAdd, onTargetSelect]);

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
            onTargetSelect: (targetId) =>
              callbacksRef.current.onTargetSelect(targetId),
          });
          updateTargetSource(
            map,
            stateRef.current.targets,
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
      updateTargetSource(mapRef.current, targets, selectedTargetId);
    }
  }, [selectedTargetId, targets]);

  useEffect(() => {
    if (!mapRef.current) return;

    mapRef.current.getCanvas().style.cursor = isPlacingTarget
      ? getTargetCursor(activeTargetType, currentDirection, theme)
      : "";
  }, [activeTargetType, currentDirection, isPlacingTarget, theme]);

  return { isMapLoading, mapContainerRef };
};
