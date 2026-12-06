import {Compass} from 'lucide-react';
import {Link} from 'react-router-dom';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <div className={`container ${styles.page}`}>
      <span className={styles.code}>404</span>
      <h1 className={styles.title}>Страница не найдена</h1>
      <p className={styles.text}>
        Такого адреса нет в нашем магазине. Возможно, страница была перемещена
        или удалена.
      </p>
      <Link to="/" className="btn btn-primary">
        <Compass size={18} aria-hidden="true" />
        Вернуться на главную
      </Link>
    </div>
  );
}
