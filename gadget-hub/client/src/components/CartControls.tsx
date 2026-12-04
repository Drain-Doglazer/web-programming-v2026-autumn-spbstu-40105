import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { MAX_ITEM_QUANTITY, useCart } from '../context/CartContext';
import styles from './CartControls.module.css';

export function CartControls({
  productId,
  small = false,
}: {
  productId: string;
  small?: boolean;
}) {
  const { quantityOf, add, setQuantity } = useCart();
  const quantity = quantityOf(productId);

  if (quantity === 0) {
    return (
      <button
        type="button"
        className={`btn btn--primary ${small ? 'btn--sm' : ''} ${styles.addButton}`}
        onClick={(event) => {
          event.stopPropagation();
          add(productId);
        }}
        aria-label="Добавить в корзину"
      >
        <ShoppingCart size={18} aria-hidden="true" />
        В корзину
      </button>
    );
  }

  return (
    <div
      className={styles.stepper}
      role="group"
      aria-label="Количество товара в корзине"
      onClick={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        className={styles.stepButton}
        onClick={() => setQuantity(productId, quantity - 1)}
        aria-label="Уменьшить количество"
      >
        <Minus size={16} aria-hidden="true" />
      </button>
      <span className={styles.value} aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className={styles.stepButton}
        onClick={() => setQuantity(productId, quantity + 1)}
        disabled={quantity >= MAX_ITEM_QUANTITY}
        aria-label="Увеличить количество"
      >
        <Plus size={16} aria-hidden="true" />
      </button>
    </div>
  );
}
