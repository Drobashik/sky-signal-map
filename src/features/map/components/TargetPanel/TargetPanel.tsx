import "./TargetPanel.css";
import type { PointerEventHandler } from "react";
import type { AirTarget, TargetTypeId } from "../../model/airTarget";
import { TargetDirectionControl } from "../TargetDirectionControl/TargetDirectionControl";
import { TargetList } from "../TargetList/TargetList";
import { TargetTypeSelector } from "../TargetTypeSelector/TargetTypeSelector";

type TargetPanelProps = {
  activeTargetType: TargetTypeId;
  direction: number;
  isPlacingTarget: boolean;
  onClear: () => void;
  onDelete: (targetId: string) => void;
  onDirectionChange: (direction: number) => void;
  onPointerDownCapture: PointerEventHandler<HTMLElement>;
  onSelect: (targetId: string | null) => void;
  onTargetTypeToggle: (targetType: TargetTypeId) => void;
  selectedTargetId: string | null;
  targets: readonly AirTarget[];
};

export const TargetPanel = ({
  activeTargetType,
  direction,
  isPlacingTarget,
  onClear,
  onDelete,
  onDirectionChange,
  onPointerDownCapture,
  onSelect,
  onTargetTypeToggle,
  selectedTargetId,
  targets,
}: TargetPanelProps) => (
  <section
    id="target-panel"
    className="target-panel"
    data-has-targets={targets.length > 0}
    aria-label="Керування цілями"
    onPointerDownCapture={onPointerDownCapture}
  >
    <div className="target-panel__header">
      <div>
        <span className="target-panel__eyebrow">Повітряні цілі</span>
        <strong>{targets.length}</strong>
      </div>
      {targets.length > 0 && (
        <button className="target-panel__clear" type="button" onClick={onClear}>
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
        onDelete={onDelete}
        onSelect={onSelect}
        selectedTargetId={selectedTargetId}
        targets={targets}
      />
    )}
  </section>
);
