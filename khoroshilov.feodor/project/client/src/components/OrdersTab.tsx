import {PackageOpen} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {api, ApiError} from '../api';
import type {Order} from '../types';
import {formatDate, formatPrice, plural} from '../utils/format';
import {ErrorView, PageSpinner} from './StatusView';
import styles from './OrdersTab.module.css';

export function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    api
      .orders()
      .then((data) => {
        if (!cancelled) {
          setOrders(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(
            err instanceof ApiError
              ? err.message
              : 'Не удалось загрузить заказы',
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  if (loading) {
    return <PageSpinner label="Загружаем историю заказов…" />;
  }
  if (error) {
    return (
      <ErrorView message={error} onRetry={() => setReloadKey((k) => k + 1)} />
    );
  }

  const list = (orders ?? [])
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  if (list.length === 0) {
    return (
      <div className={styles.empty}>
        <PackageOpen
          size={44}
          aria-hidden="true"
          className={styles['empty-icon']}
        />
        <p className={styles['empty-text']}>
          У вас пока нет оформленных заказов
        </p>
        <Link to="/catalog" className="btn btn-primary">
          Перейти в каталог
        </Link>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {list.map((order) => (
        <li key={order.id}>
          <article className={styles.card}>
            <header className={styles['card-head']}>
              <span className={styles['order-id']}>Заказ {order.id}</span>
              <span className={styles['order-date']}>
                {formatDate(order.createdAt)}
              </span>
            </header>
            <ul className={styles.items}>
              {order.items.map((item) => (
                <li key={item.productId} className={styles.item}>
                  <span className={styles['item-name']}>{item.name}</span>
                  <span className={styles['item-qty']}>
                    {item.quantity} × {formatPrice(item.price)}
                  </span>
                </li>
              ))}
            </ul>
            <footer className={styles['card-foot']}>
              <span className={styles.total}>
                {order.itemsCount}{' '}
                {plural(order.itemsCount, ['товар', 'товара', 'товаров'])} на{' '}
                {formatPrice(order.total)}
              </span>
              <span className={styles.meta}>
                {order.deliveryType === 'pickup'
                  ? 'Самовывоз'
                  : `Доставка: ${order.address}`}
                {' · '}
                {order.paymentMethod === 'card'
                  ? 'оплата по карте'
                  : 'оплата наличными'}
                {order.packaging ? ' · с упаковкой' : ''}
              </span>
            </footer>
          </article>
        </li>
      ))}
    </ul>
  );
}
