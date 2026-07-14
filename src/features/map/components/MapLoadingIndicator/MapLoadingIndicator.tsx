import "./MapLoadingIndicator.css";

export const MapLoadingIndicator = ({ isVisible }: { isVisible: boolean }) => (
  <div
    className="map-loading-indicator"
    data-visible={isVisible}
    role="status"
    aria-live="polite"
  >
    <span className="map-loading-indicator__spinner" />
    <span>Завантаження карти</span>
  </div>
);
