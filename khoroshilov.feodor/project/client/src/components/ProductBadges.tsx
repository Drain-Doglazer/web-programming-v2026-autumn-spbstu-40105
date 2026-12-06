import styles from './ProductBadges.module.css';

export function ProductBadges({
  isNew,
  isHit,
}: {
  isNew: boolean;
  isHit: boolean;
}) {
  if (!isNew && !isHit) {
    return null;
  }
  return (
    <span className={styles.root}>
      {isNew && (
        <span className={`${styles.badge} ${styles.new}`}>Новинка</span>
      )}
      {isHit && <span className={`${styles.badge} ${styles.hit}`}>Хит</span>}
    </span>
  );
}
