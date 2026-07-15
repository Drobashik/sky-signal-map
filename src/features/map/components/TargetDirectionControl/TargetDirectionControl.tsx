import "./TargetDirectionControl.css";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import { useRef } from "react";
import { normalizeDirection } from "../../model/airTarget";

type TargetDirectionControlProps = {
  direction: number;
  onChange: (direction: number) => void;
};

const getPointerDirection = (
  element: HTMLElement,
  clientX: number,
  clientY: number,
) => {
  const bounds = element.getBoundingClientRect();
  const horizontalOffset = clientX - (bounds.left + bounds.width / 2);
  const verticalOffset = bounds.top + bounds.height / 2 - clientY;
  const angle = (Math.atan2(horizontalOffset, verticalOffset) * 180) / Math.PI;

  return normalizeDirection(angle);
};

const DirectionArrow = ({ direction }: { direction: number }) => (
  <svg
    aria-hidden="true"
    className="target-compass__needle"
    viewBox="0 0 100 100"
    style={{ transform: `rotate(${direction}deg)` }}
  >
    <path
      className="target-compass__arrow-shadow"
      d="M50 8 68 37 57 34v20H43V34l-11 3Z"
    />
    <path
      className="target-compass__arrow"
      d="M50 8 68 37 57 34v20H43V34l-11 3Z"
    />
    <path className="target-compass__tail" d="M50 54v28" />
    <circle className="target-compass__hub-ring" cx="50" cy="54" r="10" />
    <circle className="target-compass__hub" cx="50" cy="54" r="5" />
  </svg>
);

export const TargetDirectionControl = ({
  direction,
  onChange,
}: TargetDirectionControlProps) => {
  const activePointerIdRef = useRef<number | null>(null);

  const updateFromPointer = (
    event: ReactPointerEvent<HTMLDivElement>,
  ) => {
    onChange(
      getPointerDirection(event.currentTarget, event.clientX, event.clientY),
    );
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.preventDefault();
    activePointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    updateFromPointer(event);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== event.pointerId) return;
    updateFromPointer(event);
    activePointerIdRef.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 15 : 5;
    let nextDirection: number | undefined;

    switch (event.key) {
      case "ArrowUp":
      case "ArrowRight":
        nextDirection = direction + step;
        break;
      case "ArrowDown":
      case "ArrowLeft":
        nextDirection = direction - step;
        break;
      case "PageUp":
        nextDirection = direction + 45;
        break;
      case "PageDown":
        nextDirection = direction - 45;
        break;
      case "Home":
        nextDirection = 0;
        break;
      case "End":
        nextDirection = 359;
        break;
      default:
        return;
    }

    event.preventDefault();
    onChange(normalizeDirection(nextDirection));
  };

  return (
    <div className="target-direction" data-keep-map-selection="true">
      <div className="target-direction__header">
        <div>
          <span>Напрямок руху</span>
          <small>Торкніться кола або потягніть стрілку</small>
        </div>
        <strong>{direction}°</strong>
      </div>

      <div className="target-direction__body">
        <div
          aria-label="Напрямок руху"
          aria-valuemax={359}
          aria-valuemin={0}
          aria-valuenow={direction}
          aria-valuetext={`${direction} градусів`}
          className="target-compass"
          role="slider"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          onPointerCancel={(event) => {
            if (activePointerIdRef.current === event.pointerId) {
              activePointerIdRef.current = null;
            }

            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }
          }}
          onPointerDown={handlePointerDown}
          onLostPointerCapture={(event) => {
            if (activePointerIdRef.current === event.pointerId) {
              activePointerIdRef.current = null;
            }
          }}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <span className="target-compass__cardinal target-compass__cardinal--north">
            Пн
          </span>
          <span className="target-compass__cardinal target-compass__cardinal--east">
            Сх
          </span>
          <span className="target-compass__cardinal target-compass__cardinal--south">
            Пд
          </span>
          <span className="target-compass__cardinal target-compass__cardinal--west">
            Зх
          </span>
          <DirectionArrow direction={direction} />
        </div>
      </div>
    </div>
  );
};
