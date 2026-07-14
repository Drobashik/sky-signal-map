import { TARGET_ICON_SHAPES } from "../../model/targetIconShapes";
import type { TargetTypeId } from "../../model/airTarget";

export const TargetTypeIcon = ({ type }: { type: TargetTypeId }) => {
  const iconShape = TARGET_ICON_SHAPES[type];

  return (
    <svg aria-hidden="true" viewBox={iconShape.viewBox}>
      <path d={iconShape.path} fillRule={iconShape.fillRule} />
    </svg>
  );
};

export const TrashIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M3 6h18" />
    <path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6" />
    <path d="m19 6-.8 13.1A2 2 0 0 1 16.2 21H7.8a2 2 0 0 1-2-1.9L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);
