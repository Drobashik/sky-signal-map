import {
  FullscreenControl,
  NavigationControl,
  ScaleControl,
  Map,
} from "maplibre-gl";
import { useEffect, useRef } from "react";
import { mapOptions } from "../config";

export const useMap = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = new Map({
      container: mapContainerRef.current,
      ...mapOptions,
    });

    map.addControl(new NavigationControl(), "top-right");
    map.addControl(new FullscreenControl(), "top-right");
    map.addControl(new ScaleControl({ unit: "metric" }), "bottom-left");

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return {
    mapContainerRef,
  };
};
