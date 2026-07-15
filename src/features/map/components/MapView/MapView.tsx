import "../../styles/mapTheme.css";
import "./MapView.css";
import "./MapLibreControls.css";
import { useCallback, useState } from "react";
import type { AirTarget } from "../../model/airTarget";
import { useAirTargets } from "../../hooks/useAirTargets";
import { useMapLibre } from "../../hooks/useMapLibre";
import { useMapTheme } from "../../hooks/useMapTheme";
import { localTargetStorage } from "../../services/targetStorage";
import { localThemeStorage } from "../../services/themeStorage";
import { ClearTargetsDialog } from "../ClearTargetsDialog/ClearTargetsDialog";
import { MapLoadingIndicator } from "../MapLoadingIndicator/MapLoadingIndicator";
import { MobileTargetQuickActions } from "../MobileTargetQuickActions/MobileTargetQuickActions";
import { TargetPanel } from "../TargetPanel/TargetPanel";
import { TargetPanelToggle } from "../TargetPanelToggle/TargetPanelToggle";
import { TargetGroupSelectionToggle } from "../TargetGroupSelectionToggle/TargetGroupSelectionToggle";
import { ThemeToggle } from "../ThemeToggle/ThemeToggle";
import { PublicationModeToggle } from "../../publication/components/PublicationModeToggle/PublicationModeToggle";
import { PublicationOverlay } from "../../publication/components/PublicationOverlay/PublicationOverlay";

export const MapView = () => {
  const [isClearTargetsDialogOpen, setIsClearTargetsDialogOpen] =
    useState(false);
  const [isTargetPanelOpen, setIsTargetPanelOpen] = useState(false);
  const [isGroupSelectionMode, setIsGroupSelectionMode] = useState(false);
  const [isPublicationMode, setIsPublicationMode] = useState(false);
  const [publicationTargets, setPublicationTargets] = useState<AirTarget[]>([]);
  const revealSelectedTarget = useCallback(() => {
    if (window.matchMedia("(width <= 820px)").matches) return;
    setIsTargetPanelOpen(true);
  }, []);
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
    onTargetSelect: revealSelectedTarget,
  });
  const handlePublicationTargetsChange = useCallback(
    (visibleTargets: readonly AirTarget[]) => {
      setPublicationTargets([...visibleTargets]);
    },
    [],
  );
  const {
    getVisibleTargets,
    isMapLoading,
    mapContainerRef,
    zoomIn,
    zoomOut,
  } = useMapLibre({
    activeTargetType,
    currentDirection,
    isGroupSelectionMode,
    isPlacingTarget,
    isPublicationMode,
    onPublicationTargetsChange: handlePublicationTargetsChange,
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
      if (window.matchMedia("(width <= 820px)").matches) {
        setIsTargetPanelOpen(false);
      }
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

  const activatePublicationMode = useCallback(() => {
    setIsClearTargetsDialogOpen(false);
    setIsGroupSelectionMode(false);
    setIsTargetPanelOpen(false);
    stopTargetPlacement();
    setPublicationTargets(getVisibleTargets());
    setIsPublicationMode(true);
  }, [getVisibleTargets, stopTargetPlacement]);

  const exitPublicationMode = useCallback(() => {
    setIsPublicationMode(false);
    setPublicationTargets([]);
  }, []);

  return (
    <div
      className="map-shell"
      data-group-selection={isGroupSelectionMode}
      data-publication-mode={isPublicationMode}
      data-theme={theme}
    >
      <div ref={mapContainerRef} className="map-container" />
      {!isPublicationMode && (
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
          {targets.length > 0 && (
            <PublicationModeToggle onActivate={activatePublicationMode} />
          )}
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
        </div>
      )}
      {!isPublicationMode && isGroupSelectionMode && (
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
      {!isPublicationMode &&
        !isGroupSelectionMode &&
        !isTargetPanelOpen &&
        (isPlacingTarget || selectedTargetId) && (
        <MobileTargetQuickActions
          direction={currentDirection}
          onChange={setTargetDirection}
          onDelete={
            selectedTargetId
              ? () => handleDeleteTarget(selectedTargetId)
              : undefined
          }
        />
      )}
      {!isPublicationMode && isTargetPanelOpen && (
        <TargetPanel
          activeTargetType={activeTargetType}
          direction={currentDirection}
          isGroupSelectionMode={isGroupSelectionMode}
          isPlacingTarget={isPlacingTarget}
          onClear={requestClearTargets}
          onClose={() => setIsTargetPanelOpen(false)}
          onDelete={handleDeleteTarget}
          onDirectionChange={setTargetDirection}
          onSelect={handlePanelTargetSelect}
          onTargetTypeToggle={handleTargetTypeToggle}
          selectedTargetId={selectedTargetId}
          selectedTargetIds={selectedTargetIds}
          targets={targets}
        />
      )}
      {!isPublicationMode && isClearTargetsDialogOpen && (
        <ClearTargetsDialog
          onCancel={cancelClearTargets}
          onConfirm={handleClearTargets}
          targetCount={targets.length}
        />
      )}
      {isPublicationMode && (
        <PublicationOverlay
          onExit={exitPublicationMode}
          onZoomIn={zoomIn}
          onZoomOut={zoomOut}
          targets={publicationTargets}
        />
      )}
      {!isPublicationMode && <MapLoadingIndicator isVisible={isMapLoading} />}
    </div>
  );
};
