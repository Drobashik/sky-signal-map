import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createAirTarget,
  normalizeDirection,
  type AirTarget,
  type TargetCoordinates,
  type TargetPositionUpdate,
  type TargetTypeId,
} from "../model/airTarget";
import {
  createTargetSelection,
  toggleTargetInSelection,
} from "../model/targetSelection";
import type { TargetStorage } from "../services/targetStorage";

const DEFAULT_TARGET_TYPE: TargetTypeId = "shahed";
const DEFAULT_DIRECTION = 90;
const TARGET_STORAGE_SAVE_DELAY = 120;

type UseAirTargetsOptions = {
  storage: TargetStorage;
  onTargetSelect?: (targetId: string) => void;
};

type TargetsUpdater = (targets: AirTarget[]) => AirTarget[];

export const useAirTargets = ({
  storage,
  onTargetSelect,
}: UseAirTargetsOptions) => {
  const [targets, setTargets] = useState<AirTarget[]>(storage.load);
  const [selectedTargetId, setSelectedTargetId] = useState<string | null>(null);
  const [selectedTargetIds, setSelectedTargetIds] = useState<string[]>([]);
  const [activeTargetType, setActiveTargetType] =
    useState<TargetTypeId>(DEFAULT_TARGET_TYPE);
  const [draftDirection, setDraftDirection] = useState(DEFAULT_DIRECTION);
  const [isPlacingTarget, setIsPlacingTarget] = useState(false);

  const targetsRef = useRef(targets);
  const selectedTargetIdRef = useRef(selectedTargetId);
  const selectedTargetIdsRef = useRef(selectedTargetIds);
  const activeTargetTypeRef = useRef(activeTargetType);
  const draftDirectionRef = useRef(draftDirection);
  const currentDirectionRef = useRef(draftDirection);
  const isPlacingTargetRef = useRef(isPlacingTarget);
  const onTargetSelectRef = useRef(onTargetSelect);

  const selectedTarget = useMemo(
    () => targets.find((target) => target.id === selectedTargetId) ?? null,
    [selectedTargetId, targets],
  );
  const currentDirection = selectedTarget?.direction ?? draftDirection;

  const updateTargets = useCallback((updater: TargetsUpdater) => {
    setTargets((currentTargets) => {
      const nextTargets = updater(currentTargets);
      targetsRef.current = nextTargets;
      return nextTargets;
    });
  }, []);

  const setTargetSelection = useCallback(
    (
      targetIds: readonly string[],
      primaryTargetId?: string | null,
      shouldRevealTarget = true,
    ) => {
      const existingTargetIds = new Set(
        targetsRef.current.map((target) => target.id),
      );
      const selection = createTargetSelection(
        targetIds.filter((targetId) => existingTargetIds.has(targetId)),
        primaryTargetId,
      );

      selectedTargetIdsRef.current = selection.targetIds;
      selectedTargetIdRef.current = selection.primaryTargetId;
      setSelectedTargetIds(selection.targetIds);
      setSelectedTargetId(selection.primaryTargetId);

      const primaryTarget = selection.primaryTargetId
        ? targetsRef.current.find(
            (target) => target.id === selection.primaryTargetId,
          ) ?? null
        : null;

      if (primaryTarget) {
        activeTargetTypeRef.current = primaryTarget.type;
        currentDirectionRef.current = primaryTarget.direction;
        setActiveTargetType(primaryTarget.type);
        if (shouldRevealTarget) {
          onTargetSelectRef.current?.(primaryTarget.id);
        }
      } else {
        currentDirectionRef.current = draftDirectionRef.current;
      }
    },
    [],
  );

  const selectTarget = useCallback((targetId: string | null) => {
    setTargetSelection(targetId ? [targetId] : [], targetId);
  }, [setTargetSelection]);

  const toggleTargetSelection = useCallback(
    (targetId: string) => {
      const selection = toggleTargetInSelection(
        {
          targetIds: selectedTargetIdsRef.current,
          primaryTargetId: selectedTargetIdRef.current,
        },
        targetId,
      );

      setTargetSelection(
        selection.targetIds,
        selection.primaryTargetId,
      );
    },
    [setTargetSelection],
  );

  const addTargetAt = useCallback(
    (coordinates: TargetCoordinates) => {
      const target = createAirTarget({
        type: activeTargetTypeRef.current,
        coordinates,
        direction: currentDirectionRef.current,
      });

      updateTargets((currentTargets) => [...currentTargets, target]);
      selectedTargetIdsRef.current = [target.id];
      selectedTargetIdRef.current = target.id;
      setSelectedTargetIds([target.id]);
      setSelectedTargetId(target.id);
      onTargetSelectRef.current?.(target.id);
    },
    [updateTargets],
  );

  const toggleTargetPlacement = useCallback(
    (targetType: TargetTypeId) => {
      const isCurrentType = activeTargetTypeRef.current === targetType;
      const shouldPlace = !(isCurrentType && isPlacingTargetRef.current);

      activeTargetTypeRef.current = targetType;
      isPlacingTargetRef.current = shouldPlace;
      setActiveTargetType(targetType);
      setIsPlacingTarget(shouldPlace);
    },
    [],
  );

  const setTargetDirection = useCallback(
    (value: number) => {
      const direction = normalizeDirection(value);
      draftDirectionRef.current = direction;
      currentDirectionRef.current = direction;
      setDraftDirection(direction);

      if (selectedTargetIdsRef.current.length > 0) {
        const selectedIds = new Set(selectedTargetIdsRef.current);
        updateTargets((currentTargets) =>
          currentTargets.map((target) =>
            selectedIds.has(target.id)
              ? { ...target, direction }
              : target,
          ),
        );
      }
    },
    [updateTargets],
  );

  const deleteTarget = useCallback(
    (targetId: string) => {
      updateTargets((currentTargets) =>
        currentTargets.filter((target) => target.id !== targetId),
      );

      const remainingSelectedIds = selectedTargetIdsRef.current.filter(
        (selectedId) => selectedId !== targetId,
      );
      const nextPrimaryId =
        selectedTargetIdRef.current === targetId
          ? remainingSelectedIds.at(-1) ?? null
          : selectedTargetIdRef.current;

      setTargetSelection(remainingSelectedIds, nextPrimaryId);
    },
    [setTargetSelection, updateTargets],
  );

  const moveTargets = useCallback(
    (updates: readonly TargetPositionUpdate[]) => {
      if (updates.length === 0) return;

      const coordinatesById = new Map(
        updates.map((update) => [update.id, update.coordinates]),
      );

      updateTargets((currentTargets) =>
        currentTargets.map((target) => {
          const coordinates = coordinatesById.get(target.id);
          return coordinates ? { ...target, coordinates } : target;
        }),
      );
    },
    [updateTargets],
  );

  const stopTargetPlacement = useCallback(() => {
    isPlacingTargetRef.current = false;
    setIsPlacingTarget(false);
  }, []);

  const clearTargets = useCallback(() => {
    targetsRef.current = [];
    selectedTargetIdsRef.current = [];
    selectedTargetIdRef.current = null;
    setTargets([]);
    setSelectedTargetIds([]);
    setSelectedTargetId(null);
  }, []);

  useEffect(() => {
    onTargetSelectRef.current = onTargetSelect;
  }, [onTargetSelect]);

  useEffect(() => {
    targetsRef.current = targets;
    const saveTimeoutId = window.setTimeout(
      () => storage.save(targets),
      TARGET_STORAGE_SAVE_DELAY,
    );

    return () => window.clearTimeout(saveTimeoutId);
  }, [storage, targets]);

  useEffect(() => {
    const flushTargets = () => storage.save(targetsRef.current);

    window.addEventListener("pagehide", flushTargets);
    return () => {
      window.removeEventListener("pagehide", flushTargets);
      flushTargets();
    };
  }, [storage]);

  useEffect(() => {
    currentDirectionRef.current = currentDirection;
  }, [currentDirection]);

  return {
    activeTargetType,
    addTargetAt,
    clearTargets,
    currentDirection,
    deleteTarget,
    isPlacingTarget,
    moveTargets,
    selectTarget,
    selectedTargetId,
    selectedTargetIds,
    setTargetSelection,
    setTargetDirection,
    stopTargetPlacement,
    targets,
    toggleTargetSelection,
    toggleTargetPlacement,
  };
};
