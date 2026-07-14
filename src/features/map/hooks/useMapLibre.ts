import { Map } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import type {
  AirTarget,
  TargetCoordinates,
  TargetTypeId,
} from "../model/airTarget";
import { setupUkraineMapLayers } from "../lib/maplibre/baseMap/setupBaseMap";
import { mapOptions } from "../lib/maplibre/mapConfig";
import { bindTargetInteractions } from "../lib/maplibre/targetInteractions";
import { initializeMapLifecycle } from "../lib/maplibre/mapLifecycle";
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
  targets: readonly AirTarget[];
};

type MapStateSnapshot = Pick<
  UseMapLibreOptions,
  | "activeTargetType"
  | "currentDirection"
  | "isPlacingTarget"
  | "selectedTargetId"
  | "targets"
>;

export const useMapLibre = ({
  activeTargetType,
  currentDirection,
  isPlacingTarget,
  onTargetAdd,
  onTargetSelect,
  selectedTargetId,
  targets,
}: UseMapLibreOptions) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const stateRef = useRef<MapStateSnapshot>({
    activeTargetType,
    currentDirection,
    isPlacingTarget,
    selectedTargetId,
    targets,
  });
  const callbacksRef = useRef({ onTargetAdd, onTargetSelect });
  const [isMapLoading, setIsMapLoading] = useState(true);

  useEffect(() => {
    stateRef.current = {
      activeTargetType,
      currentDirection,
      isPlacingTarget,
      selectedTargetId,
      targets,
    };
  }, [
    activeTargetType,
    currentDirection,
    isPlacingTarget,
    selectedTargetId,
    targets,
  ]);

  useEffect(() => {
    callbacksRef.current = { onTargetAdd, onTargetSelect };
  }, [onTargetAdd, onTargetSelect]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new Map({
      container: mapContainerRef.current,
      ...mapOptions,
    });
    const abortController = new AbortController();
    const lifecycle = initializeMapLifecycle(map, setIsMapLoading);
    let disposeTargetInteractions: () => void = () => {};

    map.once("load", () => {
      setupUkraineMapLayers(map, abortController.signal)
        .then(() => {
          if (abortController.signal.aborted) return;

          setupTargetLayers(map);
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
    if (mapRef.current) {
      updateTargetSource(mapRef.current, targets, selectedTargetId);
    }
  }, [selectedTargetId, targets]);

  useEffect(() => {
    if (!mapRef.current) return;

    mapRef.current.getCanvas().style.cursor = isPlacingTarget
      ? getTargetCursor(activeTargetType, currentDirection)
      : "";
  }, [activeTargetType, currentDirection, isPlacingTarget]);

  return { isMapLoading, mapContainerRef };
};
