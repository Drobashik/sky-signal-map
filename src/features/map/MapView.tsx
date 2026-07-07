import './styles/MapView.css';
import { useMap } from './hooks/useMap';

export const MapView = () => {
  const { mapContainerRef } = useMap();

  return <div ref={mapContainerRef} className="map-container" />;
}