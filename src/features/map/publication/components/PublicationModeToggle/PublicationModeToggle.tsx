import "./PublicationModeToggle.css";

type PublicationModeToggleProps = {
  onActivate: () => void;
};

const PublicationIcon = () => (
  <svg aria-hidden="true" viewBox="0 0 24 24">
    <path d="M8 3H4a1 1 0 0 0-1 1v4M16 3h4a1 1 0 0 1 1 1v4M8 21H4a1 1 0 0 1-1-1v-4M16 21h4a1 1 0 0 0 1-1v-4" />
    <path d="M8.5 8.5h7l1.5 2v5H7v-5l1.5-2Z" />
    <circle cx="12" cy="13" r="2.2" />
  </svg>
);

export const PublicationModeToggle = ({
  onActivate,
}: PublicationModeToggleProps) => (
  <button
    aria-label="Підготувати мапу для публікації"
    className="publication-mode-toggle"
    title="Режим для скріншота"
    type="button"
    onClick={onActivate}
  >
    <span className="publication-mode-toggle__icon">
      <PublicationIcon />
    </span>
    <span>Скрін</span>
  </button>
);
