import "./TargetPanelToggle.css";
import type { CSSProperties, PointerEventHandler } from "react";
import type { TargetTypeId } from "../../model/airTarget";
import { TARGET_TYPES } from "../../model/targetCatalog";
import { TargetTypeIcon } from "../TargetIcons/TargetIcons";

type TargetPanelToggleProps = {
  activeTargetType: TargetTypeId;
  isOpen: boolean;
  isPlacingTarget: boolean;
  onClick: () => void;
  onPointerDownCapture: PointerEventHandler<HTMLButtonElement>;
  targetCount: number;
};

export const TargetPanelToggle = ({
  activeTargetType,
  isOpen,
  isPlacingTarget,
  onClick,
  onPointerDownCapture,
  targetCount,
}: TargetPanelToggleProps) => (
  <button
    className="target-panel-toggle"
    data-active={isPlacingTarget}
    data-open={isOpen}
    type="button"
    aria-controls="target-panel"
    aria-expanded={isOpen}
    onPointerDownCapture={onPointerDownCapture}
    onClick={onClick}
  >
    <span
      className="target-panel-toggle__icon"
      style={
        {
          "--target-color-dark": TARGET_TYPES[activeTargetType].color,
          "--target-color-light": TARGET_TYPES[activeTargetType].lightColor,
        } as CSSProperties
      }
    >
      <TargetTypeIcon type={activeTargetType} />
    </span>
    <span>{isOpen ? "Сховати" : "Цілі"}</span>
    {targetCount > 0 && (
      <span className="target-panel-toggle__count">{targetCount}</span>
    )}
  </button>
);
