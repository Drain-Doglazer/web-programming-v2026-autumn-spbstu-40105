import type {Product} from '../types';
import {formatPrice} from '../utils/format';
import {CartControls} from './CartControls';
import {Modal} from './Modal';
import {ProductBadges} from './ProductBadges';
import {RatingStars} from './RatingStars';
import styles from './ProductModal.module.css';

interface ProductModalProps {
  product: Product;
  onClose: () => void;
  returnFocusTo?: HTMLElement | null;
}

export function ProductModal({
  product,
  onClose,
  returnFocusTo,
}: ProductModalProps) {
  return (
    <Modal
      ariaLabel={`Товар: ${product.name}`}
      onClose={onClose}
      size="lg"
      returnFocusTo={returnFocusTo}
    >
      <div className={styles.layout}>
        <div className={styles['image-wrap']}>
          <img
            src={product.image}
            alt={product.name}
            className={styles.image}
            width={600}
            height={450}
          />
        </div>
        <div className={styles.info}>
          <ProductBadges isNew={product.isNew} isHit={product.isHit} />
          <h2 className={styles.name}>{product.name}</h2>
          <RatingStars rating={product.rating} />
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <p className={styles.description}>{product.description}</p>
          <div className={styles['cart-row']}>
            <CartControls productId={product.id} />
          </div>
          <h3 className={styles['specs-title']}>Характеристики</h3>
          <dl className={styles.specs}>
            {Object.entries(product.specs).map(([key, value]) => (
              <div key={key} className={styles['spec-row']}>
                <dt className={styles['spec-key']}>{key}</dt>
                <dd className={styles['spec-value']}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Modal>
  );
}
