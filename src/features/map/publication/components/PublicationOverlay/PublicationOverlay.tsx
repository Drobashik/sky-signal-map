import "./PublicationOverlay.css";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { AirTarget } from "../../../model/airTarget";
import { TARGET_TYPES } from "../../../model/targetCatalog";
import { TargetTypeIcon } from "../../../components/TargetIcons/TargetIcons";
import type { PublicationTargetCount } from "../../model/publicationSummary";
import { createPublicationSummary } from "../../services/publicationSummary";

type PublicationOverlayProps = {
  onExit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  targets: readonly AirTarget[];
};

const WATERMARK_ITEMS = Array.from({ length: 12 }, (_, index) => index);

const formatTargetTotal = (total: number) => {
  const lastTwoDigits = total % 100;
  const lastDigit = total % 10;
  const noun =
    lastTwoDigits >= 11 && lastTwoDigits <= 14
      ? "цілей"
      : lastDigit === 1
      ? "ціль"
      : lastDigit >= 2 && lastDigit <= 4
      ? "цілі"
      : "цілей";

  return `${total} ${noun}`;
};

const TargetCount = ({ count }: { count: PublicationTargetCount }) => {
  const targetType = TARGET_TYPES[count.type];

  return (
    <span
      className="publication-target-count"
      style={
        {
          "--publication-color-dark": targetType.color,
          "--publication-color-light": targetType.lightColor,
        } as CSSProperties
      }
    >
      <span className="publication-target-count__icon">
        <TargetTypeIcon type={count.type} />
      </span>
      <span>{targetType.label}</span>
      <strong>{count.count}</strong>
    </span>
  );
};

export const PublicationOverlay = ({
  onExit,
  onZoomIn,
  onZoomOut,
  targets,
}: PublicationOverlayProps) => {
  const summary = useMemo(
    () => createPublicationSummary(targets),
    [targets],
  );
  const [areControlsVisible, setAreControlsVisible] = useState(true);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onExit();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onExit]);

  useEffect(() => {
    const revealControls = () => setAreControlsVisible(true);

    window.addEventListener("pointerdown", revealControls, true);
    window.addEventListener("wheel", revealControls, {
      capture: true,
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", revealControls, true);
      window.removeEventListener("wheel", revealControls, true);
    };
  }, []);

  useEffect(() => {
    if (!areControlsVisible) return;

    const timeoutId = window.setTimeout(
      () => setAreControlsVisible(false),
      3200
    );
    return () => window.clearTimeout(timeoutId);
  }, [areControlsVisible]);

  return (
    <div className="publication-overlay" aria-label="Режим публікації">
      <div className="publication-watermark" aria-hidden="true">
        {WATERMARK_ITEMS.map((item) => (
          <span key={item}>єРадар</span>
        ))}
      </div>

      <div className="publication-bottom-stack">
        <section className="publication-legend">
          <div className="publication-legend__header">
            <span>Умовні позначення</span>
            <strong>{formatTargetTotal(summary.total)}</strong>
          </div>
          <div className="publication-legend__types">
            {summary.targetCounts.map((count) => (
              <TargetCount count={count} key={count.type} />
            ))}
          </div>
          <p className="publication-disclaimer">
            Розташування та напрямки орієнтовні. Дані додаються вручну для
            ситуаційної обізнаності. Слідкуйте за офіційними повідомленнями.
          </p>
        </section>

      </div>

      <div
        className="publication-controls"
        data-visible={areControlsVisible}
      >
        <span>Рухайте й масштабуйте карту. Керування сховається автоматично.</span>
        <div className="publication-controls__actions">
          <div className="publication-controls__zoom">
            <button
              aria-label="Зменшити масштаб"
              type="button"
              onClick={onZoomOut}
            >
              −
            </button>
            <button
              aria-label="Збільшити масштаб"
              type="button"
              onClick={onZoomIn}
            >
              +
            </button>
          </div>
          <button
            className="publication-controls__exit"
            type="button"
            onClick={onExit}
          >
            Завершити
          </button>
        </div>
      </div>
    </div>
  );
};
