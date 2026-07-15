import "./TargetPanel.css";
import type { CSSProperties } from "react";
import { useSwipeToClose } from "../../hooks/useSwipeToClose";
import type { AirTarget, TargetTypeId } from "../../model/airTarget";
import { TargetDirectionControl } from "../TargetDirectionControl/TargetDirectionControl";
import { TargetList } from "../TargetList/TargetList";
import { TargetTypeSelector } from "../TargetTypeSelector/TargetTypeSelector";

type TargetPanelProps = {
  activeTargetType: TargetTypeId;
  direction: number;
  isGroupSelectionMode: boolean;
  isPlacingTarget: boolean;
  onClear: () => void;
  onClose: () => void;
  onDelete: (targetId: string) => void;
  onDirectionChange: (direction: number) => void;
  onSelect: (targetId: string, shouldToggle: boolean) => void;
  onTargetTypeToggle: (targetType: TargetTypeId) => void;
  selectedTargetId: string | null;
  selectedTargetIds: readonly string[];
  targets: readonly AirTarget[];
};

export const TargetPanel = ({
  activeTargetType,
  direction,
  isGroupSelectionMode,
  isPlacingTarget,
  onClear,
  onClose,
  onDelete,
  onDirectionChange,
  onSelect,
  onTargetTypeToggle,
  selectedTargetId,
  selectedTargetIds,
  targets,
}: TargetPanelProps) => {
  const {
    dragOffset,
    handleClick,
    handleLostPointerCapture,
    handlePointerCancel,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    isDragging,
  } = useSwipeToClose({ onClose });

  return (
    <section
      id="target-panel"
      className="target-panel"
      data-dragging={isDragging}
      data-has-targets={targets.length > 0}
      aria-label="Керування цілями"
      style={
        {
          "--target-panel-drag-offset": `${dragOffset}px`,
        } as CSSProperties
      }
    >
      <button
        className="target-panel__drag-handle"
        type="button"
        aria-label="Закрити панель цілей"
        onClick={handleClick}
        onLostPointerCapture={handleLostPointerCapture}
        onPointerCancel={handlePointerCancel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <span aria-hidden="true" />
        <small>Потягніть вниз, щоб закрити</small>
      </button>

      <div className="target-panel__header">
        <div>
          <span className="target-panel__eyebrow">Повітряні цілі</span>
          <strong>{targets.length}</strong>
          {selectedTargetIds.length > 1 && (
            <span className="target-panel__selection-count">
              Обрано {selectedTargetIds.length}
            </span>
          )}
        </div>
        {targets.length > 0 && (
          <button
            className="target-panel__clear"
            type="button"
            onClick={onClear}
          >
            Очистити
          </button>
        )}
      </div>

      <TargetTypeSelector
        activeTargetType={activeTargetType}
        isPlacingTarget={isPlacingTarget}
        onToggle={onTargetTypeToggle}
      />
      <TargetDirectionControl
        direction={direction}
        onChange={onDirectionChange}
      />
      {targets.length > 0 && (
        <TargetList
          isGroupSelectionMode={isGroupSelectionMode}
          onDelete={onDelete}
          onSelect={onSelect}
          selectedTargetId={selectedTargetId}
          selectedTargetIds={selectedTargetIds}
          targets={targets}
        />
      )}
    </section>
  );
};
