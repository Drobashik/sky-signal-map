import { Map } from "maplibre-gl";
import {
  TARGET_TYPES,
  TARGET_TYPE_OPTIONS,
} from "../../../model/targetCatalog";
import type { MapThemeId } from "../../../model/mapTheme";
import { TARGET_ICON_SHAPES } from "../../../model/targetIconShapes";
import type { TargetTypeId } from "../../../model/airTarget";
import { getMapThemePalette } from "../mapThemeConfig";

type IconShape = TargetTypeId;

const ICON_SIZE = 256;
const ICON_RENDER_SCALE = 4;
const ICON_VIEWBOX_SIZE = 96;
const ICON_PIXEL_RATIO = 6.4;
const ICON_FIT_SIZE = 80;
const ICON_OUTLINE_WIDTH = 6;
const ICON_INNER_STROKE_WIDTH = 1.25;
const CURSOR_SIZE = 44;
const CURSOR_ICON_SIZE = 30;

const drawGlow = (
  context: CanvasRenderingContext2D,
  color: string,
  renderScale = 1,
) => {
  context.shadowColor = color;
  context.shadowBlur = 20 * renderScale;
  context.shadowOffsetX = 0;
  context.shadowOffsetY = 0;
};

type IconPathBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type IconPaint = {
  fill: string;
  glow: string;
  innerStroke: string;
  outline: string;
};

const drawSilhouettePath = (
  context: CanvasRenderingContext2D,
  path: string,
  bounds: IconPathBounds,
  paint: IconPaint,
  fillRule: CanvasFillRule = "nonzero",
) => {
  context.save();
  const scale = ICON_FIT_SIZE / Math.max(bounds.width, bounds.height);
  const translateX = (ICON_VIEWBOX_SIZE - bounds.width * scale) / 2;
  const translateY = (ICON_VIEWBOX_SIZE - bounds.height * scale) / 2;

  context.translate(translateX, translateY);
  context.scale(scale, scale);
  context.translate(-bounds.x, -bounds.y);
  context.lineJoin = "round";
  context.lineCap = "round";
  context.miterLimit = 1.5;

  const silhouette = new Path2D(path);

  drawGlow(context, paint.glow, ICON_RENDER_SCALE);
  context.lineWidth = ICON_OUTLINE_WIDTH / scale;
  context.strokeStyle = paint.outline;
  context.stroke(silhouette);

  context.shadowColor = "transparent";
  context.shadowBlur = 0;
  context.fillStyle = paint.fill;
  context.fill(silhouette, fillRule);

  context.lineWidth = ICON_INNER_STROKE_WIDTH / scale;
  context.strokeStyle = paint.innerStroke;
  context.stroke(silhouette);
  context.restore();
};

const drawIcon = (
  shape: IconShape,
  fill: string,
  haloColor: string,
  outline: string,
  innerStroke: string,
): ImageData => {
  const renderCanvas = document.createElement("canvas");
  renderCanvas.width = ICON_SIZE * ICON_RENDER_SCALE;
  renderCanvas.height = ICON_SIZE * ICON_RENDER_SCALE;

  const context = renderCanvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  context.clearRect(0, 0, renderCanvas.width, renderCanvas.height);
  context.scale(
    renderCanvas.width / ICON_VIEWBOX_SIZE,
    renderCanvas.height / ICON_VIEWBOX_SIZE,
  );

  const iconShape = TARGET_ICON_SHAPES[shape];
  drawSilhouettePath(
    context,
    iconShape.path,
    iconShape.bounds,
    { fill, glow: haloColor, innerStroke, outline },
    iconShape.fillRule,
  );

  const canvas = document.createElement("canvas");
  canvas.width = ICON_SIZE;
  canvas.height = ICON_SIZE;

  const outputContext = canvas.getContext("2d");
  if (!outputContext) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  outputContext.imageSmoothingEnabled = true;
  outputContext.imageSmoothingQuality = "high";
  outputContext.clearRect(0, 0, ICON_SIZE, ICON_SIZE);
  outputContext.drawImage(renderCanvas, 0, 0, ICON_SIZE, ICON_SIZE);

  return outputContext.getImageData(0, 0, ICON_SIZE, ICON_SIZE);
};

export const registerTargetIcons = (map: Map, theme: MapThemeId) => {
  const colors = getMapThemePalette(theme);

  TARGET_TYPE_OPTIONS.forEach((targetType) => {
    const fill = theme === "light" ? targetType.lightColor : targetType.color;
    const glow =
      theme === "light" ? targetType.lightHaloColor : targetType.haloColor;
    const icon = drawIcon(
      targetType.id,
      fill,
      glow,
      colors.targetIconOutline,
      colors.targetIconInnerStroke,
    );

    if (map.hasImage(targetType.mapIcon)) {
      map.removeImage(targetType.mapIcon);
    }

    map.addImage(
      targetType.mapIcon,
      icon,
      { pixelRatio: ICON_PIXEL_RATIO },
    );
  });
};

export const getTargetCursor = (
  targetTypeId: TargetTypeId,
  direction: number,
  theme: MapThemeId,
) => {
  const targetType = TARGET_TYPES[targetTypeId];
  const iconShape = TARGET_ICON_SHAPES[targetTypeId];
  const colors = getMapThemePalette(theme);
  const fill = theme === "light" ? targetType.lightColor : targetType.color;
  const accent =
    theme === "light" ? targetType.lightHaloColor : targetType.haloColor;
  const cursorIconSize = CURSOR_ICON_SIZE * targetType.mapScale;
  const cursorIconOffset = (CURSOR_SIZE - cursorIconSize) / 2;
  const fillRule = iconShape.fillRule
    ? ` fill-rule="${iconShape.fillRule}"`
    : "";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CURSOR_SIZE}" height="${CURSOR_SIZE}" viewBox="0 0 ${CURSOR_SIZE} ${CURSOR_SIZE}">
      <defs>
        <filter id="target-cursor-shadow" x="-45%" y="-45%" width="190%" height="190%">
          <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="${colors.targetCursorShadow}" flood-opacity="0.5"/>
        </filter>
      </defs>
      <circle
        cx="${CURSOR_SIZE / 2}"
        cy="${CURSOR_SIZE / 2}"
        r="18"
        fill="${colors.targetCursorSurface}"
        stroke="${colors.targetCursorRing}"
        stroke-width="1.5"
        filter="url(#target-cursor-shadow)"
      />
      <circle
        cx="${CURSOR_SIZE / 2}"
        cy="${CURSOR_SIZE / 2}"
        r="14.5"
        fill="none"
        stroke="${accent}"
        stroke-opacity="0.34"
        stroke-width="1"
      />
      <g transform="rotate(${direction} ${CURSOR_SIZE / 2} ${CURSOR_SIZE / 2})">
        <svg x="${cursorIconOffset}" y="${cursorIconOffset}" width="${cursorIconSize}" height="${cursorIconSize}" viewBox="${iconShape.viewBox}" preserveAspectRatio="xMidYMid meet">
          <path
            d="${iconShape.path}"
            ${fillRule}
            fill="${fill}"
            stroke="${colors.targetIconOutline}"
            stroke-width="2.2"
            stroke-linecap="round"
            stroke-linejoin="round"
            paint-order="stroke fill"
            vector-effect="non-scaling-stroke"
          />
        </svg>
      </g>
    </svg>
  `;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${CURSOR_SIZE / 2} ${CURSOR_SIZE / 2}, crosshair`;
};
