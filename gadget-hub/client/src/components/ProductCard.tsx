import { useRef } from 'react';
import type { Product } from '../types';
import { formatPrice } from '../utils/format';
import { CartControls } from './CartControls';
import { ProductBadges } from './ProductBadges';
import { RatingStars } from './RatingStars';
import styles from './ProductCard.module.css';

interface ProductCardProps {
  product: Product;
  onOpen: (product: Product, trigger: HTMLElement | null) => void;
}

export function ProductCard({ product, onOpen }: ProductCardProps) {
  const titleRef = useRef<HTMLButtonElement>(null);
  const open = () => onOpen(product, titleRef.current);

  return (
    <article className={styles.card} onClick={open}>
      <div className={styles.imageWrap}>
        <img
          src={product.image}
          alt={product.name}
          className={styles.image}
          width={600}
          height={450}
          loading="lazy"
        />
        <span className={styles.badges}>
          <ProductBadges isNew={product.isNew} isHit={product.isHit} />
        </span>
      </div>
      <div className={styles.body}>
        <button
          type="button"
          ref={titleRef}
          className={styles.title}
          onClick={(event) => {
            event.stopPropagation();
            open();
          }}
        >
          {product.name}
        </button>
        <RatingStars rating={product.rating} />
        <div className={styles.footer}>
          <span className={styles.price}>{formatPrice(product.price)}</span>
          <CartControls productId={product.id} small />
        </div>
      </div>
    </article>
  );
}
