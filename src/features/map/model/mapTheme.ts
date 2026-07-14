export const MAP_THEME_IDS = ["dark", "light"] as const;

export type MapThemeId = (typeof MAP_THEME_IDS)[number];

export const isMapThemeId = (value: unknown): value is MapThemeId =>
  typeof value === "string" &&
  MAP_THEME_IDS.some((themeId) => themeId === value);

export const getNextMapTheme = (theme: MapThemeId): MapThemeId =>
  theme === "dark" ? "light" : "dark";
