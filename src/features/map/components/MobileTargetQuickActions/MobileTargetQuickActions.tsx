import "./MobileTargetQuickActions.css";
import { TargetDirectionControl } from "../TargetDirectionControl/TargetDirectionControl";
import { TrashIcon } from "../TargetIcons/TargetIcons";

type MobileTargetQuickActionsProps = {
  direction: number;
  onChange: (direction: number) => void;
  onDelete?: () => void;
};

export const MobileTargetQuickActions = ({
  direction,
  onChange,
  onDelete,
}: MobileTargetQuickActionsProps) => (
  <aside
    className="mobile-target-quick-actions"
    aria-label="Швидкі дії з ціллю"
  >
    <TargetDirectionControl direction={direction} onChange={onChange} />
    {onDelete && (
      <button
        className="mobile-target-quick-actions__delete"
        type="button"
        aria-label="Видалити обрану ціль"
        onClick={onDelete}
      >
        <TrashIcon />
        <span>Видалити</span>
      </button>
    )}
  </aside>
);
