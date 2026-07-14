import "../../styles/mapTheme.css";
import "./MapView.css";
import "./MapLibreControls.css";
import { useCallback, useState, type PointerEvent } from "react";
import { useAirTargets } from "../../hooks/useAirTargets";
import { useMapLibre } from "../../hooks/useMapLibre";
import { localTargetStorage } from "../../services/targetStorage";
import { MapLoadingIndicator } from "../MapLoadingIndicator/MapLoadingIndicator";
import { TargetPanel } from "../TargetPanel/TargetPanel";
import { TargetPanelToggle } from "../TargetPanelToggle/TargetPanelToggle";

export const MapView = () => {
  const [isTargetPanelOpen, setIsTargetPanelOpen] = useState(false);
  const openTargetPanel = useCallback(() => setIsTargetPanelOpen(true), []);
  const {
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
  } = useAirTargets({
    storage: localTargetStorage,
    onTargetSelect: openTargetPanel,
  });
  const { isMapLoading, mapContainerRef } = useMapLibre({
    activeTargetType,
    currentDirection,
    isPlacingTarget,
    onTargetAdd: addTargetAt,
    onTargetSelect: selectTarget,
    selectedTargetId,
    targets,
  });

  const clearMapSelectionFromInterface = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      const target = event.target;

      if (!(target instanceof Element)) return;
      if (target.closest("[data-keep-map-selection='true']")) return;

      selectTarget(null);
    },
    [selectTarget],
  );

  return (
    <div className="map-shell">
      <div ref={mapContainerRef} className="map-container" />
      <TargetPanelToggle
        activeTargetType={activeTargetType}
        isOpen={isTargetPanelOpen}
        isPlacingTarget={isPlacingTarget}
        onClick={() => setIsTargetPanelOpen((isOpen) => !isOpen)}
        onPointerDownCapture={clearMapSelectionFromInterface}
        targetCount={targets.length}
      />
      {isTargetPanelOpen && (
        <TargetPanel
          activeTargetType={activeTargetType}
          direction={currentDirection}
          isPlacingTarget={isPlacingTarget}
          onClear={clearTargets}
          onDelete={deleteTarget}
          onDirectionChange={setTargetDirection}
          onPointerDownCapture={clearMapSelectionFromInterface}
          onSelect={selectTarget}
          onTargetTypeToggle={toggleTargetPlacement}
          selectedTargetId={selectedTargetId}
          targets={targets}
        />
      )}
      <MapLoadingIndicator isVisible={isMapLoading} />
    </div>
  );
};
