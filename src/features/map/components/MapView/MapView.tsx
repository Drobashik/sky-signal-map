import "../../styles/mapTheme.css";
import "./MapView.css";
import "./MapLibreControls.css";
import { useCallback, useState } from "react";
import { useAirTargets } from "../../hooks/useAirTargets";
import { useMapLibre } from "../../hooks/useMapLibre";
import { useMapTheme } from "../../hooks/useMapTheme";
import { localTargetStorage } from "../../services/targetStorage";
import { localThemeStorage } from "../../services/themeStorage";
import { ClearTargetsDialog } from "../ClearTargetsDialog/ClearTargetsDialog";
import { MapLoadingIndicator } from "../MapLoadingIndicator/MapLoadingIndicator";
import { TargetPanel } from "../TargetPanel/TargetPanel";
import { TargetPanelToggle } from "../TargetPanelToggle/TargetPanelToggle";
import { TargetGroupSelectionToggle } from "../TargetGroupSelectionToggle/TargetGroupSelectionToggle";
import { ThemeToggle } from "../ThemeToggle/ThemeToggle";

export const MapView = () => {
  const [isClearTargetsDialogOpen, setIsClearTargetsDialogOpen] =
    useState(false);
  const [isTargetPanelOpen, setIsTargetPanelOpen] = useState(false);
  const [isGroupSelectionMode, setIsGroupSelectionMode] = useState(false);
  const openTargetPanel = useCallback(() => setIsTargetPanelOpen(true), []);
  const { theme, toggleTheme } = useMapTheme({ storage: localThemeStorage });
  const {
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
  } = useAirTargets({
    storage: localTargetStorage,
    onTargetSelect: openTargetPanel,
  });
  const { isMapLoading, mapContainerRef } = useMapLibre({
    activeTargetType,
    currentDirection,
    isGroupSelectionMode,
    isPlacingTarget,
    onTargetAdd: addTargetAt,
    onTargetSelectionChange: setTargetSelection,
    onTargetsMove: moveTargets,
    selectedTargetId,
    selectedTargetIds,
    theme,
    targets,
  });

  const toggleGroupSelectionMode = useCallback(() => {
    const nextMode = !isGroupSelectionMode;
    setIsGroupSelectionMode(nextMode);
    if (nextMode) stopTargetPlacement();
  }, [isGroupSelectionMode, stopTargetPlacement]);

  const handleTargetTypeToggle = useCallback(
    (targetType: Parameters<typeof toggleTargetPlacement>[0]) => {
      setIsGroupSelectionMode(false);
      toggleTargetPlacement(targetType);
    },
    [toggleTargetPlacement],
  );

  const handlePanelTargetSelect = useCallback(
    (targetId: string, shouldToggle: boolean) => {
      if (shouldToggle) {
        toggleTargetSelection(targetId);
        return;
      }

      const isOnlySelectedTarget =
        selectedTargetIds.length === 1 && selectedTargetId === targetId;
      selectTarget(isOnlySelectedTarget ? null : targetId);
    },
    [
      selectTarget,
      selectedTargetId,
      selectedTargetIds.length,
      toggleTargetSelection,
    ],
  );

  const handleClearTargets = useCallback(() => {
    setIsClearTargetsDialogOpen(false);
    setIsGroupSelectionMode(false);
    stopTargetPlacement();
    clearTargets();
  }, [clearTargets, stopTargetPlacement]);

  const requestClearTargets = useCallback(
    () => setIsClearTargetsDialogOpen(true),
    [],
  );
  const cancelClearTargets = useCallback(
    () => setIsClearTargetsDialogOpen(false),
    [],
  );

  const handleDeleteTarget = useCallback(
    (targetId: string) => {
      if (targets.length <= 2) {
        setIsGroupSelectionMode(false);
      }
      deleteTarget(targetId);
    },
    [deleteTarget, targets.length],
  );

  return (
    <div
      className="map-shell"
      data-group-selection={isGroupSelectionMode}
      data-theme={theme}
    >
      <div ref={mapContainerRef} className="map-container" />
      <div className="map-toolbar">
        <TargetPanelToggle
          activeTargetType={activeTargetType}
          isOpen={isTargetPanelOpen}
          isPlacingTarget={isPlacingTarget}
          onClick={() => setIsTargetPanelOpen((isOpen) => !isOpen)}
          targetCount={targets.length}
        />
        {targets.length > 1 && (
          <TargetGroupSelectionToggle
            isActive={isGroupSelectionMode}
            onToggle={toggleGroupSelectionMode}
            selectedCount={selectedTargetIds.length}
          />
        )}
        <ThemeToggle theme={theme} onToggle={toggleTheme} />
      </div>
      {isGroupSelectionMode && (
        <div className="target-selection-hint" role="status">
          <strong>
            {selectedTargetIds.length > 0
              ? `Обрано: ${selectedTargetIds.length}`
              : "Групове виділення"}
          </strong>
          <span>
            {selectedTargetIds.length > 0
              ? "Потягніть будь-яку обрану ціль, щоб перемістити групу"
              : "Торкніться цілей або обведіть їх рамкою"}
          </span>
        </div>
      )}
      {isTargetPanelOpen && (
        <TargetPanel
          activeTargetType={activeTargetType}
          direction={currentDirection}
          isGroupSelectionMode={isGroupSelectionMode}
          isPlacingTarget={isPlacingTarget}
          onClear={requestClearTargets}
          onDelete={handleDeleteTarget}
          onDirectionChange={setTargetDirection}
          onSelect={handlePanelTargetSelect}
          onTargetTypeToggle={handleTargetTypeToggle}
          selectedTargetId={selectedTargetId}
          selectedTargetIds={selectedTargetIds}
          targets={targets}
        />
      )}
      {isClearTargetsDialogOpen && (
        <ClearTargetsDialog
          onCancel={cancelClearTargets}
          onConfirm={handleClearTargets}
          targetCount={targets.length}
        />
      )}
      <MapLoadingIndicator isVisible={isMapLoading} />
    </div>
  );
};
