import {ChevronLeft, ChevronRight} from 'lucide-react';
import styles from './Pagination.module.css';

type PageEntry = number | 'ellipsis';

function buildPages(page: number, totalPages: number): PageEntry[] {
  if (totalPages <= 7) {
    return Array.from({length: totalPages}, (_, i) => i + 1);
  }
  const wanted = new Set<number>([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...wanted]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
  const result: PageEntry[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev > 1) {
      result.push('ellipsis');
    }
    result.push(p);
    prev = p;
  }
  return result;
}

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export function Pagination({page, totalPages, onChange}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <nav className={styles.pagination} aria-label="Пагинация каталога">
      <button
        type="button"
        className={styles['page-button']}
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      {buildPages(page, totalPages).map((entry, index) =>
        entry === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className={styles.ellipsis}
            aria-hidden="true"
          >
            …
          </span>
        ) : (
          <button
            key={entry}
            type="button"
            className={`${styles['page-button']} ${entry === page ? styles.current : ''}`}
            onClick={() => onChange(entry)}
            aria-current={entry === page ? 'page' : undefined}
            aria-label={`Страница ${entry}`}
          >
            {entry}
          </button>
        ),
      )}
      <button
        type="button"
        className={styles['page-button']}
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Следующая страница"
      >
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </nav>
  );
}
