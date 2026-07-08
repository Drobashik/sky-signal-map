import './styles/MapView.css';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { useMap } from './hooks/useMap';
import { TARGET_ICON_SHAPES } from './targetIconPaths';
import { TARGET_TYPES, TARGET_TYPE_OPTIONS, type TargetTypeId } from './targetTypes';

const DIRECTION_PRESETS = [
  { label: "Пн", value: 0 },
  { label: "Сх", value: 90 },
  { label: "Пд", value: 180 },
  { label: "Зх", value: 270 },
];

const TargetTypeIcon = ({ type }: { type: TargetTypeId }) => {
  const iconShape = TARGET_ICON_SHAPES[type];

  return (
    <svg aria-hidden="true" viewBox={iconShape.viewBox}>
      <path d={iconShape.path} fillRule={iconShape.fillRule} />
    </svg>
  );
};

const TrashIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M3 6h18" />
    <path d="M8 6V4.5A1.5 1.5 0 0 1 9.5 3h5A1.5 1.5 0 0 1 16 4.5V6" />
    <path d="m19 6-.8 13.1A2 2 0 0 1 16.2 21H7.8a2 2 0 0 1-2-1.9L5 6" />
    <path d="M10 11v6" />
    <path d="M14 11v6" />
  </svg>
);

export const MapView = () => {
  const [isTargetPanelOpen, setIsTargetPanelOpen] = useState(false);
  const targetListButtonRefs = useRef(new Map<string, HTMLButtonElement>());
  const openTargetPanel = useCallback(() => {
    setIsTargetPanelOpen(true);
  }, []);
  const {
    activeTargetType,
    clearTargets,
    currentDirection,
    deleteTarget,
    isPlacingTarget,
    isMapLoading,
    mapContainerRef,
    selectTarget,
    selectTargetType,
    selectedTargetId,
    setIsPlacingTarget,
    setTargetDirection,
    targets,
  } = useMap({ onTargetSelect: openTargetPanel });
  const getTargetTypeButtonState = (targetTypeId: TargetTypeId) => {
    return isPlacingTarget && activeTargetType === targetTypeId;
  };
  const toggleTargetType = (targetTypeId: TargetTypeId) => {
    const isSameActiveType = activeTargetType === targetTypeId;

    selectTargetType(targetTypeId);
    setIsPlacingTarget(!(isSameActiveType && isPlacingTarget));
  };
  const clearMapSelectionFromInterface = (event: PointerEvent<HTMLElement>) => {
    const target = event.target;

    if (!(target instanceof Element)) return;
    if (target.closest("[data-keep-map-selection='true']")) return;

    selectTarget(null);
  };
  const toggleTargetSelection = (targetId: string) => {
    selectTarget(selectedTargetId === targetId ? null : targetId);
  };

  useEffect(() => {
    if (!selectedTargetId || !isTargetPanelOpen) return;

    const frameId = window.requestAnimationFrame(() => {
      const selectedTargetButton = targetListButtonRefs.current.get(selectedTargetId);

      if (!selectedTargetButton) return;

      selectedTargetButton.scrollIntoView({
        behavior: "smooth",
        block: "nearest",
        inline: "nearest",
      });
      selectedTargetButton.focus({ preventScroll: true });
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [isTargetPanelOpen, selectedTargetId, targets.length]);

  return (
    <div className="map-shell">
      <div ref={mapContainerRef} className="map-container" />
      <button
        className="target-panel-toggle"
        data-active={isPlacingTarget}
        data-open={isTargetPanelOpen}
        type="button"
        aria-controls="target-panel"
        aria-expanded={isTargetPanelOpen}
        onPointerDownCapture={clearMapSelectionFromInterface}
        onClick={() => setIsTargetPanelOpen((isOpen) => !isOpen)}
      >
        <span
          className="target-panel-toggle__icon"
          style={{ color: TARGET_TYPES[activeTargetType].color }}
        >
          <TargetTypeIcon type={activeTargetType} />
        </span>
        <span>{isTargetPanelOpen ? "Сховати" : "Цілі"}</span>
        {targets.length > 0 && (
          <span className="target-panel-toggle__count">{targets.length}</span>
        )}
      </button>

      {isTargetPanelOpen && (
      <section
        id="target-panel"
        className="target-panel"
        data-has-targets={targets.length > 0}
        aria-label="Керування цілями"
        onPointerDownCapture={clearMapSelectionFromInterface}
      >
        <div className="target-panel__header">
          <div>
            <span className="target-panel__eyebrow">Повітряні цілі</span>
            <strong>{targets.length}</strong>
          </div>
          {targets.length > 0 && (
            <button
              className="target-panel__clear"
              type="button"
              onClick={clearTargets}
            >
              Очистити
            </button>
          )}
        </div>

        <div className="target-type-grid" role="group" aria-label="Тип цілі">
          {TARGET_TYPE_OPTIONS.map((targetType) => (
            <button
              className="target-type-button"
              data-active={getTargetTypeButtonState(targetType.id)}
              data-placing={isPlacingTarget && activeTargetType === targetType.id}
              data-type={targetType.id}
              key={targetType.id}
              type="button"
              aria-pressed={getTargetTypeButtonState(targetType.id)}
              onClick={() => toggleTargetType(targetType.id)}
            >
              <span className="target-type-icon">
                <TargetTypeIcon type={targetType.id} />
              </span>
              <span>{targetType.label}</span>
            </button>
          ))}
        </div>

        <div className="target-direction" data-keep-map-selection="true">
          <div className="target-direction__header">
            <span>Напрямок</span>
            <strong>{currentDirection}°</strong>
          </div>
          <div className="target-direction__body">
            <div className="target-compass" aria-hidden="true">
              <span
                className="target-compass__needle"
                style={{ transform: `rotate(${currentDirection}deg)` }}
              />
            </div>
            <input
              aria-label="Напрямок руху"
              className="target-direction__slider"
              max="359"
              min="0"
              step="1"
              type="range"
              value={currentDirection}
              onChange={(event) => setTargetDirection(Number(event.target.value))}
            />
          </div>
          <div className="target-direction__presets">
            {DIRECTION_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setTargetDirection(preset.value)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {targets.length > 0 && (
          <div className="target-list">
            {targets.map((target, index) => {
              const targetType = TARGET_TYPES[target.type];

              return (
                <div
                  className="target-list-item"
                  data-selected={selectedTargetId === target.id}
                  key={target.id}
                >
                  <button
                    className="target-list-item__select"
                    type="button"
                    aria-pressed={selectedTargetId === target.id}
                    data-keep-map-selection="true"
                    ref={(element) => {
                      if (element) {
                        targetListButtonRefs.current.set(target.id, element);
                      } else {
                        targetListButtonRefs.current.delete(target.id);
                      }
                    }}
                    onClick={() => toggleTargetSelection(target.id)}
                  >
                    <span
                      className="target-list-item__marker"
                      style={{
                        color: targetType.color,
                        transform: `rotate(${target.direction}deg)`,
                      }}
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
                    onClick={() => deleteTarget(target.id)}
                  >
                    <TrashIcon />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
      )}
      <div
        className="map-loading-indicator"
        data-visible={isMapLoading}
        role="status"
        aria-live="polite"
      >
        <span className="map-loading-indicator__spinner" />
        <span>Завантаження карти</span>
      </div>
    </div>
  );
}
