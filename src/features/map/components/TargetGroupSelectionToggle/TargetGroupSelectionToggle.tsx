import "./TargetGroupSelectionToggle.css";

type TargetGroupSelectionToggleProps = {
  isActive: boolean;
  onToggle: () => void;
  selectedCount: number;
};

const GroupSelectionIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M8 21H4a1 1 0 0 1-1-1v-4M16 21h4a1 1 0 0 0 1-1v-4" />
    <circle cx="9" cy="10" r="3" />
    <circle cx="15" cy="14" r="3" />
  </svg>
);

export const TargetGroupSelectionToggle = ({
  isActive,
  onToggle,
  selectedCount,
}: TargetGroupSelectionToggleProps) => (
  <button
    className="target-group-selection-toggle"
    data-active={isActive}
    type="button"
    aria-label={
      isActive
        ? "Завершити групове виділення"
        : "Увімкнути групове виділення"
    }
    aria-pressed={isActive}
    title={
      isActive
        ? "Завершити групове виділення"
        : "Виділити декілька цілей"
    }
    onClick={onToggle}
  >
    <span className="target-group-selection-toggle__icon">
      <GroupSelectionIcon />
    </span>
    <span>{isActive ? "Готово" : "Група"}</span>
    {selectedCount > 0 && (
      <span className="target-group-selection-toggle__count">
        {selectedCount}
      </span>
    )}
  </button>
);
