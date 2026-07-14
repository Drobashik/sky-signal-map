import { useCallback, useEffect, useState } from "react";
import { getNextMapTheme } from "../model/mapTheme";
import type { ThemeStorage } from "../services/themeStorage";

type UseMapThemeOptions = {
  storage: ThemeStorage;
};

export const useMapTheme = ({ storage }: UseMapThemeOptions) => {
  const [theme, setTheme] = useState(storage.load);

  useEffect(() => {
    storage.save(theme);
  }, [storage, theme]);

  const toggleTheme = useCallback(() => {
    setTheme((currentTheme) => getNextMapTheme(currentTheme));
  }, []);

  return { theme, toggleTheme };
};
