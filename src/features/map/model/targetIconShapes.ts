import jetShahedSvg from "../assets/jet-shahed.svg?raw";
import type { TargetTypeId } from "./airTarget";

type PathBounds = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type TargetIconShape = {
  bounds: PathBounds;
  viewBox: string;
  path: string;
  fillRule?: "evenodd" | "nonzero";
};

const getSvgPath = (svg: string) => {
  const path = svg.match(/<path[^>]* d="([^"]+)/)?.[1];

  if (!path) {
    throw new Error("Target SVG path is missing.");
  }

  return path;
};

const getPathBounds = (path: string): PathBounds => {
  const values = [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) =>
    Number(match[0]),
  );
  const xs: number[] = [];
  const ys: number[] = [];

  for (let index = 0; index < values.length; index += 2) {
    xs.push(values[index]);

    if (index + 1 < values.length) {
      ys.push(values[index + 1]);
    }
  }

  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
};

export const SHAHED_SILHOUETTE_PATH = "M 161 49 L 156 54 L 153 62 L 153 66 L 152 67 L 152 216 L 151 217 L 150 216 L 150 148 L 149 147 L 149 118 L 138 131 L 138 132 L 113 160 L 109 166 L 90 187 L 86 193 L 67 214 L 63 220 L 44 241 L 41 247 L 41 280 L 42 281 L 142 281 L 144 279 L 144 271 L 145 270 L 160 270 L 161 271 L 161 274 L 160 275 L 151 275 L 150 276 L 150 291 L 151 292 L 160 292 L 161 293 L 161 296 L 160 297 L 141 297 L 139 298 L 141 299 L 146 299 L 147 300 L 160 300 L 161 301 L 161 303 L 168 303 L 169 301 L 184 300 L 185 299 L 189 299 L 190 298 L 185 298 L 184 297 L 169 297 L 168 296 L 168 293 L 169 292 L 178 292 L 179 291 L 179 276 L 178 275 L 170 275 L 168 273 L 168 271 L 169 270 L 184 270 L 185 271 L 185 278 L 187 281 L 288 281 L 288 247 L 285 241 L 279 235 L 279 234 L 274 229 L 269 222 L 256 208 L 256 207 L 251 202 L 246 195 L 239 188 L 239 187 L 221 167 L 216 160 L 210 154 L 210 153 L 198 140 L 198 139 L 180 118 L 179 213 L 178 214 L 177 213 L 177 66 L 176 65 L 175 58 L 171 51 L 165 48 Z";
export const SHAHED_PATH_BOUNDS = {
  x: 41,
  y: 48,
  width: 247,
  height: 255,
};
export const JET_SHAHED_SILHOUETTE_PATH = getSvgPath(jetShahedSvg);
export const JET_SHAHED_PATH_BOUNDS = getPathBounds(
  JET_SHAHED_SILHOUETTE_PATH,
);

export const TARGET_ICON_SHAPES: Record<TargetTypeId, TargetIconShape> = {
  shahed: {
    bounds: SHAHED_PATH_BOUNDS,
    viewBox: "0 0 342 341",
    path: SHAHED_SILHOUETTE_PATH,
  },
  jetShahed: {
    bounds: JET_SHAHED_PATH_BOUNDS,
    viewBox: "0 0 1254 1254",
    path: JET_SHAHED_SILHOUETTE_PATH,
    fillRule: "evenodd",
  },
  recon: {
    bounds: { x: 1.2, y: 4.2, width: 29.6, height: 16.1 },
    viewBox: "0 0 32 24",
    path: "M16 4.2c1.4.5 2.3 1.8 2.5 3.8l12.3 4.1-.6 2.7-11.6-2.1-.5 3.8 2.8 2.6-.8 1.2-4.1-1.7-4.1 1.7-.8-1.2 2.8-2.6-.5-3.8-11.6 2.1-.6-2.7L13.5 8c.2-2 1.1-3.3 2.5-3.8Z",
  },
  ballistic: {
    bounds: { x: 6.2, y: 1.1, width: 11.6, height: 21.5 },
    viewBox: "0 0 24 24",
    path: "M12 1.1c1.2 1.5 1.8 3.5 1.8 5.1v9.9l4 3.3-.8 1.2-3.2-1.2v3.2h-3.6v-3.2L7 20.6l-.8-1.2 4-3.3V6.2c0-1.6.6-3.6 1.8-5.1Z",
  },
  missile: {
    bounds: { x: 4.5, y: 1.4, width: 15, height: 21.2 },
    viewBox: "0 0 24 24",
    path: "M12 1.4c1.2 1.2 1.6 2.6 1.6 4.8v3l5.9 3-.3 1-5.6-1.2-.2 5.2-.6 5.4h-1.6l-.6-5.4-.2-5.2-5.6 1.2-.3-1 5.9-3v-3c0-2.2.4-3.6 1.6-4.8Z",
  },
};
