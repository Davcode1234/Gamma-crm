import { useState } from 'react';
import styles from '../../Organisms/Marketing/MarketingForm.module.css';

type ConfirmDeleteButtonProps = {
  onConfirm: () => void;
  disabled?: boolean;
  label?: string;
};

// Deleting takes two clicks: the first one asks, the second one deletes.
// (window.confirm is not used, so the question stays in the app's style.)
function ConfirmDeleteButton({
  onConfirm,
  disabled = false,
  label = 'Usuń',
}: ConfirmDeleteButtonProps) {
  const [isAsking, setIsAsking] = useState(false);

  if (!isAsking) {
    return (
      <button
        type="button"
        className={styles.danger}
        disabled={disabled}
        onClick={() => setIsAsking(true)}
      >
        {label}
      </button>
    );
  }

  return (
    <span className={styles.footerGroup}>
      <span className={styles.label}>Na pewno?</span>
      <button
        type="button"
        className={styles.danger}
        disabled={disabled}
        onClick={onConfirm}
      >
        Tak, usuń
      </button>
      <button
        type="button"
        className={styles.secondary}
        onClick={() => setIsAsking(false)}
      >
        Anuluj
      </button>
    </span>
  );
}

export default ConfirmDeleteButton;
