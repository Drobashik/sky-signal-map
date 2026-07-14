export type TargetSelection = {
  targetIds: string[];
  primaryTargetId: string | null;
};

const uniqueTargetIds = (targetIds: readonly string[]) =>
  [...new Set(targetIds)];

export const createTargetSelection = (
  targetIds: readonly string[],
  primaryTargetId?: string | null,
): TargetSelection => {
  const uniqueIds = uniqueTargetIds(targetIds);
  const resolvedPrimaryId =
    primaryTargetId && uniqueIds.includes(primaryTargetId)
      ? primaryTargetId
      : uniqueIds.at(-1) ?? null;

  return {
    targetIds: uniqueIds,
    primaryTargetId: resolvedPrimaryId,
  };
};

export const toggleTargetInSelection = (
  selection: TargetSelection,
  targetId: string,
): TargetSelection => {
  if (!selection.targetIds.includes(targetId)) {
    return createTargetSelection(
      [...selection.targetIds, targetId],
      targetId,
    );
  }

  const remainingIds = selection.targetIds.filter(
    (selectedId) => selectedId !== targetId,
  );

  return createTargetSelection(
    remainingIds,
    selection.primaryTargetId === targetId
      ? remainingIds.at(-1) ?? null
      : selection.primaryTargetId,
  );
};

export const mergeTargetSelections = (
  currentSelection: TargetSelection,
  targetIds: readonly string[],
): TargetSelection => {
  const mergedIds = uniqueTargetIds([
    ...currentSelection.targetIds,
    ...targetIds,
  ]);

  return createTargetSelection(
    mergedIds,
    targetIds.at(-1) ?? currentSelection.primaryTargetId,
  );
};
