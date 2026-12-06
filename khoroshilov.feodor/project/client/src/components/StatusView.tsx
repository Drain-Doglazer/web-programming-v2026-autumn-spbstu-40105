import {AlertCircle, RotateCw} from 'lucide-react';
import styles from './StatusView.module.css';

export function PageSpinner({label = 'Загрузка…'}: {label?: string}) {
  return (
    <div className={styles['spinner-wrap']} role="status" aria-live="polite">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles['spinner-label']}>{label}</span>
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
    <div className={styles['error-wrap']} role="alert">
      <AlertCircle
        size={36}
        className={styles['error-icon']}
        aria-hidden="true"
      />
      <p className={styles['error-text']}>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RotateCw size={18} aria-hidden="true" />
          Повторить
        </button>
      )}
    </div>
  );
}
