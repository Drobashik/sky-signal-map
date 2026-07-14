import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createAirTarget,
  normalizeDirection,
  type AirTarget,
  type TargetCoordinates,
  type TargetTypeId,
} from "../model/airTarget";
import type { TargetStorage } from "../services/targetStorage";

const DEFAULT_TARGET_TYPE: TargetTypeId = "shahed";
const DEFAULT_DIRECTION = 90;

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
  const [activeTargetType, setActiveTargetType] =
    useState<TargetTypeId>(DEFAULT_TARGET_TYPE);
  const [draftDirection, setDraftDirection] = useState(DEFAULT_DIRECTION);
  const [isPlacingTarget, setIsPlacingTarget] = useState(false);

  const targetsRef = useRef(targets);
  const selectedTargetIdRef = useRef(selectedTargetId);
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

  const selectTarget = useCallback((targetId: string | null) => {
    const target = targetId
      ? targetsRef.current.find((candidate) => candidate.id === targetId) ?? null
      : null;
    const nextTargetId = target?.id ?? null;

    selectedTargetIdRef.current = nextTargetId;
    setSelectedTargetId(nextTargetId);

    if (target) {
      activeTargetTypeRef.current = target.type;
      currentDirectionRef.current = target.direction;
      setActiveTargetType(target.type);
      onTargetSelectRef.current?.(target.id);
    } else {
      currentDirectionRef.current = draftDirectionRef.current;
    }
  }, []);

  const addTargetAt = useCallback(
    (coordinates: TargetCoordinates) => {
      const target = createAirTarget({
        type: activeTargetTypeRef.current,
        coordinates,
        direction: currentDirectionRef.current,
      });

      updateTargets((currentTargets) => [...currentTargets, target]);
      selectedTargetIdRef.current = target.id;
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

      if (selectedTargetIdRef.current) {
        updateTargets((currentTargets) =>
          currentTargets.map((target) =>
            target.id === selectedTargetIdRef.current
              ? { ...target, type: targetType }
              : target,
          ),
        );
      }
    },
    [updateTargets],
  );

  const setTargetDirection = useCallback(
    (value: number) => {
      const direction = normalizeDirection(value);
      draftDirectionRef.current = direction;
      currentDirectionRef.current = direction;
      setDraftDirection(direction);

      if (selectedTargetIdRef.current) {
        updateTargets((currentTargets) =>
          currentTargets.map((target) =>
            target.id === selectedTargetIdRef.current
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

      if (selectedTargetIdRef.current === targetId) {
        selectedTargetIdRef.current = null;
        setSelectedTargetId(null);
      }
    },
    [updateTargets],
  );

  const clearTargets = useCallback(() => {
    targetsRef.current = [];
    selectedTargetIdRef.current = null;
    setTargets([]);
    setSelectedTargetId(null);
  }, []);

  useEffect(() => {
    onTargetSelectRef.current = onTargetSelect;
  }, [onTargetSelect]);

  useEffect(() => {
    targetsRef.current = targets;
    storage.save(targets);
  }, [storage, targets]);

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
    selectTarget,
    selectedTargetId,
    setTargetDirection,
    targets,
    toggleTargetPlacement,
  };
};
