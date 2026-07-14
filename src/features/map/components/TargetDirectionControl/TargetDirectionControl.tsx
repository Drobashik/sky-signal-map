import "./TargetDirectionControl.css";

const DIRECTION_PRESETS = [
  { label: "Пн", value: 0 },
  { label: "Сх", value: 90 },
  { label: "Пд", value: 180 },
  { label: "Зх", value: 270 },
];

type TargetDirectionControlProps = {
  direction: number;
  onChange: (direction: number) => void;
};

export const TargetDirectionControl = ({
  direction,
  onChange,
}: TargetDirectionControlProps) => (
  <div className="target-direction" data-keep-map-selection="true">
    <div className="target-direction__header">
      <span>Напрямок</span>
      <strong>{direction}°</strong>
    </div>
    <div className="target-direction__body">
      <div className="target-compass" aria-hidden="true">
        <span
          className="target-compass__needle"
          style={{ transform: `rotate(${direction}deg)` }}
        />
      </div>
      <input
        aria-label="Напрямок руху"
        className="target-direction__slider"
        max="359"
        min="0"
        step="1"
        type="range"
        value={direction}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
    <div className="target-direction__presets">
      {DIRECTION_PRESETS.map((preset) => (
        <button
          aria-pressed={direction === preset.value}
          data-active={direction === preset.value}
          key={preset.value}
          type="button"
          onClick={() => onChange(preset.value)}
        >
          {preset.label}
        </button>
      ))}
    </div>
  </div>
);
