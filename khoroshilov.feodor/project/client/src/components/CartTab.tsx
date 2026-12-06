import {CheckCircle2, ShoppingCart, Trash2} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';
import {useProducts} from '../hooks/useProducts';
import type {CartItem, Order, Product} from '../types';
import {formatPrice, plural} from '../utils/format';
import {CartControls} from './CartControls';
import {CheckoutForm} from './CheckoutForm';
import {Modal} from './Modal';
import {ErrorView, PageSpinner} from './StatusView';
import styles from './CartTab.module.css';

interface CartEntry {
  item: CartItem;
  product: Product;
}

export function CartTab({goToOrders}: {goToOrders: () => void}) {
  const {items, removeMany} = useCart();
  const {products, loading, error, retry} = useProducts();
  const [deselected, setDeselected] = useState<ReadonlySet<string>>(new Set());
  const [confirmIds, setConfirmIds] = useState<string[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<Order | null>(null);

  const entries = useMemo<CartEntry[]>(() => {
    if (!products) {
      return [];
    }
    const byId = new Map(products.map((p) => [p.id, p]));
    return items.flatMap((item) => {
      const product = byId.get(item.productId);
      return product ? [{item, product}] : [];
    });
  }, [items, products]);

  // Убираем из корзины товары, которых больше нет в каталоге
  useEffect(() => {
    if (!products) {
      return;
    }
    const known = new Set(products.map((p) => p.id));
    const missing = items
      .filter((item) => !known.has(item.productId))
      .map((i) => i.productId);
    if (missing.length > 0) {
      removeMany(missing);
      setNotice('Часть товаров из корзины больше недоступна и была удалена.');
    }
  }, [items, products, removeMany]);

  // Очищаем выбор от удалённых позиций
  useEffect(() => {
    setDeselected((prev) => {
      const ids = new Set(items.map((i) => i.productId));
      const next = new Set([...prev].filter((id) => ids.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [items]);

  const isSelected = (id: string) => !deselected.has(id);
  const toggle = (id: string) =>
    setDeselected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });

  const allSelected =
    entries.length > 0 && entries.every((e) => isSelected(e.item.productId));
  const toggleAll = () => {
    if (allSelected) {
      setDeselected(new Set(entries.map((e) => e.item.productId)));
    } else {
      setDeselected(new Set());
    }
  };

  const selectedEntries = entries.filter((e) => isSelected(e.item.productId));
  const totalCount = selectedEntries.reduce(
    (sum, e) => sum + e.item.quantity,
    0,
  );
  const totalPrice = selectedEntries.reduce(
    (sum, e) => sum + e.item.quantity * e.product.price,
    0,
  );

  const handleOrderSuccess = (order: Order) => {
    removeMany(selectedEntries.map((e) => e.item.productId));
    setSuccessOrder(order);
  };

  if (loading) {
    return <PageSpinner label="Загружаем корзину…" />;
  }
  if (error) {
    return <ErrorView message={error} onRetry={retry} />;
  }

  if (entries.length === 0 && !successOrder) {
    return (
      <div className={styles.empty}>
        <ShoppingCart
          size={44}
          aria-hidden="true"
          className={styles['empty-icon']}
        />
        <p className={styles['empty-text']}>
          Ознакомьтесь с новинками и хитами на главной или найдите нужное в
          каталоге
        </p>
        <div className={styles['empty-buttons']}>
          <Link to="/catalog" className="btn btn-primary">
            Перейти в каталог
          </Link>
          <Link to="/" className="btn btn-secondary">
            На главную
          </Link>
        </div>
      </div>
    );
  }

  const confirmNames = confirmIds
    ? entries
        .filter((e) => confirmIds.includes(e.item.productId))
        .map((e) => e.product.name)
    : [];

  return (
    <div className={styles.cart}>
      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      {successOrder && (
        <div className={styles.success} role="status">
          <CheckCircle2
            size={40}
            aria-hidden="true"
            className={styles['success-icon']}
          />
          <div className={styles['success-text']}>
            <h2 className={styles['success-title']}>
              Спасибо, ваш заказ успешно оформлен
            </h2>
            <p className={styles['success-details']}>
              Заказ {successOrder.id} на сумму {formatPrice(successOrder.total)}{' '}
              сохранён в истории заказов.
            </p>
          </div>
          <div className={styles['success-buttons']}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={goToOrders}
            >
              К истории заказов
            </button>
            <Link to="/catalog" className="btn btn-secondary">
              Продолжить покупки
            </Link>
          </div>
        </div>
      )}

      {entries.length > 0 && (
        <>
          <div className={styles['list-card']}>
            <div className={styles['list-head']}>
              <label className={styles['select-all']}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleAll}
                />
                <span>Выбрать все</span>
              </label>
              <button
                type="button"
                className={styles['remove-selected']}
                onClick={() =>
                  setConfirmIds(selectedEntries.map((e) => e.item.productId))
                }
                disabled={selectedEntries.length === 0}
              >
                <Trash2 size={16} aria-hidden="true" />
                Удалить выбранные
              </button>
            </div>
            <ul className={styles.list}>
              {entries.map(({item, product}) => (
                <li key={item.productId} className={styles.row}>
                  <input
                    type="checkbox"
                    className={styles.rowCheck}
                    checked={isSelected(item.productId)}
                    onChange={() => toggle(item.productId)}
                    aria-label={`Выбрать «${product.name}»`}
                  />
                  <img
                    src={product.image}
                    alt={product.name}
                    className={styles['row-image']}
                    width={600}
                    height={450}
                  />
                  <div className={styles['row-info']}>
                    <span className={styles['row-name']}>{product.name}</span>
                    <span className={styles['row-meta']}>
                      {product.category} · {product.color}
                    </span>
                  </div>
                  <div className={styles['row-unit']}>
                    <span className={styles['row-unit-price']}>
                      {formatPrice(product.price)}
                    </span>
                    <span className={styles['row-unit-label']}>за шт.</span>
                  </div>
                  <CartControls productId={item.productId} />
                  <span className={styles['row-total']}>
                    {formatPrice(product.price * item.quantity)}
                  </span>
                  <button
                    type="button"
                    className={styles['row-remove']}
                    onClick={() => setConfirmIds([item.productId])}
                    aria-label={`Удалить «${product.name}» из корзины`}
                  >
                    <Trash2 size={18} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className={styles.totals}>
              <span className={styles['totals-count']}>
                Выбрано {totalCount}{' '}
                {plural(totalCount, ['товар', 'товара', 'товаров'])}
              </span>
              <span className={styles['totals-sum']}>
                Итого: {formatPrice(totalPrice)}
              </span>
            </div>
          </div>

          <CheckoutForm
            items={selectedEntries.map((e) => ({
              productId: e.item.productId,
              quantity: e.item.quantity,
            }))}
            onSuccess={handleOrderSuccess}
          />
        </>
      )}

      {confirmIds && (
        <Modal
          ariaLabel="Подтверждение удаления"
          onClose={() => setConfirmIds(null)}
        >
          <div className={styles.confirm}>
            <h2 className={styles['confirm-title']}>
              Вы уверены, что хотите удалить?
            </h2>
            <p className={styles['confirm-text']}>
              {confirmNames.length <= 1
                ? `Товар «${confirmNames[0] ?? ''}» будет удалён из корзины.`
                : `Из корзины будут удалены выбранные товары (${confirmNames.length} шт.).`}
            </p>
            <div className={styles['confirm-buttons']}>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  removeMany(confirmIds);
                  setConfirmIds(null);
                }}
              >
                Удалить
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmIds(null)}
                data-autofocus
              >
                Отмена
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
