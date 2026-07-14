import { isMapThemeId, type MapThemeId } from "../model/mapTheme";

const THEME_STORAGE_KEY = "sky-signal-map:theme";

export interface ThemeStorage {
  load: () => MapThemeId;
  save: (theme: MapThemeId) => void;
}

const getSystemTheme = (): MapThemeId =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: light)").matches
    ? "light"
    : "dark";

export const localThemeStorage: ThemeStorage = {
  load: () => {
    try {
      const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
      return isMapThemeId(storedTheme) ? storedTheme : getSystemTheme();
    } catch (error) {
      console.warn("Unable to read the stored map theme", error);
      return getSystemTheme();
    }
  },
  save: (theme) => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (error) {
      console.warn("Unable to save the map theme", error);
    }
  },
};
