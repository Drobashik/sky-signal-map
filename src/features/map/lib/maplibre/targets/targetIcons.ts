import { Map } from "maplibre-gl";
import {
  TARGET_TYPES,
  TARGET_TYPE_OPTIONS,
} from "../../../model/targetCatalog";
import {
  JET_SHAHED_PATH_BOUNDS,
  JET_SHAHED_SILHOUETTE_PATH,
  SHAHED_PATH_BOUNDS,
  SHAHED_SILHOUETTE_PATH,
  TARGET_ICON_SHAPES,
} from "../../../model/targetIconShapes";
import type { TargetTypeId } from "../../../model/airTarget";

type IconShape = "shahed" | "jetShahed" | "recon" | "missile";

const ICON_SIZE = 192;
const ICON_RENDER_SCALE = 3;
const ICON_VIEWBOX_SIZE = 96;
const ICON_DRAW_SCALE = 1.65;
const ICON_DRAW_OFFSET = (ICON_SIZE - ICON_VIEWBOX_SIZE * ICON_DRAW_SCALE) / 2;
const ICON_PIXEL_RATIO = 4.8;
const ICON_FIT_SIZE = 88;
const CURSOR_SIZE = 36;
const CURSOR_ICON_SIZE = 32;
const CURSOR_ICON_OFFSET = (CURSOR_SIZE - CURSOR_ICON_SIZE) / 2;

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

const drawSilhouettePath = (
  context: CanvasRenderingContext2D,
  path: string,
  bounds: IconPathBounds,
  color: string,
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
  context.miterLimit = 2;
  context.lineWidth = 6.3 / scale;
  context.fillStyle = color;
  context.strokeStyle = "rgb(2 4 2 / 96%)";

  const silhouette = new Path2D(path);
  context.fill(silhouette, fillRule);
  context.stroke(silhouette);
  context.restore();
};

const drawShahed = (context: CanvasRenderingContext2D, color: string) => {
  drawSilhouettePath(
    context,
    SHAHED_SILHOUETTE_PATH,
    SHAHED_PATH_BOUNDS,
    color,
  );
};

const drawJetShahed = (context: CanvasRenderingContext2D, color: string) => {
  drawSilhouettePath(
    context,
    JET_SHAHED_SILHOUETTE_PATH,
    JET_SHAHED_PATH_BOUNDS,
    color,
    "evenodd",
  );
};

const drawRecon = (context: CanvasRenderingContext2D, color: string) => {
  context.beginPath();
  context.moveTo(48, 11);
  context.lineTo(59, 42);
  context.lineTo(86, 50);
  context.lineTo(59, 58);
  context.lineTo(48, 84);
  context.lineTo(37, 58);
  context.lineTo(10, 50);
  context.lineTo(37, 42);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.stroke();
};

const drawMissile = (context: CanvasRenderingContext2D, color: string) => {
  context.beginPath();
  context.moveTo(48, 8);
  context.bezierCurveTo(61, 18, 64, 45, 58, 70);
  context.lineTo(68, 88);
  context.lineTo(48, 78);
  context.lineTo(28, 88);
  context.lineTo(38, 70);
  context.bezierCurveTo(32, 45, 35, 18, 48, 8);
  context.closePath();
  context.fillStyle = color;
  context.fill();
  context.stroke();
};

const drawIcon = (
  shape: IconShape,
  color: string,
  haloColor: string,
): ImageData => {
  const renderCanvas = document.createElement("canvas");
  renderCanvas.width = ICON_SIZE * ICON_RENDER_SCALE;
  renderCanvas.height = ICON_SIZE * ICON_RENDER_SCALE;

  const context = renderCanvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas 2D context is unavailable.");
  }

  context.clearRect(0, 0, renderCanvas.width, renderCanvas.height);
  context.scale(ICON_RENDER_SCALE, ICON_RENDER_SCALE);
  drawGlow(context, haloColor, ICON_RENDER_SCALE);
  context.lineJoin = "round";
  context.lineCap = "round";
  context.miterLimit = 2;
  context.lineWidth = 6.3;
  context.strokeStyle = "rgb(2 4 2 / 94%)";
  context.save();
  context.translate(ICON_DRAW_OFFSET, ICON_DRAW_OFFSET);
  context.scale(ICON_DRAW_SCALE, ICON_DRAW_SCALE);

  if (shape === "shahed") {
    drawShahed(context, color);
  } else if (shape === "jetShahed") {
    drawJetShahed(context, color);
  } else if (shape === "recon") {
    drawRecon(context, color);
  } else {
    drawMissile(context, color);
  }

  context.restore();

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

export const registerTargetIcons = (map: Map) => {
  TARGET_TYPE_OPTIONS.forEach((targetType) => {
    if (map.hasImage(targetType.mapIcon)) return;

    map.addImage(
      targetType.mapIcon,
      drawIcon(targetType.id, targetType.color, targetType.haloColor),
      { pixelRatio: ICON_PIXEL_RATIO },
    );
  });
};

export const getTargetCursor = (
  targetTypeId: TargetTypeId,
  direction: number,
) => {
  const targetType = TARGET_TYPES[targetTypeId];
  const iconShape = TARGET_ICON_SHAPES[targetTypeId];
  const fillRule = iconShape.fillRule
    ? ` fill-rule="${iconShape.fillRule}"`
    : "";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${CURSOR_SIZE}" height="${CURSOR_SIZE}" viewBox="0 0 ${CURSOR_SIZE} ${CURSOR_SIZE}">
      <defs>
        <filter id="target-cursor-shadow" x="-45%" y="-45%" width="190%" height="190%">
          <feDropShadow dx="0" dy="2" stdDeviation="1.8" flood-color="#000000" flood-opacity="0.68"/>
        </filter>
      </defs>
      <g transform="rotate(${direction} ${CURSOR_SIZE / 2} ${CURSOR_SIZE / 2})">
        <svg x="${CURSOR_ICON_OFFSET}" y="${CURSOR_ICON_OFFSET}" width="${CURSOR_ICON_SIZE}" height="${CURSOR_ICON_SIZE}" viewBox="${iconShape.viewBox}" preserveAspectRatio="xMidYMid meet">
          <path d="${iconShape.path}"${fillRule} fill="${targetType.color}" filter="url(#target-cursor-shadow)"/>
        </svg>
      </g>
    </svg>
  `;

  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${CURSOR_SIZE / 2} ${CURSOR_SIZE / 2}, crosshair`;
};
