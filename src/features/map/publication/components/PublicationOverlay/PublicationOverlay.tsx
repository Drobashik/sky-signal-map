import "./PublicationOverlay.css";
import { useEffect, useState, type CSSProperties } from "react";
import type { AirTarget } from "../../../model/airTarget";
import { TARGET_TYPES } from "../../../model/targetCatalog";
import { TargetTypeIcon } from "../../../components/TargetIcons/TargetIcons";
import { usePublicationSummary } from "../../hooks/usePublicationSummary";
import type {
  PublicationLocationSummary,
  PublicationTargetCount,
} from "../../model/publicationSummary";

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

const LocationRow = ({
  location,
}: {
  location: PublicationLocationSummary;
}) => (
  <li>
    <div>
      <span>{location.name}</span>
      <strong>{location.total}</strong>
    </div>
    <p>
      {location.counts.map((count) => (
        <span key={count.type}>
          {TARGET_TYPES[count.type].label} {count.count}
        </span>
      ))}
    </p>
  </li>
);

const LocationSection = ({
  emptyText,
  locations,
  title,
}: {
  emptyText: string;
  locations: readonly PublicationLocationSummary[];
  title: string;
}) => (
  <section className="publication-locations">
    <h3>{title}</h3>
    {locations.length > 0 ? (
      <ul>
        {locations.slice(0, 4).map((location) => (
          <LocationRow key={location.name} location={location} />
        ))}
      </ul>
    ) : (
      <p className="publication-locations__empty">{emptyText}</p>
    )}
  </section>
);

export const PublicationOverlay = ({
  onExit,
  onZoomIn,
  onZoomOut,
  targets,
}: PublicationOverlayProps) => {
  const { isLoading, summary } = usePublicationSummary(targets);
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
    if (isLoading || !areControlsVisible) return;

    const timeoutId = window.setTimeout(
      () => setAreControlsVisible(false),
      3200
    );
    return () => window.clearTimeout(timeoutId);
  }, [areControlsVisible, isLoading]);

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

        <aside className="publication-summary">
          <div className="publication-summary__header">
            <span>Оперативна картина</span>
            <strong>{summary.total}</strong>
          </div>
          {isLoading ? (
            <p className="publication-summary__loading">Визначаємо області…</p>
          ) : summary.total > 0 ? (
            <div className="publication-summary__locations">
              <LocationSection
                emptyText="Області не визначено"
                locations={summary.regions}
                title="За областями"
              />
            </div>
          ) : (
            <p className="publication-summary__loading">
              У поточному кадрі немає цілей
            </p>
          )}
        </aside>
      </div>

      <div
        className="publication-controls"
        data-visible={areControlsVisible || isLoading}
      >
        <span>
          {isLoading
            ? "Готуємо підсумок…"
            : "Рухайте й масштабуйте карту. Керування сховається автоматично."}
        </span>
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
