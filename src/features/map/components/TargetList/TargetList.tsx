import "./TargetList.css";
import { useEffect, useRef, type CSSProperties } from "react";
import type { AirTarget } from "../../model/airTarget";
import { TARGET_TYPES } from "../../model/targetCatalog";
import { TargetTypeIcon, TrashIcon } from "../TargetIcons/TargetIcons";

type TargetListProps = {
  onDelete: (targetId: string) => void;
  onSelect: (targetId: string | null) => void;
  selectedTargetId: string | null;
  targets: readonly AirTarget[];
};

export const TargetList = ({
  onDelete,
  onSelect,
  selectedTargetId,
  targets,
}: TargetListProps) => {
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());

  useEffect(() => {
    if (!selectedTargetId) return;

    const frameId = window.requestAnimationFrame(() => {
      const selectedButton = buttonRefs.current.get(selectedTargetId);
      if (!selectedButton) return;

      selectedButton.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
      selectedButton.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [selectedTargetId, targets.length]);

  return (
    <div className="target-list">
      {targets.map((target, index) => {
        const targetType = TARGET_TYPES[target.type];
        const isSelected = selectedTargetId === target.id;

        return (
          <div
            className="target-list-item"
            data-selected={isSelected}
            key={target.id}
          >
            <button
              className="target-list-item__select"
              type="button"
              aria-pressed={isSelected}
              data-keep-map-selection="true"
              ref={(element) => {
                if (element) buttonRefs.current.set(target.id, element);
                else buttonRefs.current.delete(target.id);
              }}
              onClick={() => onSelect(isSelected ? null : target.id)}
            >
              <span
                className="target-list-item__marker"
                style={{
                  "--target-color-dark": targetType.color,
                  "--target-color-light": targetType.lightColor,
                  transform: `rotate(${target.direction}deg)`,
                } as CSSProperties}
              >
                <TargetTypeIcon type={target.type} />
              </span>
              <span>
                <strong>{targetType.label}</strong>
                <small>#{index + 1} · {target.direction}°</small>
              </span>
            </button>
            <button
              className="target-list-item__delete"
              type="button"
              aria-label="Видалити ціль"
              onClick={() => onDelete(target.id)}
            >
              <TrashIcon />
            </button>
          </div>
        );
      })}
    </div>
  );
};
