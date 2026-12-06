import {Star} from 'lucide-react';
import {formatRating} from '../utils/format';
import styles from './RatingStars.module.css';

export function RatingStars({
  rating,
  showValue = true,
}: {
  rating: number;
  showValue?: boolean;
}) {
  const percent = Math.max(0, Math.min(100, (rating / 5) * 100));
  return (
    <span className={styles.root}>
      <span
        className={styles.stars}
        role="img"
        aria-label={`Рейтинг ${formatRating(rating)} из 5`}
      >
        <span className={styles.row} aria-hidden="true">
          {Array.from({length: 5}, (_, i) => (
            <Star key={i} size={15} strokeWidth={1.8} />
          ))}
        </span>
        <span
          className={styles.fill}
          style={{width: `${percent}%`}}
          aria-hidden="true"
        >
          {Array.from({length: 5}, (_, i) => (
            <Star key={i} size={15} strokeWidth={1.8} fill="currentColor" />
          ))}
        </span>
      </span>
      {showValue && (
        <span className={styles.value}>{formatRating(rating)}</span>
      )}
    </span>
  );
}
