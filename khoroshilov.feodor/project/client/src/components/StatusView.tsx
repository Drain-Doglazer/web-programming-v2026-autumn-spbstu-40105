import { AlertCircle, RotateCw } from 'lucide-react';
import styles from './StatusView.module.css';

export function PageSpinner({ label = 'Загрузка…' }: { label?: string }) {
  return (
    <div className={styles.spinnerWrap} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.spinnerLabel}>{label}</span>
    </div>
  );
}

export function ErrorView({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className={styles.errorWrap} role="alert">
      <AlertCircle size={36} className={styles.errorIcon} aria-hidden="true" />
      <p className={styles.errorText}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--secondary" onClick={onRetry}>
          <RotateCw size={18} aria-hidden="true" />
          Повторить
        </button>
      )}
    </div>
  );
}
