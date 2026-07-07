import {
  FullscreenControl,
  NavigationControl,
  ScaleControl,
  Map,
} from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { mapOptions } from "../config";
import { setupUkraineMapLayers } from "../layers";

export const useMap = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const [isMapLoading, setIsMapLoading] = useState(true);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    let loadingClearTimeout: ReturnType<typeof window.setTimeout> | undefined;

    const map = new Map({
      container: mapContainerRef.current,
      ...mapOptions,
    });
    const showLoading = () => {
      if (loadingClearTimeout) {
        window.clearTimeout(loadingClearTimeout);
      }
      setIsMapLoading(true);
    };
    const hideLoadingSoon = () => {
      if (loadingClearTimeout) {
        window.clearTimeout(loadingClearTimeout);
      }
      loadingClearTimeout = window.setTimeout(() => {
        setIsMapLoading(false);
      }, 220);
    };

    map.addControl(new NavigationControl(), "top-right");
    map.addControl(new FullscreenControl(), "top-right");
    map.addControl(new ScaleControl({ unit: "metric" }), "bottom-left");
    map.on("dataloading", showLoading);
    map.on("sourcedataloading", showLoading);
    map.on("styledataloading", showLoading);
    map.on("idle", hideLoadingSoon);
    map.on("webglcontextlost", (event) => {
      event.originalEvent.preventDefault();
      showLoading();
    });
    map.on("webglcontextrestored", () => {
      map.resize();
      map.triggerRepaint();
      hideLoadingSoon();
    });
    map.once("load", () => {
      setupUkraineMapLayers(map).catch((error: unknown) => {
        console.error("Unable to set up Ukraine map layers", error);
      }).finally(() => {
        hideLoadingSoon();
      });
    });

    mapRef.current = map;

    return () => {
      if (loadingClearTimeout) {
        window.clearTimeout(loadingClearTimeout);
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return {
    isMapLoading,
    mapContainerRef,
  };
};
