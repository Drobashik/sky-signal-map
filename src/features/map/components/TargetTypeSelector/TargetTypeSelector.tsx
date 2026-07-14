import "./TargetTypeSelector.css";
import type { CSSProperties } from "react";
import type { TargetTypeId } from "../../model/airTarget";
import { TARGET_TYPE_OPTIONS } from "../../model/targetCatalog";
import { TargetTypeIcon } from "../TargetIcons/TargetIcons";

type TargetTypeSelectorProps = {
  activeTargetType: TargetTypeId;
  isPlacingTarget: boolean;
  onToggle: (targetType: TargetTypeId) => void;
};

export const TargetTypeSelector = ({
  activeTargetType,
  isPlacingTarget,
  onToggle,
}: TargetTypeSelectorProps) => (
  <div className="target-type-grid" role="group" aria-label="Тип цілі">
    {TARGET_TYPE_OPTIONS.map((targetType) => {
      const isActive =
        isPlacingTarget && activeTargetType === targetType.id;

      return (
        <button
          className="target-type-button"
          data-active={isActive}
          data-placing={isActive}
          data-type={targetType.id}
          key={targetType.id}
          style={
            {
              "--target-color-dark": targetType.color,
              "--target-color-light": targetType.lightColor,
            } as CSSProperties
          }
          type="button"
          aria-pressed={isActive}
          onClick={() => onToggle(targetType.id)}
        >
          <span className="target-type-icon">
            <TargetTypeIcon type={targetType.id} />
          </span>
          <span>{targetType.label}</span>
        </button>
      );
    })}
  </div>
);
