import {
  FullscreenControl,
  NavigationControl,
  ScaleControl,
  type Map,
  type MapContextEvent,
} from "maplibre-gl";

type LoadingChangeHandler = (isLoading: boolean) => void;

export type MapLifecycle = {
  hideLoadingSoon: () => void;
  dispose: () => void;
};

const collapseAttributionControl = (map: Map) => {
  const attributionControl = map
    .getContainer()
    .querySelector<HTMLDetailsElement>(
      ".maplibregl-ctrl-attrib.maplibregl-compact",
    );

  if (!attributionControl) return false;

  attributionControl.classList.remove("maplibregl-compact-show");
  attributionControl.setAttribute("open", "");
  return true;
};

export const initializeMapLifecycle = (
  map: Map,
  onLoadingChange: LoadingChangeHandler,
): MapLifecycle => {
  let attributionFrame: number | undefined;
  let loadingTimeout: ReturnType<typeof window.setTimeout> | undefined;
  let isAttributionCollapsed = false;

  const showLoading = () => {
    if (loadingTimeout) window.clearTimeout(loadingTimeout);
    onLoadingChange(true);
  };

  const hideLoadingSoon = () => {
    if (loadingTimeout) window.clearTimeout(loadingTimeout);
    loadingTimeout = window.setTimeout(() => onLoadingChange(false), 220);
  };

  const collapseAttribution = () => {
    if (isAttributionCollapsed) return;
    if (attributionFrame) window.cancelAnimationFrame(attributionFrame);

    attributionFrame = window.requestAnimationFrame(() => {
      isAttributionCollapsed = collapseAttributionControl(map);
    });
  };

  const handleContextLost = (event: MapContextEvent) => {
    event.originalEvent.preventDefault();
    showLoading();
  };

  const handleContextRestored = () => {
    map.resize();
    map.triggerRepaint();
    hideLoadingSoon();
  };

  map.addControl(new NavigationControl(), "top-right");
  map.addControl(new FullscreenControl(), "top-right");
  map.addControl(new ScaleControl({ unit: "metric" }), "bottom-left");
  collapseAttribution();

  map.on("dataloading", showLoading);
  map.on("sourcedataloading", showLoading);
  map.on("styledataloading", showLoading);
  map.on("styledata", collapseAttribution);
  map.on("sourcedata", collapseAttribution);
  map.on("idle", hideLoadingSoon);
  map.on("webglcontextlost", handleContextLost);
  map.on("webglcontextrestored", handleContextRestored);

  return {
    hideLoadingSoon,
    dispose: () => {
      if (attributionFrame) window.cancelAnimationFrame(attributionFrame);
      if (loadingTimeout) window.clearTimeout(loadingTimeout);

      map.off("dataloading", showLoading);
      map.off("sourcedataloading", showLoading);
      map.off("styledataloading", showLoading);
      map.off("styledata", collapseAttribution);
      map.off("sourcedata", collapseAttribution);
      map.off("idle", hideLoadingSoon);
      map.off("webglcontextlost", handleContextLost);
      map.off("webglcontextrestored", handleContextRestored);
    },
  };
};
