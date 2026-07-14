import type { ExpressionSpecification } from "@maplibre/maplibre-gl-style-spec";
import {
  TARGET_TYPES,
  TARGET_TYPE_OPTIONS,
} from "../../../model/targetCatalog";
import type { MapThemeId } from "../../../model/mapTheme";

const getThemeAccent = (
  targetType: (typeof TARGET_TYPES)[keyof typeof TARGET_TYPES],
  theme: MapThemeId,
) =>
  theme === "light" ? targetType.lightHaloColor : targetType.haloColor;

export const getTargetAccentExpression = (
  theme: MapThemeId,
): ExpressionSpecification =>
  [
    "match",
    ["get", "type"],
    ...TARGET_TYPE_OPTIONS.flatMap((targetType) => [
      targetType.id,
      getThemeAccent(targetType, theme),
    ]),
    theme === "light" ? "#263c2d" : "#eef7ed",
  ] as unknown as ExpressionSpecification;

const getTargetIconSizeAtZoom = (
  selectedSize: number,
  regularSize: number,
): ExpressionSpecification =>
  [
    "*",
    ["number", ["get", "iconScale"], 1],
    ["case", ["get", "selected"], selectedSize, regularSize],
  ] as unknown as ExpressionSpecification;

export const TARGET_ICON_SIZE: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  getTargetIconSizeAtZoom(0.46, 0.4),
  5.45,
  getTargetIconSizeAtZoom(0.64, 0.56),
  7,
  getTargetIconSizeAtZoom(0.82, 0.72),
  9,
  getTargetIconSizeAtZoom(1.04, 0.92),
  11,
  getTargetIconSizeAtZoom(1.25, 1.12),
  14,
  getTargetIconSizeAtZoom(1.48, 1.34),
];

export const TARGET_SHADOW_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  ["case", ["get", "selected"], 10.5, 10],
  5.45,
  ["case", ["get", "selected"], 14, 13.5],
  7,
  ["case", ["get", "selected"], 18.5, 17.8],
  9,
  ["case", ["get", "selected"], 23.8, 23],
  11,
  ["case", ["get", "selected"], 29, 28],
  14,
  ["case", ["get", "selected"], 35, 34],
];

export const TARGET_SELECTION_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  12,
  5.45,
  16,
  7,
  21,
  9,
  29,
  11,
  37,
  14,
  42,
];

export const TARGET_SELECTION_HALO_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  17,
  5.45,
  21,
  7,
  27,
  9,
  36,
  11,
  44,
  14,
  49,
];

export const TARGET_HIT_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.55],
  ["zoom"],
  4.2,
  12,
  5.45,
  16,
  7,
  21,
  9,
  27,
  11,
  34,
  14,
  40,
];

export const TARGET_TOUCH_HIT_RADIUS: ExpressionSpecification = [
  "interpolate",
  ["exponential", 1.45],
  ["zoom"],
  4.2,
  22,
  5.45,
  23,
  7,
  26,
  9,
  30,
  11,
  36,
  14,
  42,
];
