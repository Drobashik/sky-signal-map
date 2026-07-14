import "./ThemeToggle.css";
import type { MapThemeId } from "../../model/mapTheme";

type ThemeToggleProps = {
  theme: MapThemeId;
  onToggle: () => void;
};

const SunIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="3.6" />
    <path d="M12 2.4v2.1M12 19.5v2.1M2.4 12h2.1M19.5 12h2.1M5.2 5.2l1.5 1.5M17.3 17.3l1.5 1.5M18.8 5.2l-1.5 1.5M6.7 17.3l-1.5 1.5" />
  </svg>
);

const MoonIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M20 15.2A8.3 8.3 0 0 1 8.8 4 8.4 8.4 0 1 0 20 15.2Z" />
  </svg>
);

export const ThemeToggle = ({ theme, onToggle }: ThemeToggleProps) => {
  const isLightTheme = theme === "light";

  return (
    <button
      className="theme-toggle"
      data-theme={theme}
      type="button"
      aria-label={
        isLightTheme ? "Увімкнути темну тему" : "Увімкнути світлу тему"
      }
      title={isLightTheme ? "Темна тема" : "Світла тема"}
      onClick={onToggle}
    >
      <span className="theme-toggle__icon">
        {isLightTheme ? <MoonIcon /> : <SunIcon />}
      </span>
      <span>{isLightTheme ? "Темна" : "Світла"}</span>
    </button>
  );
};
