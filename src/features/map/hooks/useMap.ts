import {
  FullscreenControl,
  NavigationControl,
  ScaleControl,
  Map,
} from "maplibre-gl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mapOptions } from "../config";
import { setupUkraineMapLayers } from "../layers";
import { getTargetCursor } from "../targetIcons";
import {
  type AirTarget,
  setupTargetLayers,
  TARGET_HIT_LAYER_ID,
  updateTargetSource,
} from "../targetLayers";
import { TARGET_TYPES, type TargetTypeId } from "../targetTypes";

const normalizeDirection = (value: number) => ((Math.round(value) % 360) + 360) % 360;
const STORED_TARGETS_KEY = "sky-signal-map:targets";
const getCurrentTargetCursor = (
  targetType: TargetTypeId,
  direction: number,
) => getTargetCursor(targetType, direction);
const collapseAttributionControl = (map: Map) => {
  const attributionControl = map
    .getContainer()
    .querySelector<HTMLDetailsElement>(
      ".maplibregl-ctrl-attrib.maplibregl-compact",
    );

  if (!attributionControl) return false;

  attributionControl.classList.remove("maplibregl-compact-show");
  attributionControl.setAttribute("open", "");
  return true;
};

const createTargetId = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `target-${Date.now()}-${Math.round(Math.random() * 100000)}`;
};

const isTargetTypeId = (value: unknown): value is TargetTypeId => {
  return typeof value === "string" && value in TARGET_TYPES;
};

const isLngLat = (value: unknown): value is [number, number] => {
  if (!Array.isArray(value) || value.length !== 2) return false;

  const [lng, lat] = value;
  return (
    typeof lng === "number" &&
    typeof lat === "number" &&
    Number.isFinite(lng) &&
    Number.isFinite(lat) &&
    lng >= -180 &&
    lng <= 180 &&
    lat >= -90 &&
    lat <= 90
  );
};

const parseStoredTarget = (value: unknown): AirTarget | null => {
  if (!value || typeof value !== "object") return null;

  const target = value as Partial<AirTarget>;
  if (typeof target.id !== "string" || !target.id) return null;
  if (!isTargetTypeId(target.type)) return null;
  if (!isLngLat(target.coordinates)) return null;
  if (typeof target.direction !== "number" || !Number.isFinite(target.direction)) {
    return null;
  }

  return {
    id: target.id,
    type: target.type,
    coordinates: target.coordinates,
    direction: normalizeDirection(target.direction),
    createdAt:
      typeof target.createdAt === "number" && Number.isFinite(target.createdAt)
        ? target.createdAt
        : Date.now(),
  };
};

const readStoredTargets = (): AirTarget[] => {
  if (typeof window === "undefined") return [];

  try {
    const rawTargets = window.localStorage.getItem(STORED_TARGETS_KEY);
    if (!rawTargets) return [];

    const parsedTargets: unknown = JSON.parse(rawTargets);
    if (!Array.isArray(parsedTargets)) return [];

    return parsedTargets
      .map(parseStoredTarget)
      .filter((target): target is AirTarget => Boolean(target));
  } catch (error) {
    console.warn("Unable to read stored air targets", error);
    return [];
  }
};

const writeStoredTargets = (targets: AirTarget[]) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(STORED_TARGETS_KEY, JSON.stringify(targets));
  } catch (error) {
    console.warn("Unable to save air targets", error);
  }
};

type UseMapOptions = {
  onTargetSelect?: (targetId: string) => void;
};

export const useMap = ({ onTargetSelect }: UseMapOptions = {}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const targetsRef = useRef<AirTarget[]>([]);
  const selectedTargetIdRef = useRef<string | null>(null);
  const activeTargetTypeRef = useRef<TargetTypeId>("shahed");
  const currentDirectionRef = useRef(90);
  const isPlacingTargetRef = useRef(false);
  const onTargetSelectRef = useRef(onTargetSelect);
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [targets, setTargets] = useState<AirTarget[]>(readStoredTargets);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [activeTargetType, setActiveTargetType] = useState<TargetTypeId>("shahed");
  const [draftDirection, setDraftDirection] = useState(90);
  const [isPlacingTarget, setIsPlacingTarget] = useState(false);

  const selectedTarget = useMemo(
    () => targets.find((target) => target.id === selectedTargetId) ?? null,
    [selectedTargetId, targets],
  );
  const currentDirection = selectedTarget?.direction ?? draftDirection;

  const addTargetAt = useCallback((coordinates: [number, number]) => {
    const target: AirTarget = {
      id: createTargetId(),
      type: activeTargetTypeRef.current,
      coordinates,
      direction: currentDirectionRef.current,
      createdAt: Date.now(),
    };

    setTargets((currentTargets) => [...currentTargets, target]);
    selectedTargetIdRef.current = target.id;
    setSelectedTargetId(target.id);
    onTargetSelectRef.current?.(target.id);
  }, []);

  const selectTargetType = useCallback((targetType: TargetTypeId) => {
    setActiveTargetType(targetType);

    if (selectedTargetIdRef.current) {
      setTargets((currentTargets) =>
        currentTargets.map((target) =>
          target.id === selectedTargetIdRef.current
            ? { ...target, type: targetType }
            : target,
        ),
      );
    }
  }, []);

  const setTargetDirection = useCallback((value: number) => {
    const direction = normalizeDirection(value);
    currentDirectionRef.current = direction;
    setDraftDirection(direction);

    if (selectedTargetIdRef.current) {
      setTargets((currentTargets) =>
        currentTargets.map((target) =>
          target.id === selectedTargetIdRef.current
            ? { ...target, direction }
            : target,
        ),
      );
    }
  }, []);

  const selectTarget = useCallback((targetId: string | null) => {
    selectedTargetIdRef.current = targetId;
    setSelectedTargetId(targetId);

    const target = targetsRef.current.find(
      (currentTarget) => currentTarget.id === targetId,
    );

    if (target) {
      setActiveTargetType(target.type);
      onTargetSelectRef.current?.(target.id);
    }
  }, []);

  const deleteTarget = useCallback((targetId: string) => {
    setTargets((currentTargets) =>
      currentTargets.filter((target) => target.id !== targetId),
    );

    if (selectedTargetIdRef.current === targetId) {
      selectedTargetIdRef.current = null;
      setSelectedTargetId(null);
    }
  }, []);

  const clearTargets = useCallback(() => {
    setTargets([]);
    selectedTargetIdRef.current = null;
    setSelectedTargetId(null);
  }, []);

  useEffect(() => {
    onTargetSelectRef.current = onTargetSelect;
  }, [onTargetSelect]);

  useEffect(() => {
    writeStoredTargets(targets);
  }, [targets]);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    let attributionCollapseFrame: number | undefined;
    let didCollapseAttribution = false;
    let loadingClearTimeout: ReturnType<typeof window.setTimeout> | undefined;

    const map = new Map({
      container: mapContainerRef.current,
      ...mapOptions,
    });
    const collapseAttributionOnStart = () => {
      if (didCollapseAttribution) return;

      if (attributionCollapseFrame) {
        window.cancelAnimationFrame(attributionCollapseFrame);
      }

      attributionCollapseFrame = window.requestAnimationFrame(() => {
        didCollapseAttribution = collapseAttributionControl(map);
      });
    };
    const showLoading = () => {
      if (loadingClearTimeout) {
        window.clearTimeout(loadingClearTimeout);
      }
      setIsMapLoading(true);
    };
    const hideLoadingSoon = () => {
      if (loadingClearTimeout) {
        window.clearTimeout(loadingClearTimeout);
      }
      loadingClearTimeout = window.setTimeout(() => {
        setIsMapLoading(false);
      }, 220);
    };

    map.addControl(new NavigationControl(), "top-right");
    map.addControl(new FullscreenControl(), "top-right");
    map.addControl(new ScaleControl({ unit: "metric" }), "bottom-left");
    collapseAttributionOnStart();
    map.on("dataloading", showLoading);
    map.on("sourcedataloading", showLoading);
    map.on("styledataloading", showLoading);
    map.on("styledata", collapseAttributionOnStart);
    map.on("sourcedata", collapseAttributionOnStart);
    map.on("idle", hideLoadingSoon);
    map.on("webglcontextlost", (event) => {
      event.originalEvent.preventDefault();
      showLoading();
    });
    map.on("webglcontextrestored", () => {
      map.resize();
      map.triggerRepaint();
      hideLoadingSoon();
    });
    const bindTargetInteractions = () => {
      map.on("click", TARGET_HIT_LAYER_ID, (event) => {
        const targetId = event.features?.[0]?.properties?.id;

        if (typeof targetId === "string") {
          selectTarget(targetId);
        }
      });
      map.on("mouseenter", TARGET_HIT_LAYER_ID, () => {
        map.getCanvas().style.cursor = isPlacingTargetRef.current
          ? getCurrentTargetCursor(
              activeTargetTypeRef.current,
              currentDirectionRef.current,
            )
          : "pointer";
      });
      map.on("mouseleave", TARGET_HIT_LAYER_ID, () => {
        map.getCanvas().style.cursor = isPlacingTargetRef.current
          ? getCurrentTargetCursor(
              activeTargetTypeRef.current,
              currentDirectionRef.current,
            )
          : "";
      });
      map.on("click", (event) => {
        const targetFeatures = map.queryRenderedFeatures(event.point, {
          layers: [TARGET_HIT_LAYER_ID],
        });

        if (targetFeatures.length > 0) return;

        if (isPlacingTargetRef.current) {
          addTargetAt([event.lngLat.lng, event.lngLat.lat]);
          return;
        }

        selectTarget(null);
      });
    };

    map.once("load", () => {
      setupUkraineMapLayers(map)
        .then(() => {
          setupTargetLayers(map);
          bindTargetInteractions();
          updateTargetSource(
            map,
            targetsRef.current,
            selectedTargetIdRef.current,
          );
        })
        .catch((error: unknown) => {
          console.error("Unable to set up map layers", error);
        })
        .finally(() => {
          hideLoadingSoon();
        });
    });

    mapRef.current = map;

    return () => {
      if (attributionCollapseFrame) {
        window.cancelAnimationFrame(attributionCollapseFrame);
      }
      if (loadingClearTimeout) {
        window.clearTimeout(loadingClearTimeout);
      }
      map.off("styledata", collapseAttributionOnStart);
      map.off("sourcedata", collapseAttributionOnStart);
      map.remove();
      mapRef.current = null;
    };
  }, [addTargetAt, selectTarget]);

  useEffect(() => {
    targetsRef.current = targets;

    if (mapRef.current) {
      updateTargetSource(mapRef.current, targets, selectedTargetId);
    }
  }, [selectedTargetId, targets]);

  useEffect(() => {
    selectedTargetIdRef.current = selectedTargetId;
  }, [selectedTargetId]);

  useEffect(() => {
    activeTargetTypeRef.current = activeTargetType;
  }, [activeTargetType]);

  useEffect(() => {
    currentDirectionRef.current = currentDirection;
  }, [currentDirection]);

  useEffect(() => {
    isPlacingTargetRef.current = isPlacingTarget;

    if (mapRef.current) {
      mapRef.current.getCanvas().style.cursor = isPlacingTarget
        ? getCurrentTargetCursor(activeTargetType, currentDirection)
        : "";
    }
  }, [activeTargetType, currentDirection, isPlacingTarget]);

  return {
    activeTargetType,
    clearTargets,
    currentDirection,
    deleteTarget,
    isPlacingTarget,
    isMapLoading,
    mapContainerRef,
    selectTarget,
    selectTargetType,
    selectedTarget,
    selectedTargetId,
    setIsPlacingTarget,
    setTargetDirection,
    targets,
  };
};
