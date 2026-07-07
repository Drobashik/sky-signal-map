import './styles/MapView.css';
import { useMap } from './hooks/useMap';

export const MapView = () => {
  const { isMapLoading, mapContainerRef } = useMap();

  return (
    <div className="map-shell">
      <div ref={mapContainerRef} className="map-container" />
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
