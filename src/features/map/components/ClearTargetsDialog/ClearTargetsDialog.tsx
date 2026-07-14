import "./ClearTargetsDialog.css";
import { useEffect, useRef } from "react";

type ClearTargetsDialogProps = {
  onCancel: () => void;
  onConfirm: () => void;
  targetCount: number;
};

export const ClearTargetsDialog = ({
  onCancel,
  onConfirm,
  targetCount,
}: ClearTargetsDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();
    cancelButtonRef.current?.focus();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      aria-describedby="clear-targets-description"
      aria-labelledby="clear-targets-title"
      className="clear-targets-dialog"
      data-keep-map-selection="true"
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="clear-targets-dialog__content">
        <span className="clear-targets-dialog__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 8v5" />
            <path d="M12 16.5v.1" />
            <path d="M10.25 3.9 2.6 17.2A2 2 0 0 0 4.34 20h15.32a2 2 0 0 0 1.74-2.8L13.75 3.9a2 2 0 0 0-3.5 0Z" />
          </svg>
        </span>
        <div>
          <h2 id="clear-targets-title">Очистити всі цілі?</h2>
          <p id="clear-targets-description">
            Усі цілі ({targetCount}) будуть видалені з мапи. Цю дію не
            можна буде скасувати.
          </p>
        </div>
      </div>
      <div className="clear-targets-dialog__actions">
        <button
          className="clear-targets-dialog__cancel"
          ref={cancelButtonRef}
          type="button"
          onClick={onCancel}
        >
          Скасувати
        </button>
        <button
          className="clear-targets-dialog__confirm"
          type="button"
          onClick={onConfirm}
        >
          Очистити всі
        </button>
      </div>
    </dialog>
  );
};
